import { prisma } from "../../config/prisma.js";

function parseDevice(userAgent?: string): string {
    if(!userAgent) return 'Desconhecido';
    if(/mobile|android|iphone|ipad/i.test(userAgent)) return 'Mobile';
    return 'Desktop';
}

function parseReferrer(referer?: string): string {
    if(!referer) return 'Direto';
    try {
        return new URL(referer).hostname;
    } catch {
        return 'Direto';
    }
}

export class AnalyticsService {
    async recordClick(linkId: string, userAgent?: string, referer?: string){
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const device = parseDevice(userAgent);
        const referrerDomain = parseReferrer(referer);

        //findFirst, pois passamos atributos que não são único para 'where'
        const existing = await prisma.linkDailyStat.findFirst({
            where: {linkId, date: today, device, referrerDomain},
        });

        if(existing){
            await prisma.linkDailyStat.update({
                where: { id: existing.id },
                data: { clicks: { increment: 1} },
            });
            return;
        }

        await prisma.linkDailyStat.create({
            data: { 
                linkId,
                date: today,
                device,
                referrerDomain,
                clicks: 1
            }
        })
    }

    async getOverview(userId: string){
        const links = await prisma.link.findMany({
            where: { userId },
            select: { id: true, shortCode: true, title: true, clickCount: true, isActive: true },
        });

        const totalLinks = links.length;
        const activeLinks = links.filter((l) => l.isActive).length;
        const totalClicks = links.reduce((acc, l) => acc + Number(l.clickCount), 0);

        const topLinks = [...links]
            .sort((a, b) => Number(b.clickCount) - Number(a.clickCount))
            .slice(0, 5)
            .map((l) => ({ ...l, clickCount: Number(l.clickCount) }));

        return { totalLinks, activeLinks, totalClicks, topLinks };
    }

    async getLinkAnalytics(linkId: string, userId: string){
        const link = await prisma.link.findFirst({ where: { id: linkId, userId } });
        if(!link) throw new Error('LINK_NOT_FOUND');

        const stats = await prisma.linkDailyStat.findMany({
            where: { linkId },
            orderBy: { date: 'desc' },
        })

        return {
            linkId,
            totalClicks: Number (link.clickCount),
            stats: stats.map((s) => ({
                date: s.date.toISOString().split("T")[0],
                device: s.device,
                referrerDomain: s.referrerDomain,
                clicks: Number(s.clicks)
            }))
        }
    }
}