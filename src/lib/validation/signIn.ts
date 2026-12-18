import { z } from "zod";

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe o email.")
    .email("Informe um email válido."),
  password: z.string().min(1, "Informe a senha."),
});

export type SignInInput = z.infer<typeof signInSchema>;
