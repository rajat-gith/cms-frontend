"use client";

import { useUserProfile } from "@/hooks/useUserProfile";
import { watchSession } from "@/lib/session";
import { useEffect } from "react";

export function UserProvider({ children }: { children: React.ReactNode }) {
	const { fetchProfile, userProfile } = useUserProfile();

	useEffect(() => {
		if (!userProfile) {
			fetchProfile();
		}
	}, [userProfile, fetchProfile]);

	useEffect(() => watchSession(), []);

	return <>{children}</>;
}
