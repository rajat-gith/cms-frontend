// lib/axios.ts
import axios, { isAxiosError } from "axios";
import Cookies from "js-cookie";
import { authStore } from "@/store/auth.store";
import { expireSession } from "@/lib/session";

const instance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
});

instance.interceptors.request.use((config) => {
    const token = authStore.getState().token;
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// What the API answers when the login token is missing, invalid or expired.
// Other 401s and 403s are about API keys or permissions, not the session.
const SESSION_ERRORS = [
    "Authentication token required.",
    "Invalid or expired token.",
];

instance.interceptors.response.use(undefined, (error) => {
    if (
        typeof window !== "undefined" &&
        isAxiosError(error) &&
        SESSION_ERRORS.includes(error.response?.data?.message)
    ) {
        const token = Cookies.get("token");
        const sentHeader = error.config?.headers?.Authorization;
        // Ignore a late answer to a token that a new login has since replaced.
        if (!token || sentHeader === `Bearer ${token}`) {
            // When leaving for the login page, never settle, so the caller
            // doesn't flash an error message on the way out.
            if (expireSession()) return new Promise(() => {});
        }
    }
    return Promise.reject(error);
});

export default instance;
