import type { PostRepository } from "../domain/post/repositories.js";
import type { PostService } from "./service.types.js";
import type { UserRepository } from "../domain/user/repositories.js";

export function createPostService(
	posts: PostRepository,
	users: UserRepository,
): PostService {
	return {
		getAll: (category, take) => posts.getAll(category, take),
		getById: (id) => posts.getById(id),
		getByAuthorId: (authorId) => posts.getByAuthorId(authorId),

		async createPost(data) {
			const author = await users.findById(data.authorId);
			if (!author) {
				throw new Error("AUTHOR_NOT_FOUND");
			}
			const category = await posts.findCategoryByName(data.category);
			if (!category) {
				throw new Error("CATEGORY_NOT_FOUND");
			}
			return posts.addPost({
				title: data.title,
				content: data.content,
				authorId: author.id,
				categoryId: category.id,
			});
		},
	};
}
