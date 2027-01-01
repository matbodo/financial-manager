import { z } from "zod";

export const accountSchema = z.object({
  name: z
    .string()
    .min(1, "Informe o nome da conta")
    .max(60, "Nome muito longo"),
  type: z.enum(["CHECKING", "SAVINGS", "WALLET", "INVESTMENT"], {
    message: "Selecione o tipo da conta",
  }),
  balance: z.number(),
  color: z
    .string()
    .regex(
      /^#([0-9A-Fa-f]{6})$/,
      "Informe uma cor hexadecimal válida (ex: #10b981)",
    ),
});

export type AccountFormData = z.infer<typeof accountSchema>;
