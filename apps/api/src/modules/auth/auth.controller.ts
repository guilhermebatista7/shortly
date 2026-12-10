import { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { loginSchema, registerSchema, updateProfileSchema } from "./auth.schema.js";

const authService = new AuthService();

const isProduction = process.env.NODE_ENV === 'production';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    maxAge: 60 * 60 * 1000 * 24 * 7, //7 dias
}

export class AuthController {
    async register(req: Request, res: Response) {
        const parsed = registerSchema.safeParse(req.body);

        if (!parsed.success) {
            res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors, });
            return;
        }

        try {
            const { user, token } = await authService.register(parsed.data);
            res.cookie('access_token', token, COOKIE_OPTIONS);
            res.status(201).json({ user });
        } catch (error) {
            if (error instanceof Error && error.message == 'EMAIL_ALREADY_EXISTS') {
                res.status(409).json({ error: 'Este e-mail já está em uso' });
                return;
            }
            res.status(500).json({ error: 'Erro interno ao cadstrar usuário' });
        }
    }

    async login(req: Request, res: Response) {
        const parsed = loginSchema.safeParse(req.body);

        if (!parsed.success) {
            res.status(400).json({ error: 'Dados inválidos', details: parsed.error.flatten().fieldErrors });
            return;
        }

        try {
            const { token, user } = await authService.login(parsed.data);
            res.cookie('access_token', token, COOKIE_OPTIONS),
                res.status(200).json({ user })
        } catch (error) {
            if (error instanceof Error && error.message === 'INVALID_CREDENTIALS') {
                res.status(401).json({ error: 'E-mail ou senha inválidos' });
                return;
            }
            res.status(500).json({ error: 'Erro interno ao realizar login' });
        }
    }

    async logout(_req: Request, res: Response) {
        res.clearCookie('access_token', {
            httpOnly: true,
            secure: isProduction,
            sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
            path: '/',
        });
        res.status(200).json({ message: 'Logout realizado com sucesso. ' });
    }

    async updateMe(req: Request, res: Response) {
        if (!req.userId) return res.status(401).json({ error: "Não autenticado." });
        const parsed = updateProfileSchema.safeParse(req.body);
        
        if (!parsed.success) {
            return res.status(400).json({ error: "Dados inválidos", details: parsed.error.flatten().fieldErrors });
        }
        const user = await authService.updateProfile(req.userId, parsed.data);
        res.status(200).json({ user });
    }

    async me(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado.' });
            return;
        }

        try {
            const user = await authService.getMe(req.userId);
            res.status(200).json({ user });
        } catch (error) {
            res.status(404).json({ error: 'Usuário não encontrado.' });
        }
    }
}