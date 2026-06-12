import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sessionRouter from "./session";
import userRouter from "./user";
import authRouter from "./auth";
import spinRouter from "./spin";
import claimRouter from "./claim";
import storeRouter from "./store";
import participantsRouter from "./participants";
import tournamentRouter from "./tournament";
import adminRouter from "./admin";
import logsRouter from "./logs";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/session", sessionRouter);
router.use("/user", userRouter);
router.use("/auth", authRouter);
router.use("/spin", spinRouter);
router.use("/claim", claimRouter);
router.use("/store", storeRouter);
router.use("/participants", participantsRouter);
router.use("/tournament", tournamentRouter);
router.use("/admin", adminRouter);
router.use("/logs", logsRouter);

export default router;
