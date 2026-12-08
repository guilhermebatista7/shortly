import { Request, Response, Router } from "express";
import { prisma } from "../config/prisma.js";

const jobsRouter = Router();

jobsRouter.post("/cleanup", async (req: Request, res: Response) => {
    const secret = req.headers['x-cron-secret'];
    if(!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET){
        res.status(401).json({ error: "Não autorizado." });
        return;
    }

    const result = await prisma.link.deleteMany({
        where: {
            expiresAt : { lt: new Date() },
        },
    });

    res.status(200).json({ detaledLinks: result.count });
})

export default jobsRouter;