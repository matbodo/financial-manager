import { z } from "zod";

export const signatureSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório"),
  value: z.coerce
    .number({ invalid_type_error: "Informe um valor válido" })
    .positive("O valor deve ser maior que zero"),
  billing_day: z.coerce
    .number({ invalid_type_error: "Informe um dia válido" })
    .int("O dia deve ser um número inteiro")
    .min(1, "O dia de cobrança deve ser entre 1 e 31")
    .max(31, "O dia de cobrança deve ser entre 1 e 31"),
  account_id: z.number().int().positive().nullable().optional(),
});

export type SignatureFormData = z.infer<typeof signatureSchema>;
