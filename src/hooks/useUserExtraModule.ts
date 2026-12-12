// hooks/useUserExtraModules.ts
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

import { useUserModuleStore } from "@/store/user.store";
import { ExtraModuleType } from "@/types/extra-module.type";
import { extraModulesConfig } from "@/lib/extra-modules-config";
import axios from "@/lib/axios";

type LoadStatus = "loading" | "ready" | "error";

const EXTRA_TYPES = Object.keys(extraModulesConfig) as ExtraModuleType[];

/** Loads every extra module and reports how far each one has got. */
export const useUserExtraModules = () => {
	const setModule = useUserModuleStore((s) => s.setModule);
	const [status, setStatus] = useState<
		Partial<Record<ExtraModuleType, LoadStatus>>
	>({});

	useEffect(() => {
		const token = Cookies.get("token");
		if (!token) return;

		let isMounted = true;
		const fetchOne = async (type: ExtraModuleType) => {
			let result: LoadStatus = "ready";
			try {
				const res = await axios.get(`/extra/${type}`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				setModule(type, res.data.data);
			} catch {
				result = "error";
			}
			if (isMounted) setStatus((prev) => ({ ...prev, [type]: result }));
		};

		EXTRA_TYPES.forEach(fetchOne);
		return () => {
			isMounted = false;
		};
	}, [setModule]);

	const getStatus = (type: ExtraModuleType): LoadStatus =>
		status[type] ?? "loading";

	return { getStatus };
};
