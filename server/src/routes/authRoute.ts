import { Router } from "express";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema, requestResetSchema, resetPasswordSchema } from "../validators/authValidator";
import { login, register, requestReset, resetPassword, me } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);

authRouter.get("/me", requireAuth, me);

authRouter.post("/password/reset/request", validate(requestResetSchema), requestReset);
authRouter.post("/password/reset/confirm", validate(resetPasswordSchema), resetPassword);
