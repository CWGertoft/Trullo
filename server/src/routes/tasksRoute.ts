import { Router } from "express";
import { validate } from "../middleware/validate";
import { createTaskSchema, taskIdParam, updateTaskSchema } from "../validators/tasksValidator";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "../controllers/tasksController";
import { requireAuth } from "../middleware/auth";

export const tasksRouter = Router();



tasksRouter.get("/", requireAuth, listTasks);

tasksRouter.post("/", requireAuth, validate(createTaskSchema), createTask);

tasksRouter.get("/:id", requireAuth, validate(taskIdParam), getTask);

tasksRouter.patch("/:id", requireAuth, validate(updateTaskSchema), updateTask);

tasksRouter.delete("/:id", requireAuth, validate(taskIdParam), deleteTask);