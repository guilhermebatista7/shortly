import { NextFunction, Request, Response } from "express";
import { verifyAccessToken } from "../utils/jwt.js";

// Estende a tipagem do Request do Express para incluir userId
declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction){
    const token = req.cookies?.access_token;

    if(!token){
        res.status(401).json({ error: 'Não autenticado. Token ausente '});
        return;
    }

    try {
        const payload = verifyAccessToken(token);
        req.userId = payload.sub;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
}