import Link from "next/link";
import { Brand } from "@/components/Brand";
import { buttonPrimary } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="paper-texture pointer-events-none absolute inset-0" />
      <header className="relative mx-auto w-full max-w-5xl px-5 py-6">
        <Brand />
      </header>
      <main className="relative mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-5 pb-20 text-center">
        <span className="text-5xl">🎁</span>
        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-forest-dark sm:text-4xl">
          Ce lien secret n’existe pas
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/55">
          Le lien a peut-être été mal recopié, ou le cercle familial a été
          supprimé. Demande le bon lien à la personne qui organise les cadeaux.
        </p>
        <Link href="/" className={`${buttonPrimary} mt-6`}>
          Revenir à l’accueil
        </Link>
      </main>
    </div>
  );
}
