import { Router, type IRouter } from "express";
import healthRouter from "./health";
import griffoRouter from "./griffo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(griffoRouter);

export default router;
