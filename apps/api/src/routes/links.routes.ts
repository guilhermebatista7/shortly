import { Router } from "express";
import { LinksController } from "../modules/links/links.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createLinkLimiter } from "../middlewares/rate-limit.middleware.js";

const linksRouter = Router();
const linksController = new LinksController();

//Rota pública para validar senha de link protegido
linksRouter.post('/:code/verify-password', (req, res) => linksController.verifyPassword(req, res));

//Rotas privadas
linksRouter.post('/', authMiddleware, createLinkLimiter, (req, res) => linksController.create(req, res));
linksRouter.get('/', authMiddleware, (req, res) => linksController.list(req, res));
linksRouter.get('/:id', authMiddleware, (req, res) => linksController.getById(req, res));
linksRouter.patch(':id', authMiddleware, (req, res) => linksController.update(req, res));
linksRouter.delete('/:id', authMiddleware, (req, res) => linksController.delete(req, res));

export default linksRouter;