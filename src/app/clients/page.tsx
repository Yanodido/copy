import Link from "next/link";
import { verifySession } from "@/lib/dal";
import prisma from "@/lib/prisma";
import DeleteClientButton from "./DeleteClientButton";

export default async function ClientsPage() {
  const { userId } = await verifySession();

  const clients = await prisma.client.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-zinc-900">Clients</h1>
          <Link
            href="/clients/new"
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            Nouveau client
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {clients.length === 0 ? (
            <p className="p-6 text-sm text-zinc-500">Aucun client pour l&apos;instant.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-left text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Nom</th>
                  <th className="px-4 py-3 font-medium">Courriel</th>
                  <th className="px-4 py-3 font-medium">Adresse</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-t border-zinc-100">
                    <td className="px-4 py-3 font-medium text-zinc-900">{client.name}</td>
                    <td className="px-4 py-3 text-zinc-600">{client.email || "—"}</td>
                    <td className="px-4 py-3 text-zinc-600">{client.address || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <DeleteClientButton clientId={client.id} />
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
