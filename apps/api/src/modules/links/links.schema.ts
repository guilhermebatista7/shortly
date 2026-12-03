import z from "zod";

// Valida se URl é bem formada e usa apenas http ou https
const safeUrlSchema = z
    .string()
    .trim()
    .max(2000, "A URL deve ter no máximo 2000 caracteres")
    .refine(
        (value) => {
            try {
                const url =  new URL(value);
                return url.protocol === 'http:' || url.protocol === 'https:';
            } catch (error) {
                return false;
            }
        },
        { message: 'URL inválida. Utilize apenas protocolos http:// ou https://' }
    );

export const createLinkSchema = z.object({
    originalUrl: safeUrlSchema,
    customCode: z
        .string()
        .trim()
        .regex(/^[a-zA-z0-9_-]{3,20}$/, 'Código personalizado deve ter entre 3 e 20 caracteres (letras, números, - ou _)')
        .optional(),
        title: z.string().trim().max(100, "Título deve ter no mínimo 100 caracteres").optional(),
        password: z.string().min(4, 'A senha do lin deve ter no mínimo 4 caracteres').max(50).optional(),
        expiresAt: z.string().datetime({ message: 'Data de expiração inválida' }).optional(),
});

export const updateLinkSchema = z.object({
    title: z.string().trim().max(100).nullable().optional(),
    isActive: z.boolean().optional(),
    password: z.string().min(4).max(50).nullable().optional(),
    expiresAt: z.string().datetime().nullable().optional(),
});

export const verifyLinkPasswordSchema = z.object({
    password: z.string().min(1, 'Senha é obrigatória'),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;