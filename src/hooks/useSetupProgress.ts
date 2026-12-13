"use client";

import { useCallback, useEffect, useState } from "react";
import Cookies from "js-cookie";
import axios from "@/lib/axios";
import { regularModuleToEndpoint } from "@/hooks/useUserModules";
import {
	useUserModuleStore,
	useUserStore,
	type UserModules,
} from "@/store/user.store";

type LoadStatus = "loading" | "ready" | "error";

const MODULE_KEYS = Object.keys(
	regularModuleToEndpoint
) as (keyof UserModules)[];

/** Loads what the Getting Started page needs to tell which steps are done. */
export function useSetupProgress() {
	const { modules, setModule } = useUserModuleStore();
	const { userProfile, setApiCredentials } = useUserStore();
	const [status, setStatus] = useState<LoadStatus>("loading");

	const load = useCallback(async () => {
		const headers = { Authorization: `Bearer ${Cookies.get("token")}` };
		setStatus("loading");
		try {
			await Promise.all([
				...MODULE_KEYS.map(async (key) => {
					const res = await axios.get(
						`/${regularModuleToEndpoint[key]}`,
						{ headers }
					);
					const items = res.data?.data ?? res.data;
					setModule(key, Array.isArray(items) ? items : []);
				}),
				axios
					.get("/api-credentials", { headers })
					.then((res) => setApiCredentials(res.data.credentials)),
			]);
			setStatus("ready");
		} catch {
			setStatus("error");
		}
	}, [setModule, setApiCredentials]);

	useEffect(() => {
		load();
	}, [load]);

	const apiKeys = userProfile?.apiCredentials ?? [];
	const getCount = (key: keyof UserModules) => modules[key].length;

	return {
		status,
		retry: load,
		getCount,
		hasProfile: Boolean(userProfile?.first_name && userProfile?.about),
		hasContent: MODULE_KEYS.some((key) => getCount(key) > 0),
		hasApiKey: apiKeys.length > 0,
		hasUsedApiKey: apiKeys.some((key) => key.lastUsedAt),
	};
}
