import Link from "next/link";
import { getCurrentUser } from "@/lib/dal";
import { logout } from "@/app/actions/auth";

export default async function Nav() {
  const user = await getCurrentUser();

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href={user ? "/dashboard" : "/"} className="text-lg font-bold tracking-tight">
          Factura
        </Link>
        {user ? (
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/dashboard" className="text-zinc-600 hover:text-zinc-900">
              Tableau de bord
            </Link>
            <Link href="/clients" className="text-zinc-600 hover:text-zinc-900">
              Clients
            </Link>
            <Link href="/invoices" className="text-zinc-600 hover:text-zinc-900">
              Factures
            </Link>
            <span className="text-zinc-400">{user.businessName}</span>
            <form action={logout}>
              <button className="rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 hover:bg-zinc-100">
                Déconnexion
              </button>
            </form>
          </nav>
        ) : (
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="text-zinc-600 hover:text-zinc-900">
              Connexion
            </Link>
            <Link
              href="/signup"
              className="rounded-md bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700"
            >
              Commencer gratuitement
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
