import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres"),
  email: z.string().trim().email("Formato de e-mail inválido"),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Formato de e-mail inválido"),
  password: z
    .string()
    .min(6, "A senha é obrigatória e deve ter no mínimo 6 caracteres"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Formato de e-mail inválido"),
});
export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, "A nova senha deve ter pelo menos 6 caracteres"),
    confirmPassword: z.string().min(1, "Confirme a nova senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
