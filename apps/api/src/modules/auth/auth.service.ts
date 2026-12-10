import { LoginInput, RegisterInput, UpdateProfileInput } from "./auth.schema.js";
import { prisma } from "../../config/prisma.js";
import bcrypt from "bcrypt";
import { signAccessToken } from "../../utils/jwt.js";

const SALT_ROUNDS = 10;

export class AuthService {
    async register(data: RegisterInput) {
        const existingUser = await prisma.user.findUnique({
            where: {
                email: data.email,
            }
        });

        if (existingUser) {
            throw new Error("EMAIL_ALREADY_EXISTS");
        }

        const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        const token = signAccessToken(user.id);

        return { user, token };
    }

    async login(data: LoginInput) {
        const user = await prisma.user.findUnique({
            where: {
                email: data.email,
            }
        });

        if (!user) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

        if (!isPasswordValid) {
            throw new Error("INVALID_CREDENTIALS");
        }

        const token = signAccessToken(user.id);

        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
            },
            token,
        };
    }

    async updateProfile(userId: string, data: UpdateProfileInput) {
        const updateData: { name?: string; passwordHash?: string, email?: string } = {};
        if (data.name) updateData.name = data.name;
        if (data.password) updateData.passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
        if (data.email) {
            const inUse = await prisma.user.findFirst({
                where: { email: data.email, NOT: { id: userId } },
            });
            if (inUse) throw new Error("EMAIL_ALREADY_EXISTS");
            updateData.email = data.email;
        }

        return prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: { id: true, name: true, email: true, createdAt: true },
        });
    }

    async getMe(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        if (!user) {
            throw new Error("USER_NOT_FOUND");
        }

        return user;
    }
}