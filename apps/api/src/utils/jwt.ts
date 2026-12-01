import jwt from "jsonwebtoken";

interface TokenPayload {
    sub: string; //ID do usuário
}

const getJwtConfig = () => {
    const secret = process.env.JWT_SECRET;
    if(!secret) {
        throw new Error("JWT_SECRET não definido");
    }

    return {
        secret, 
        issuer: process.env.JWT_ISSUER || "shortly-api",
        audience: process.env.JWT_AUDIENCE || "shortly-web"
    };
};

export function signAccessToken(userId: string): string {
    const { secret, issuer, audience } = getJwtConfig();

    return jwt.sign({ sub: userId }, secret, {
        algorithm: "HS256",
        expiresIn: "7d",
        issuer,
        audience,
    });
}    

export function verifyAccessToken(token: string): TokenPayload {
    const { secret, issuer, audience } = getJwtConfig();

    return jwt.verify(token, secret, {
        algorithms: ["HS256"],
        issuer,
        audience
    }) as TokenPayload;
}