import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z.string().trim().min(1, "Informe o primeiro nome."),
    lastName: z.string().trim().min(1, "Informe o sobrenome."),
    email: z
      .string()
      .trim()
      .min(1, "Informe o email.")
      .pipe(z.email("Informe um email válido.")),
    password: z.string().min(8, "A senha deve ter no mínimo 8 caracteres."),
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não conferem.",
    path: ["confirmPassword"],
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
