import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center bg-white">
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-28 text-center">
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600">
          Pensé pour les travailleurs autonomes
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
          Facturez vos clients en moins de deux minutes
        </h1>
        <p className="max-w-xl text-lg text-zinc-600">
          Créez des clients, générez des factures professionnelles, suivez vos paiements et
          gardez un œil sur vos revenus — tout au même endroit.
        </p>
        <div className="flex gap-4">
          <Link
            href="/signup"
            className="rounded-md bg-zinc-900 px-6 py-3 font-medium text-white hover:bg-zinc-700"
          >
            Commencer gratuitement
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-zinc-300 px-6 py-3 font-medium text-zinc-700 hover:bg-zinc-50"
          >
            J&apos;ai déjà un compte
          </Link>
        </div>
      </section>

      <section className="w-full border-t border-zinc-200 bg-zinc-50 py-20">
        <div className="mx-auto grid max-w-4xl gap-8 px-6 sm:grid-cols-3">
          <div>
            <h3 className="font-semibold text-zinc-900">Gestion de clients</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Gardez vos coordonnées clients organisées et accessibles en un clic.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900">Factures professionnelles</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Générez des factures numérotées automatiquement, prêtes à imprimer ou exporter en PDF.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900">Suivi des revenus</h3>
            <p className="mt-2 text-sm text-zinc-600">
              Un tableau de bord clair pour voir ce qui est payé et ce qui reste à encaisser.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
