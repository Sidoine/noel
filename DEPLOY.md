# Déploiement sur Dokku

Le workflow `.github/workflows/deploy.yml` vérifie le code puis déploie chaque push sur `main` vers l’application Dokku `noel`. Le serveur construit l’application avec le buildpack Node.js et écoute le port `PORT` fourni par Dokku.

## Préparer Dokku

Sur le serveur, créez l’application et sa base PostgreSQL. Le plugin PostgreSQL peut déjà être installé sur votre instance ; sinon :

```sh
sudo dokku plugin:install https://github.com/dokku/dokku-postgres.git --name postgres
dokku apps:create noel
dokku postgres:create noel-db
dokku postgres:create-database noel-db noel
dokku postgres:create-user noel-db noel
dokku postgres:link noel-db noel --database noel --user noel
dokku domains:set noel noel.sidoine.net
```

Le lien PostgreSQL fournit `DATABASE_URL`. En production, l’application applique les migrations Drizzle au démarrage et ne tente pas de créer une base. Pour que l’utilisateur `noel` puisse appliquer ces migrations, donnez-lui la propriété de la base et de son schéma `public` avec une session PostgreSQL administrateur :

```sql
ALTER DATABASE noel OWNER TO noel;
\c noel
ALTER SCHEMA public OWNER TO noel;
```

Ouvrez cette session avec `dokku postgres:connect noel-db --database noel`. Vérifiez que l’URL liée se termine par `/noel`.

Pointez l’enregistrement DNS `A` de `noel.sidoine.net` vers l’adresse IP du serveur Dokku. Pour servir le site en HTTPS, installez le plugin Let’s Encrypt si besoin, puis activez-le :

```sh
sudo dokku plugin:install https://github.com/dokku/dokku-letsencrypt.git
dokku letsencrypt:set --global email votre-adresse@example.com
dokku letsencrypt:enable noel
dokku letsencrypt:cron-job --add
```

Le domaine doit déjà résoudre vers le serveur et les ports 80/443 doivent être accessibles pour l’émission du certificat.

## Autoriser GitHub Actions

Créez une clé SSH dédiée au déploiement, sans phrase secrète. Sur votre poste :

```sh
ssh-keygen -t ed25519 -C github-actions-noel -f noel-dokku-deploy -N ""
```

Copiez la clé publique sur le serveur, puis enregistrez-la dans Dokku (la clé privée reste dans le secret GitHub) :

```sh
scp noel-dokku-deploy.pub utilisateur@dokku.sidoine.net:/tmp/noel-dokku-deploy.pub
ssh utilisateur@dokku.sidoine.net
sudo dokku ssh-keys:add github-actions-noel /tmp/noel-dokku-deploy.pub
rm /tmp/noel-dokku-deploy.pub
```

Dans les paramètres du dépôt GitHub (`Settings → Secrets and variables → Actions`), ajoutez :

- Secret `DOKKU_SSH_PRIVATE_KEY` : contenu du fichier privé `noel-dokku-deploy`.
- Variable `DOKKU_HOST` : nom d’hôte SSH du serveur Dokku (par exemple `dokku.sidoine.net`), sans `dokku@`.
- Variable `DOKKU_KNOWN_HOSTS` : clé d’hôte SSH vérifiée du serveur, au format `hôte type-de-clé empreinte`. Vous pouvez obtenir une proposition avec `ssh-keyscan -H dokku.sidoine.net`, puis comparer son empreinte avec celle affichée directement par le serveur avant de l’enregistrer.

Ensuite, poussez `main` sur GitHub. Le workflow exécute `npm ci`, ESLint et TypeScript, puis pousse le commit à Dokku. Le build et les migrations de schéma se font côté serveur lors du déploiement/démarrage.

Pour un premier déploiement, lancez le workflow après avoir préparé l’application, la base, le DNS et les variables GitHub ci-dessus. L’état de santé de l’application est accessible sur `/api/health`.
