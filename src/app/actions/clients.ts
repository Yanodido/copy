"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/dal";
import { ClientFormSchema, type FormState } from "@/lib/definitions";

export async function createClient(_state: FormState, formData: FormData): Promise<FormState> {
  const { userId } = await verifySession();

  const validatedFields = ClientFormSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    address: formData.get("address"),
  });

  if (!validatedFields.success) {
    return { errors: validatedFields.error.flatten().fieldErrors };
  }

  const { name, email, address } = validatedFields.data;

  await prisma.client.create({
    data: { userId, name, email: email || null, address: address || null },
  });

  revalidatePath("/clients");
  redirect("/clients");
}

export async function deleteClient(clientId: string) {
  const { userId } = await verifySession();

  const client = await prisma.client.findFirst({ where: { id: clientId, userId } });
  if (!client) return;

  await prisma.client.delete({ where: { id: client.id } });
  revalidatePath("/clients");
}
