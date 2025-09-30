import express from "express";
import cors from "cors";
import helmet from "helmet";
import { authRouter } from "./routes/authRoute";
import { usersRouter } from "./routes/userRoute";
import { tasksRouter } from "./routes/tasksRoute";
import { errorHandler, notFound } from "./middleware/errorHandler";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/tasks", tasksRouter);

app.use(notFound);
app.use(errorHandler);