import { type RequestHandler, Router } from "express";
import type { AuthHandler } from "../handlers/auth.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema, registerSchema } from "../dto/requests.js";

export function createAuthRouter(
	authHandler: AuthHandler,
	requireAuth: RequestHandler,
): Router {
	const router = Router();

	router.post(
		"/register",
		validate({ body: registerSchema }),
		authHandler.handleRegister,
	);
	router.post(
		"/login",
		validate({ body: loginSchema }),
		authHandler.handleLogin,
	);
	router.post("/refresh", authHandler.handleRefresh);
	router.get("/me", requireAuth, authHandler.handleGetMe);
	router.post("/logout", authHandler.handleLogout);

	return router;
}
