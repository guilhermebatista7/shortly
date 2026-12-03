import { nanoid } from "nanoid";
import { prisma } from "../../config/prisma.js";
import { CreateLinkInput, UpdateLinkInput } from "./links.schema.js";
import bcrypt from "bcrypt";
import { AnalyticsService } from "../analytics/analytics.service.js";

const RESERVED_CODES = new Set(['api', 'auth', 'links', 'analytics', 'health']);
const SALT_ROUNDS = 10;

const analyticsService = new AnalyticsService();

function formatLink(link: {
    id: string;
    userId: string;
    shortCode: string;
    originalUrl: string;
    title?: string | null;
    passwordHash: string | null;
    expiresAt: Date | null;
    isActive: boolean;
    clickCount: bigint;
    createdAt: Date;
    updatedAt: Date;
}) {
    return {
        id: link.id,
        shortCode: link.shortCode,
        originalUrl: link.originalUrl,
        title: link.title,
        hasPassword: Boolean(link.passwordHash),
        expiresAt: link.expiresAt,
        isActive: link.isActive,
        clickCount: Number(link.clickCount),
        createdAt: link.createdAt,
        updatedAt: link.updatedAt,
    };
}

export class LinkService {
    async create(userId: string, data: CreateLinkInput) {
        const maxActive = Number(process.env.MAX_ACTIVE_LINKS_PER_USER || 10);
        const activeCount = await prisma.link.count({
            where: {
                userId,
                isActive: true,
            }
        });

        if (activeCount >= maxActive) {
            throw new Error('QUOTA_EXCEEDED');
        }

        const shortCode = data.customCode ?? nanoid(7);

        if (RESERVED_CODES.has(shortCode.toLowerCase())) {
            throw new Error('RESERVED_CODE');
        }

        const existing = await prisma.link.findUnique({
            where: { shortCode },
        });

        if (existing) {
            throw new Error('CODE_ALREADY_EXSISTS');
        }

        const passwordHash = data.password ? await bcrypt.hash(data.password, SALT_ROUNDS) : null;

        const defaultDays = Number(process.env.DEFAULT_LINK_EXPIRATION_DAYS || 7);
        const expiresAt = data.expiresAt ? new Date(data.expiresAt) : new Date(Date.now() + defaultDays * 24 * 60 * 60 * 1000);

        const link = await prisma.link.create({
            data: {
                userId,
                shortCode,
                originalUrl: data.originalUrl,
                title: data.title || null,
                passwordHash,
                expiresAt,
            },
        });

        return formatLink(link);
    }

    async listByUser(userId: string) {
        const links = await prisma.link.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
        return links.map(formatLink);
    }

    async getById(id: string, userId: string) {
        const link = await prisma.link.findUnique({
            where: { id, userId },
        });

        if (!link) {
            throw new Error('LINK_NOT_FOUND');
        }

        return formatLink(link);
    }

    async update(id: string, userId: string, data: UpdateLinkInput) {
        const existing = await prisma.link.findUnique({
            where: { id, userId },
        });

        if (!existing) {
            throw new Error("LINK_NOT_FOUND");
        }

        let passwordHash = existing.passwordHash;
        if(data.password === null){
            passwordHash = null;
        } else if (data.password !== undefined) {
            passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
        }

        const update = await prisma.link.update({
            where: { id },
            data: {
                title: data.title !== undefined ? data.title : existing.title,
                isActive: data.isActive !==undefined ? data.isActive : existing.isActive,
                expiresAt: data.expiresAt === null 
                    ? null 
                    : data.expiresAt !== undefined
                        ? new Date(data.expiresAt)
                        : existing.expiresAt,
                passwordHash,
            },
        });
        return formatLink(update);
    }

    async delete(id: string, userId: string){
        const existing = await prisma.link.findUnique({
            where: {id, userId},
        });

        if(!existing){
            throw new Error('LINK_NOT_FOUND');
        }

        await prisma.link.delete({ where: { id }});
    }

    async resolveRedirect(shortCode: string, userAgent?: string, referer?: string){
        const link = await prisma.link.findUnique({
            where: { shortCode },
        });

        if(!link){
            throw new Error('LINK_NOT_FOUND');
        }

        if(!link.isActive){
            throw new Error('LINK_INACTIVE');
        }

        if(link.expiresAt && new Date > link.expiresAt){
            throw new Error('LINK_EXPIRED');
        }

        if(link.passwordHash){
            return { requiresPassword: true as const, shortCode: link.shortCode };
        }

        await prisma.link.update({
            where: { id: link.id },
            data: { clickCount: { increment: 1 }},
        })

        await analyticsService.recordClick(link.id, userAgent, referer);

        return { requiresPassword: false as const, originalUrl: link.originalUrl};
    }

    async verifyPasswordAndResolve(shortCode: string, password: string, userAgent?: string, referer?: string){
        const link = await prisma.link.findUnique({
            where: { shortCode },
        });

        if(!link || !link.isActive){
            throw new Error('LINK_NOT_FOUND');
        }

        if(link.expiresAt && new Date() > link.expiresAt){
            throw new Error('LINK_EXPIRED');
        }

        if(!link.passwordHash){
            return { originalUrl: link.originalUrl };
        }

        const isValid = await bcrypt.compare(password, link.passwordHash);
        if(!isValid){
            throw new Error('INVALID_LINK_PASSWORD');
        }

        await prisma.link.update({
            where: { id: link.id },
            data: { clickCount: { increment: 1 } },
        });

        await analyticsService.recordClick(link.id, userAgent, referer);

        return { originalUrl: link.originalUrl };
    }
}