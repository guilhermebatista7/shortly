import rateLimit from "express-rate-limit";

export const generallimiter = rateLimit({
    windowMs: 60 * 1000, // 1 min
    max: 60,
    standardHeaders: false,
    legacyHeaders: false,
    message: { error: 'Muitas requisições. Tente novamente em 1 minuto' },
});

export const authLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, 
    max: 5,
    standardHeaders: false,
    legacyHeaders: false,
    message: { error: 'Muitas tentativas. Aguarde 5 minutos. ' },
});

export const createLinkLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: false,
    legacyHeaders: false,
    message: { error: 'Limite de criação por hora atingido.' },
});