import { Request, Response } from "express";
import { LinkService } from "./links.service.js";
import { createLinkSchema, updateLinkSchema, verifyLinkPasswordSchema } from "./links.schema.js";

const linkServive = new LinkService();

export class LinksController {
    async create(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado' });
            return;
        }

        const parsed = createLinkSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: 'Dados inválidos',
                details: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        try {
            const link = await linkServive.create(req.userId, parsed.data);
            res.status(201).json({ link });
        } catch (error) {
            if (error instanceof Error) {
                if (error.message === 'QUOTA_EXCEEDED') {
                    res.status(403).json({ error: 'Limite de links ativos atingido.' });
                    return;
                }

                if (error.message === 'RESERVED_CODE' || error.message === 'CODE_ALREADY_EXISTS') {
                    res.status(409).json({ error: 'Este código curto já está em uso ou é reservado' });
                    return;
                }
            }
            res.status(500).json({ error: 'Erro ao criar link' });
        }
    }

    async list(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado' });
            return;
        }

        const links = await linkServive.listByUser(req.userId);
        res.status(200).json({ links });
    }

    async getById(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado' });
            return;
        }

        try {
            const link = await linkServive.getById(req.params.id, req.userId);
            res.status(200).json({ link });
        } catch (error) {
            res.status(404).json({ error: 'Link não encontrado' });
        }
    }

    async update(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado' });
            return;
        }

        const parsed = updateLinkSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({
                error: 'Dados inválidos',
                details: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        try {
            const link = await linkServive.update(req.params.id, req.userId, parsed.data);
            res.status(200).json({ link });
        } catch (error) {
            res.status(404).json({ error: 'Link não encontrado' });
        }
    }

    async delete(req: Request, res: Response) {
        if (!req.userId) {
            res.status(401).json({ error: 'Não autenticado' });
            return;
        }

        try {
            await linkServive.delete(req.params.id, req.userId);
            res.status(204).send();
        } catch (error) {
            res.status(404).json({ error: 'Link não encontrado' });
        }
    }

    async redirect(req: Request, res: Response) {
        const userAgent = req.headers["user-agent"];
        const referer = req.headers.referer;

        try {
            const result = await linkServive.resolveRedirect(req.params.code, userAgent, referer);

            if (result.requiresPassword) {
                const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
                res.redirect(302, `${frontendUrl}/unlock/${result.shortCode}`)
                return;
            }
            res.redirect(302, result.originalUrl);
        } catch (error) {
            if (error instanceof Error) {
                if (error.message === 'LINK_EXPIRED') {
                    res.status(410).json({ error: 'Este link expirou.' });
                    return;
                }
                if (error.message === 'LINK_INACTIVE') {
                    res.status(403).json({ error: 'Este link está desativado.' })
                    return;
                }
            }
            res.status(404).json({ error: 'Link não encontrado.' });
        }
    }

    async verifyPassword(req: Request, res: Response) {
        const parsed = verifyLinkPasswordSchema.safeParse(req.body);
        if (!parsed.success) {
            res.status(400).json({ error: 'Senha é obrigatória.' });
            return;
        }

        const userAgent = req.headers["user-agent"];
        const referer = req.headers.referer;

        try {
            const result = await linkServive.verifyPasswordAndResolve(
                req.params.code,
                parsed.data.password,
                userAgent, 
                referer
            );
            res.status(200).json({ originalUrl: result.originalUrl });
        } catch (error) {
            if (error instanceof Error) {
                if (error.message === 'INVALID_LINK_PASSWORD') {
                    res.status(401).json({ error: 'Senha incorreta.' });
                    return;
                }
                if (error.message === 'LINK_EXPIRED') {
                    res.status(410).json({ error: 'Este link expirou.' });
                    return;
                }
            }
            res.status(404).json({ error: 'Link não encontrado.' })
        }
    }
}