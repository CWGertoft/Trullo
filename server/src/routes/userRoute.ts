import { Router } from "express";
import { validate } from "../middleware/validate";
import { createUserSchema, updateUserSchema, userIdParam } from "../validators/userValidator";
import { createUser, deleteUser, getUser, listUsers, updateUser, listUserOptions } from "../controllers/userController";
import { requireAdmin, requireAuth, requireSelfOrAdmin } from "../middleware/auth";

export const usersRouter = Router();


usersRouter.get("/", requireAuth, requireAdmin, listUsers);
usersRouter.post("/", requireAuth, requireAdmin, validate(createUserSchema), createUser);
usersRouter.get("/options", requireAuth, listUserOptions);

usersRouter.get("/:id", requireAuth, validate(userIdParam), requireSelfOrAdmin, getUser);
usersRouter.patch("/:id", requireAuth, validate(updateUserSchema), requireSelfOrAdmin, updateUser);
usersRouter.delete("/:id", requireAuth, validate(userIdParam), requireAdmin, deleteUser);