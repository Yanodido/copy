import Link from "next/link";
import { verifySession } from "@/lib/dal";
import prisma from "@/lib/prisma";
import NewInvoiceForm from "./NewInvoiceForm";

export default async function NewInvoicePage() {
  const { userId } = await verifySession();

  const clients = await prisma.client.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-2xl rounded-lg border border-zinc-200 bg-white p-8">
        <h1 className="text-xl font-bold text-zinc-900">Nouvelle facture</h1>

        {clients.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-600">
            Vous devez d&apos;abord{" "}
            <Link href="/clients/new" className="font-medium underline">
              créer un client
            </Link>{" "}
            avant de pouvoir facturer.
          </p>
        ) : (
          <NewInvoiceForm clients={clients} />
        )}
      </div>
    </main>
  );
}
