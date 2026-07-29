"use client";

import { useActionState, useState } from "react";
import { createInvoice } from "@/app/actions/invoices";
import { formatMoney } from "@/lib/money";

type Item = { description: string; quantity: string; unitPrice: string };

export default function NewInvoiceForm({ clients }: { clients: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createInvoice, undefined);
  const [items, setItems] = useState<Item[]>([{ description: "", quantity: "1", unitPrice: "" }]);

  const total = items.reduce(
    (sum, item) => sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0),
    0,
  );

  function updateItem(index: number, field: keyof Item, value: string) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function addItem() {
    setItems((prev) => [...prev, { description: "", quantity: "1", unitPrice: "" }]);
  }

  function removeItem(index: number) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <input
        type="hidden"
        name="itemsJson"
        value={JSON.stringify(
          items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        )}
      />

      <div>
        <label htmlFor="clientId" className="text-sm font-medium text-zinc-700">
          Client
        </label>
        <select
          id="clientId"
          name="clientId"
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
        >
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
        {state?.errors?.clientId && (
          <p className="mt-1 text-xs text-red-600">{state.errors.clientId[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="dueDate" className="text-sm font-medium text-zinc-700">
          Date d&apos;échéance
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
        {state?.errors?.dueDate && (
          <p className="mt-1 text-xs text-red-600">{state.errors.dueDate[0]}</p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium text-zinc-700">Items</label>
        <div className="mt-2 flex flex-col gap-2">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2">
              <input
                placeholder="Description"
                value={item.description}
                onChange={(e) => updateItem(index, "description", e.target.value)}
                className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Qté"
                value={item.quantity}
                onChange={(e) => updateItem(index, "quantity", e.target.value)}
                className="w-20 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Prix"
                value={item.unitPrice}
                onChange={(e) => updateItem(index, "unitPrice", e.target.value)}
                className="w-24 rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="px-2 text-sm text-red-600 hover:underline"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {state?.errors?.items && (
          <p className="mt-1 text-xs text-red-600">{state.errors.items[0]}</p>
        )}
        <button
          type="button"
          onClick={addItem}
          className="mt-2 text-sm font-medium text-zinc-700 hover:underline"
        >
          + Ajouter un item
        </button>
      </div>

      <div>
        <label htmlFor="notes" className="text-sm font-medium text-zinc-700">
          Notes (optionnel)
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
        <span className="text-sm text-zinc-600">Total</span>
        <span className="text-lg font-bold text-zinc-900">{formatMoney(total)}</span>
      </div>

      {state?.message && <p className="text-sm text-red-600">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
      >
        {pending ? "Création..." : "Créer la facture"}
      </button>
    </form>
  );
}
