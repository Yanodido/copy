import Link from "next/link";
import { verifySession } from "@/lib/dal";
import prisma from "@/lib/prisma";
import { invoiceTotal, formatMoney } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";

export default async function DashboardPage() {
  const { userId } = await verifySession();

  const [clientCount, invoices] = await Promise.all([
    prisma.client.count({ where: { userId } }),
    prisma.invoice.findMany({
      where: { userId },
      include: { items: true, client: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const paid = invoices.filter((i) => i.status === "PAID");
  const outstanding = invoices.filter((i) => i.status !== "PAID");

  const revenue = paid.reduce((sum, inv) => sum + invoiceTotal(inv.items), 0);
  const pending = outstanding.reduce((sum, inv) => sum + invoiceTotal(inv.items), 0);

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold text-zinc-900">Tableau de bord</h1>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <StatCard label="Revenus encaissés" value={formatMoney(revenue)} />
          <StatCard label="En attente de paiement" value={formatMoney(pending)} />
          <StatCard label="Factures" value={String(invoices.length)} />
          <StatCard label="Clients" value={String(clientCount)} />
        </div>

        <div className="mt-10 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900">Factures récentes</h2>
          <Link
            href="/invoices/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Nouvelle facture
          </Link>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {invoices.length === 0 ? (
            <p className="p-6 text-sm text-zinc-500">Aucune facture pour l&apos;instant.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Numéro</th>
                  <th className="px-4 py-3 font-medium">Client</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 8).map((inv) => (
                  <tr key={inv.id} className="border-t border-zinc-100">
                    <td className="px-4 py-3">
                      <Link href={`/invoices/${inv.id}`} className="font-medium text-zinc-900 hover:underline">
                        {inv.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-zinc-600">{inv.client.name}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="px-4 py-3 text-right text-zinc-900">
                      {formatMoney(invoiceTotal(inv.items))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-zinc-900">{value}</p>
    </div>
  );
}
