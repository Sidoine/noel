import Link from "next/link";
import { Brand } from "@/components/Brand";
import { CreateFamilyForm, OpenLinkForm } from "@/components/LandingForms";
import { buttonPrimary, cardClass } from "@/components/ui";

export const dynamic = "force-dynamic";

const steps = [
  {
    number: "01",
    title: "Créez votre cercle",
    text: "Un nom de famille, ton prénom, et c’est parti. Le lien secret généré est à partager dans la conversation familiale.",
  },
  {
    number: "02",
    title: "Chacun dépose ses idées",
    text: "Un lien vers la boutique, une photo, une description, un budget. Chaque membre remplit sa propre page, à son rythme.",
  },
  {
    number: "03",
    title: "On s’organise sans se griller",
    text: "Chaque cadeau peut être marqué « déjà acheté » en un clic. La personne concernée ne voit rien : la surprise reste entière.",
  },
];

const features = [
  {
    title: "Un lien secret, pas un compte",
    text: "Pas d’e-mail, pas de mot de passe. On ouvre le lien, on choisit son prénom dans la liste — ou on s’ajoute en deux secondes.",
    icon: (
      <>
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
        <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12.2 19" />
      </>
    ),
  },
  {
    title: "La surprise, préservée",
    text: "Les réservations et la discussion de ta page te sont masquées. Tu vois tes envies, les autres voient ce qui est déjà pris.",
    icon: (
      <>
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.6" />
      </>
    ),
  },
  {
    title: "Zéro doublon",
    text: "Un petit mot pour dire « j’ai pris les chaussettes », un doute à lever sur la taille ? La discussion de chaque membre est là pour ça.",
    icon: (
      <>
        <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-3-.6L3 21l1.7-4.5A8.4 8.4 0 1 1 21 11.5Z" />
        <path d="M8.5 10.5h7M8.5 14h4" />
      </>
    ),
  },
  {
    title: "Des visages, pas des pseudos",
    text: "Chacun importe son portrait depuis son téléphone. On reconnaît mamie, les cousins et le petit dernier d’un simple coup d’œil.",
    icon: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
      </>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <div className="paper-texture pointer-events-none absolute inset-0" />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-6">
        <Brand />
        <nav className="hidden items-center gap-7 text-sm font-medium text-ink/55 md:flex">
          <a href="#comment" className="transition hover:text-forest">
            Comment ça marche
          </a>
          <a href="#atouts" className="transition hover:text-forest">
            Les petits plus
          </a>
        </nav>
        <a href="#creer" className={`${buttonPrimary} hidden sm:inline-flex`}>
          Créer un cercle
        </a>
      </header>

      <main className="relative mx-auto max-w-6xl px-5">
        <section className="grid gap-14 pb-16 pt-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:pb-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
              <span className="h-1.5 w-1.5 rounded-full bg-terra" />
              Noël, anniversaires & grandes occasions
            </span>
            <h1 className="mt-5 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-tight text-forest-dark sm:text-6xl">
              Les idées cadeaux de la famille,{" "}
              <span className="italic text-terra">au même endroit.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/65 sm:text-base">
              Un lien secret à partager, chacun y dépose ses envies — un lien,
              une photo, deux mots. Les autres réservent discrètement ce qu’ils
              offrent, et personne ne vend la mèche.
            </p>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ink/55">
              <span className="inline-flex items-center gap-1.5">
                <Check /> Sans inscription
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check /> Prêt en 30 secondes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check /> Surprises intactes
              </span>
            </div>

            <div id="creer" className={`${cardClass} mt-8 scroll-mt-6 p-5 sm:p-6`}>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-forest-dark">
                    Créer votre cercle de cadeaux
                  </p>
                  <p className="mt-0.5 text-xs text-ink/50">
                    Tu deviens l’organisateur, et tu reçois le lien secret.
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-sage px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-forest sm:inline">
                  Gratuit
                </span>
              </div>
              <CreateFamilyForm />
            </div>

            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink/40">
                Déjà un lien secret ?
              </p>
              <div className="max-w-md">
                <OpenLinkForm />
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="absolute -inset-4 rotate-[-2.5deg] rounded-[2.6rem] bg-sage/70" />
            <div className="relative overflow-hidden rounded-[2.2rem] border border-line bg-paper p-2.5 card-shadow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero.jpg"
                alt="Une famille réunie autour du sapin, échangeant des cadeaux"
                className="h-[330px] w-full rounded-[1.7rem] object-cover sm:h-[440px]"
              />
              <div className="flex items-center justify-between gap-3 px-3 py-3">
                <div>
                  <p className="font-display text-base font-semibold text-forest-dark">
                    La famille Martin
                  </p>
                  <p className="text-[11px] text-ink/45">8 membres · 27 idées</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest">
                  <span className="h-1.5 w-1.5 rounded-full bg-forest" /> En
                  préparation
                </span>
              </div>
            </div>

            <div className="animate-float absolute -left-3 top-6 w-[190px] rounded-2xl border border-line bg-paper p-3 card-shadow sm:-left-8">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sage text-sm">
                  🎁
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-ink">
                    Idée ajoutée
                  </p>
                  <p className="text-[10px] text-ink/45">par Camille</p>
                </div>
              </div>
              <p className="mt-2 rounded-lg bg-cream px-2 py-1.5 text-[11px] leading-snug text-ink/70">
                « Une lampe de bureau en laiton »
              </p>
            </div>

            <div className="animate-float absolute -bottom-5 right-0 w-[214px] rounded-2xl border border-line bg-paper p-3 card-shadow sm:-right-6" style={{ animationDelay: "1.4s" }}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-terra">
                Réservé
              </p>
              <p className="mt-1 text-xs font-semibold text-ink">
                Chaussettes en laine
              </p>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-[10px] text-ink/45">par Léa · offert</p>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-forest text-[10px] text-cream">
                  ✓
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="comment" className="scroll-mt-8 border-t border-line/70 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-terra">
                Comment ça marche
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-forest-dark sm:text-4xl">
                Trois étapes, zéro paperasse
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink/55">
              Pas d’application à installer : tout vit dans le navigateur, sur
              le téléphone comme sur l’ordinateur du salon.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative rounded-3xl border border-line/80 bg-paper/80 p-6"
              >
                <span className="font-display text-3xl font-semibold text-sage">
                  {step.number}
                </span>
                <h3 className="mt-2 text-base font-semibold text-forest-dark">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="atouts" className="scroll-mt-8 pb-16">
          <div className="rounded-[2.2rem] bg-forest px-6 py-10 text-cream sm:px-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Les petits plus
                </p>
                <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  Pensé pour les familles qui s’aiment (et qui oublient)
                </h2>
              </div>
              <a href="#creer" className={`${buttonPrimary} bg-gold text-forest-dark hover:bg-[#f0c67f]`}>
                Créer notre cercle
              </a>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-cream/15 bg-cream/[0.06] p-5"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cream/10 text-gold">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      {feature.icon}
                    </svg>
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-cream">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-cream/70">
                    {feature.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="relative border-t border-line/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
          <Brand />
          <div className="flex flex-col items-center gap-2 sm:items-end">
            <p className="text-center text-xs text-ink/40 sm:text-right">
              Fait avec soin pour les listes de Noël · Les données restent dans
              votre cercle familial.
            </p>
            <Link
              href="/f/martin2026"
              className="text-xs font-semibold text-forest underline decoration-forest/25 underline-offset-4 transition hover:decoration-forest"
            >
              Visiter un cercle d’exemple →
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Check() {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-sage text-forest">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-2.5 w-2.5"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </span>
  );
}
