import { isAxiosError } from "axios";

/**
 * The API's own explanation when it rejected the request (4xx), such as
 * "End date cannot be before start date". Otherwise the fallback.
 */
export const getApiErrorMessage = (err: unknown, fallback: string): string => {
	if (isAxiosError(err) && err.response && err.response.status < 500) {
		const { message, error } = err.response.data ?? {};
		const detail = message || error;
		if (typeof detail === "string") return detail;
	}
	return fallback;
};
