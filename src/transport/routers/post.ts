import { type RequestHandler, Router } from "express";
import type { PostHandler } from "../handlers/post.js";
import { createPostSchema, filterPostQuerySchema } from "../dto/requests.js";
import { idParamsSchema } from "../dto/common.js";
import { validate } from "../middlewares/validate.js";

export function createPostRouter(
	postHandler: PostHandler,
	requireAuth: RequestHandler,
): Router {
	const router = Router();

	router.get(
		"/",
		validate({ query: filterPostQuerySchema }),
		postHandler.handleGetAll,
	);
	router.get("/my", requireAuth, postHandler.handleGetMyPosts);
	router.get(
		"/:id",
		validate({ params: idParamsSchema }),
		postHandler.handleGetById,
	);
	router.post(
		"/",
		validate({ body: createPostSchema }),
		postHandler.handleCreate,
	);

	return router;
}
