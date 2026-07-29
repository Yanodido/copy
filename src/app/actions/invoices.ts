"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { InvoiceFormSchema, type FormState } from "@/lib/definitions";
import type { InvoiceStatus } from "@/generated/prisma/client";

export async function createInvoice(_state: FormState, formData: FormData): Promise<FormState> {
  const { userId } = await verifySession();

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("itemsJson") || "[]"));
  } catch {
    return { message: "Items de facture invalides." };
  }

  const validatedFields = InvoiceFormSchema.safeParse({
    clientId: formData.get("clientId"),
    dueDate: formData.get("dueDate"),
    notes: formData.get("notes"),
    items,
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { clientId, dueDate, notes, items: validItems } = validatedFields.data;

  const client = await prisma.client.findFirst({ where: { id: clientId, userId } });
  if (!client) {
    return { message: "Client introuvable." };
  }

  const invoiceCount = await prisma.invoice.count({ where: { userId } });
  const number = `INV-${String(invoiceCount + 1).padStart(4, "0")}`;

  const invoice = await prisma.invoice.create({
    data: {
      userId,
      clientId,
      number,
      dueDate: new Date(dueDate),
      notes: notes || null,
      items: {
        create: validItems.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      },
    },
  });

  revalidatePath("/invoices");
  redirect(`/invoices/${invoice.id}`);
}

export async function updateInvoiceStatus(invoiceId: string, status: InvoiceStatus) {
  const { userId } = await verifySession();

  const invoice = await prisma.invoice.findFirst({ where: { id: invoiceId, userId } });
  if (!invoice) return;

  await prisma.invoice.update({ where: { id: invoice.id }, data: { status } });
  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoiceId}`);
}

export async function deleteInvoice(invoiceId: string) {
  const { userId } = await verifySession();

  const invoice = await prisma.invoice.findFirst({ where: { id: invoiceId, userId } });
  if (!invoice) return;

  await prisma.invoice.delete({ where: { id: invoice.id } });
  revalidatePath("/invoices");
  redirect("/invoices");
}
