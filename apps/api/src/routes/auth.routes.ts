import { Router } from "express";
import { AuthController } from "../modules/auth/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

const authRouter = Router();
const authController = new AuthController();

authRouter.post('/register', authLimiter, (req, res) => authController.register(req, res));
authRouter.post('/login', authLimiter, (req, res) => authController.login(req, res));
authRouter.post('/logout', (req, res) => authController.logout(req, res));
authRouter.patch('/me', authMiddleware, (req, res) => authController.updateMe(req, res));
authRouter.get('/me', authMiddleware, (req, res) => authController.me(req, res));

export default authRouter;