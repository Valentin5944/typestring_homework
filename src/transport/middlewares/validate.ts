import type { RequestHandler } from "express";
import type { ZodType } from "zod";

interface RequestSchemas {
	body?: ZodType;
	params?: ZodType;
	query?: ZodType;
}

export function validate(schemas: RequestSchemas): RequestHandler {
	return (req, res, next) => {
		const params = schemas.params?.safeParse(req.params);
		if (params && !params.success) {
			res.status(400).json({
				message: "Invalid route parameters",
				errors: params.error.issues,
			});
			return;
		}

		const query = schemas.query?.safeParse(req.query);
		if (query && !query.success) {
			res.status(400).json({
				message: "Invalid query parameters",
				errors: query.error.issues,
			});
			return;
		}

		const body = schemas.body?.safeParse(req.body);
		if (body && !body.success) {
			res.status(422).json({
				message: "Invalid request body",
				errors: body.error.issues,
			});
			return;
		}
		if (body) {
			req.body = body.data;
		}

		next();
	};
}
