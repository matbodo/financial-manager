import { z } from "zod";

export const expenseSchema = z.object({
  name: z.string().trim().min(1, "O nome é obrigatório"),
  value: z.coerce
    .number({ invalid_type_error: "Informe um valor válido" })
    .positive("O valor deve ser maior que zero"),
  account_id: z.number().int().positive().nullable().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
