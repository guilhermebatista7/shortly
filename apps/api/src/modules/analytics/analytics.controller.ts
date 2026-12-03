import { Request, Response } from "express";
import { AnalyticsService } from "./analytics.service.js";

const analyticsService = new AnalyticsService();

export class AnalyticsController {
    async overview(req: Request, res: Response) {
        if(!req.userId) {
            return res.status(401).json({ error: 'Não autenticado' });
        }

        const data = await analyticsService.getOverview(req.userId);
        res.status(200).json(data);
    }

    async byLink(req: Request, res: Response){
        if(!req.userId){
            return res.status(401).json({ error: 'Não autenticado' });
        }

        try {
            const data = await analyticsService.getLinkAnalytics(req.params.linkId, req.userId);
            res.status(200).json(data);
        } catch (error) {
            res.status(404).json({ error: 'Link não encontrado' });
        }
    }
}