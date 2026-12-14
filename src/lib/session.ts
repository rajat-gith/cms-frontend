import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import { useUserStore } from "@/store/user.store";

const CHECK_INTERVAL_MS = 1000;

/** True once the page is being left for the login page. */
let isLeaving = false;

// Same routes the middleware protects. Anything else, including the 404 page,
// can be seen without signing in.
const isProtectedPage = () =>
	/^\/(dashboard|profile)(\/|$)/.test(window.location.pathname);

// A full page load, so nothing of this user's data stays in memory.
const leaveTo = (url: string) => {
	if (isLeaving) return;
	isLeaving = true;
	window.location.replace(url);
};

/**
 * Saves the login token in a cookie that the browser drops when the token
 * expires, so "there is a cookie" means "the session is still valid".
 */
export function storeToken(token: string) {
	const { exp, iat } = jwtDecode(token);
	// Counted from now rather than using `exp` directly, so it's right even
	// when this device's clock is not.
	const expires =
		exp && iat ? new Date(Date.now() + (exp - iat) * 1000) : undefined;
	Cookies.set("token", token, { expires, sameSite: "Lax" });
}

/** The user chose to log out. */
export function logout() {
	Cookies.remove("token");
	leaveTo("/auth/login");
}

/**
 * The session ran out. Goes to the login page, or on a public page just shows
 * the user as signed out. Returns whether the page is being left.
 */
export function expireSession(): boolean {
	Cookies.remove("token");
	if (isProtectedPage()) {
		leaveTo("/auth/login?expired=1");
	} else if (!isLeaving) {
		useUserStore.getState().clearUserProfile();
	}
	return isLeaving;
}

/**
 * Ends the session as soon as the token cookie is gone, whether it expired or
 * the user logged out in another tab. Returns a function that stops watching.
 */
export function watchSession() {
	const check = () => {
		if (isLeaving || Cookies.get("token")) return;
		if (isProtectedPage() || useUserStore.getState().isAuthenticated) {
			expireSession();
		}
	};

	// The Back button can bring back a page exactly as it was when it was left.
	const handlePageShow = () => {
		if (isLeaving) window.location.reload();
		else check();
	};

	const interval = setInterval(check, CHECK_INTERVAL_MS);
	// Browsers slow timers down in background tabs, so also check on return.
	document.addEventListener("visibilitychange", check);
	window.addEventListener("pageshow", handlePageShow);

	return () => {
		clearInterval(interval);
		document.removeEventListener("visibilitychange", check);
		window.removeEventListener("pageshow", handlePageShow);
	};
}
