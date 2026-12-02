import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import type { Config } from "./config.js";
import type { Container } from "./container.js";
import { ROUTES } from "./shared/constants/routes.js";
import { createAuthRouter } from "./transport/routers/auth.js";
import { createPostRouter } from "./transport/routers/post.js";

export function createApp(container: Container, config: Config) {
	const app = express();

	app.use(cors({ origin: config.corsOrigin, credentials: true }));
	app.use(express.json());
	app.use(cookieParser());

	app.use(
		ROUTES.POSTS,
		createPostRouter(container.postHandler, container.requireAuth),
	);
	app.use(
		ROUTES.AUTH,
		createAuthRouter(container.authHandler, container.requireAuth),
	);

	return app;
}
