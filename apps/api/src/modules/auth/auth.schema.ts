import z from "zod";

export const registerSchema = z
    .object({
        name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres").max(100),
        email: z.string().email("Email inválido").trim().toLowerCase(),
        password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").max(100),
        confirmPassword: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").max(100),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "As senhas não coincidem",
        path: ["confirmPassword"],
    });

export const loginSchema = z.object({
    email: z.string().email("Email inválido").trim().toLowerCase(),
    password: z.string().min(1, "Senha é obrigatória").max(100),
});

export const updateProfileSchema = z.object({
    name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres").max(100).optional(),
    password: z.string().min(6, "Senha deve ter no mínimo 6 carateres").max(100).optional(),
    email: z.string().email("Email inválido").trim().toLowerCase(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;