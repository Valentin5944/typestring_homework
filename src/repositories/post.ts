import type { PostRepository } from "../domain/post/repositories.js";
import type { Database } from "../prisma/db.js";

export function createPostRepository(db: Database): PostRepository {
	const withRelations = () =>
		db.orm.public.Post.include("author", (author) =>
			author.select("id", "email"),
		).include("category", (category) => category.select("id", "name"));

	const findCategory = (name: string) =>
		db.orm.public.Category.where({ name }).first();

	return {
		async getAll(category, take) {
			let query = withRelations();

			if (category) {
				const found = await findCategory(category);
				if (!found) {
					return [];
				}
				query = query.where({ categoryId: found.id });
			}

			if (take && Number(take) > 0) {
				query = query.limit(Number(take));
			}
			return await query.all();
		},

		async getById(id) {
			return await withRelations()
				.where({ id: Number(id) })
				.first();
		},

		async addPost(data) {
			const created = await db.orm.public.Post.create({
				title: data.title,
				content: data.content,
				authorId: data.authorId,
				categoryId: data.categoryId,
			});
			return await withRelations()
				.where({ id: created.id })
				.all()
				.firstOrThrow();
		},

		async findCategoryByName(name) {
			return await findCategory(name);
		},

		async getByAuthorId(authorId) {
			return await withRelations().where({ authorId }).all();
		},
	};
}
