import z from "zod";
import { positiveIntString } from "./common.js";

export const registerSchema = z.object({
	email: z
		.string()
		.trim()
		.toLowerCase()
		.pipe(z.email("Invalid email").max(255)),
	password: z.string().min(6, "Password must be at least 6 characters long"),
});
export type RegisterRequest = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
	email: z.string().trim().toLowerCase().min(1, "Email is required"),
	password: z.string().min(1, "Password is required"),
});
export type LoginRequest = z.infer<typeof loginSchema>;

export const createPostSchema = z.object({
	title: z.string().min(1, "Title is required"),
	content: z.string().min(1, "Content is required"),
	category: z.string().min(1, "Category is required"),
	authorId: z.number().int("authorId must be an integer"),
});
export type CreatePostRequest = z.infer<typeof createPostSchema>;

export const filterPostQuerySchema = z.object({
	category: z.string().min(1).optional(),
	take: positiveIntString.optional(),
});
export type FilterPostQuery = z.infer<typeof filterPostQuerySchema>;

export const createCategorySchema = z.object({
	name: z.string().trim().min(1, "Name is required"),
});
export type CreateCategoryRequest = z.infer<typeof createCategorySchema>;
