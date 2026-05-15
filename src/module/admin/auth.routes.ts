import { Router } from "express";
import * as controller from "./controller.ts"

const router = Router();
router.post("/auth/google", controller.googleAuth);

export default router;
