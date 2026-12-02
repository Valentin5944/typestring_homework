import { type RequestHandler, Router } from "express";
import type { PostHandler } from "../handlers/post.js";

export function createPostRouter(
	postHandler: PostHandler,
	requireAuth: RequestHandler,
): Router {
	const router = Router();

	router.get("/", postHandler.handleGetAll);
	router.get("/my", requireAuth, postHandler.handleGetMyPosts);
	router.get("/:id", postHandler.handleGetById);
	router.post("/", postHandler.handleCreate);

	return router;
}
