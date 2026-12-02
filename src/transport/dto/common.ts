import z from "zod";

export const positiveIntString = z
	.string()
	.regex(/^[1-9]\d*$/, "Must be a positive integer");

export const idParamsSchema = z.object({
	id: positiveIntString,
});

export type IdParams = z.infer<typeof idParamsSchema>;

export type NoParams = Record<string, never>;

export interface ErrorResponse {
	error: string;
}
