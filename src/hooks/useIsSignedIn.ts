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
	const isAuthenticated = useUserStore((s) => s.isAuthenticated);
	const [isSignedIn, setIsSignedIn] = useState<boolean | null>(null);

	useEffect(() => {
		setIsSignedIn(Boolean(Cookies.get("token")));
	}, [pathname, isAuthenticated]);

	return isSignedIn;
}
