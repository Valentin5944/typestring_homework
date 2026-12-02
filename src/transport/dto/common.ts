export interface ErrorResponse {
	error: string;
}

export type IdParams = { id: string };

export type NoParams = Record<string, never>;
