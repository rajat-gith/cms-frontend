"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";
import { useUserStore } from "@/store/user.store";

/**
 * Whether there is a login token. Null on the server and the first render,
 * where cookies can't be read yet.
 */
export function useIsSignedIn(): boolean | null {
	const pathname = usePathname();
	const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);

	useEffect(() => {
		const check = () => setIsSignedIn(Boolean(Cookies.get("token")));
		check();
		// Signing in, signing out and an expired session all update the store
		return useUserStore.subscribe(check);
	}, [pathname]);

	return isSignedIn;
}
