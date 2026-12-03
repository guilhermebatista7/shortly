import { Router } from "express";
import { AnalyticsController } from "../modules/analytics/analytics.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const analyticsRouter = Router();
const analyticsController = new AnalyticsController();

analyticsRouter.get('/overview', authMiddleware, (req, res) => analyticsController.overview(req, res));
analyticsRouter.get('/:linkId', authMiddleware, (req, res) => analyticsController.byLink(req, res));

export default analyticsRouter;