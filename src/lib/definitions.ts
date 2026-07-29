import * as z from "zod";

export const SignupFormSchema = z.object({
  businessName: z.string().min(2, { error: "2 caractères minimum." }).trim(),
  email: z.email({ error: "Courriel invalide." }).trim(),
  password: z
    .string()
    .min(8, { error: "8 caractères minimum." })
    .regex(/[a-zA-Z]/, { error: "Doit contenir une lettre." })
    .regex(/[0-9]/, { error: "Doit contenir un chiffre." }),
});

export const LoginFormSchema = z.object({
  email: z.email({ error: "Courriel invalide." }).trim(),
  password: z.string().min(1, { error: "Mot de passe requis." }),
});

export type FormState =
  | {
      errors?: Record<string, string[]>;
      message?: string;
    }
  | undefined;

export const ClientFormSchema = z.object({
  name: z.string().min(1, { error: "Nom requis." }).trim(),
  email: z.union([z.email({ error: "Courriel invalide." }), z.literal("")]).optional(),
  address: z.string().optional(),
});

export const InvoiceItemSchema = z.object({
  description: z.string().min(1, { error: "Description requise." }),
  quantity: z.coerce.number().positive({ error: "Doit être positif." }),
  unitPrice: z.coerce.number().nonnegative({ error: "Doit être positif ou nul." }),
});

export const InvoiceFormSchema = z.object({
  clientId: z.string().min(1, { error: "Client requis." }),
  dueDate: z.string().min(1, { error: "Date d'échéance requise." }),
  notes: z.string().optional(),
  items: z.array(InvoiceItemSchema).min(1, { error: "Au moins un item requis." }),
});
