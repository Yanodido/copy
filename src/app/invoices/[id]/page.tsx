import { notFound } from "next/navigation";
import Link from "next/link";
import { verifySession, getCurrentUser } from "@/lib/dal";
import prisma from "@/lib/prisma";
import { invoiceTotal, formatMoney } from "@/lib/money";
import StatusBadge from "@/components/StatusBadge";
import InvoiceActions from "./InvoiceActions";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId } = await verifySession();
  const user = await getCurrentUser();

  const invoice = await prisma.invoice.findFirst({
    where: { id, userId },
    include: { items: true, client: true },
  });

  if (!invoice) notFound();

  const total = invoiceTotal(invoice.items);

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10 print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between print:hidden">
          <Link href="/invoices" className="text-sm text-zinc-600 hover:underline">
            ← Retour aux factures
          </Link>
          <InvoiceActions invoiceId={invoice.id} status={invoice.status} />
        </div>

        <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-10 print:border-0 print:p-0">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">Facture {invoice.number}</h1>
              <p className="mt-1 text-sm text-zinc-500">{user?.businessName}</p>
            </div>
            <StatusBadge status={invoice.status} />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="font-medium text-zinc-500">Facturé à</p>
              <p className="mt-1 font-semibold text-zinc-900">{invoice.client.name}</p>
              {invoice.client.email && <p className="text-zinc-600">{invoice.client.email}</p>}
              {invoice.client.address && <p className="text-zinc-600">{invoice.client.address}</p>}
            </div>
            <div className="text-right">
              <p>
                <span className="font-medium text-zinc-500">Émise le </span>
                {new Intl.DateTimeFormat("fr-CA").format(invoice.issueDate)}
              </p>
              <p className="mt-1">
                <span className="font-medium text-zinc-500">Échéance </span>
                {new Intl.DateTimeFormat("fr-CA").format(invoice.dueDate)}
              </p>
            </div>
          </div>

          <table className="mt-8 w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left text-zinc-500">
                <th className="py-2 font-medium">Description</th>
                <th className="py-2 text-right font-medium">Qté</th>
                <th className="py-2 text-right font-medium">Prix unit.</th>
                <th className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b border-zinc-100">
                  <td className="py-2 text-zinc-900">{item.description}</td>
                  <td className="py-2 text-right text-zinc-600">{item.quantity}</td>
                  <td className="py-2 text-right text-zinc-600">{formatMoney(item.unitPrice)}</td>
                  <td className="py-2 text-right text-zinc-900">
                    {formatMoney(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-end">
            <div className="w-48 text-sm">
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold text-zinc-900">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="mt-8 border-t border-zinc-200 pt-4 text-sm text-zinc-600">
              <p className="font-medium text-zinc-500">Notes</p>
              <p className="mt-1 whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
