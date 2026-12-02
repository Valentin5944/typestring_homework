import type { PostService } from "../../services/service.types.js";
import type { CreatePostRequest, FilterPostQuery } from "../dto/requests.js";
import type { RequestHandler } from "express";
import type { ErrorResponse, IdParams, NoParams } from "../dto/common.js";
import type { Post } from "../../domain/post/entity.js";

export interface PostHandler {
	handleGetAll: RequestHandler<
		NoParams,
		Post[] | ErrorResponse,
		undefined,
		FilterPostQuery
	>;
	handleGetById: RequestHandler<IdParams, Post | ErrorResponse>;
	handleCreate: RequestHandler<
		NoParams,
		Post | ErrorResponse,
		Partial<CreatePostRequest> | undefined
	>;
	handleGetMyPosts: RequestHandler<NoParams, Post[] | ErrorResponse>;
}

export function createPostHandler(postService: PostService): PostHandler {
	return {
		async handleGetAll(req, res) {
			const { category, take } = req.query;
			res.json(await postService.getAll(category, take));
		},

		async handleGetById(req, res) {
			const post = await postService.getById(req.params.id);
			if (!post) {
				res.status(404).json({ error: "Post not found" });
				return;
			}
			res.json(post);
		},

		async handleCreate(req, res) {
			const { title, content, category, authorId } = req.body ?? {};
			if (!title || !content || !category) {
				res.status(422).json({
					error: "Title, content and category are required",
				});
				return;
			}
			if (typeof authorId !== "number" || !Number.isInteger(authorId)) {
				res.status(422).json({ error: "Number needed" });
				return;
			}
			try {
				const post = await postService.createPost({
					title,
					content,
					category,
					authorId,
				});
				res.status(201).json(post);
			} catch (error) {
				if (
					error instanceof Error &&
					error.message === "AUTHOR_NOT_FOUND"
				) {
					res.status(404).json({ error: "Author not found" });
					return;
				}
				if (
					error instanceof Error &&
					error.message === "CATEGORY_NOT_FOUND"
				) {
					res.status(404).json({ error: "Category not found" });
					return;
				}
				console.error(error);
				res.status(500).json({ error: "Internal server error" });
			}
		},

		async handleGetMyPosts(_req, res) {
			const userId = res.locals.userId;
			if (userId === undefined) {
				res.status(401).json({ error: "Unauthorized" });
				return;
			}
			res.json(await postService.getByAuthorId(userId));
		},
	};
}
