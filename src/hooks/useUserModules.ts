"use client";

import { useCallback, useState } from "react";
import { useUserModuleStore } from "@/store/user.store";
import Cookies from "js-cookie";
import axios from "@/lib/axios";
import { toast } from "sonner";
import type { UserModules } from "@/store/user.store";

// Separate regular modules from extra modules
export const regularModuleToEndpoint: Record<string, string> = {
	education: "education",
	projects: "project",
	experiences: "experience",
	blogs: "blog",
	certification: "certification",
	socialProfiles: "socialProfile",
	skills: "skill",
};

// Extra modules that use the new /extra/:type endpoint
const extraModules = [
	"language",
	"extracurricular",
	"volunteering",
	"interest",
	"award-honor",
] as const;

// Map extra module keys to their backend type names
const extraModuleToType: Record<string, string> = {
	language: "language",
	extracurricular: "extracurricular",
	volunteering: "volunteering",
	interest: "interest",
	"award-honor": "award-honor",
};

// Helper function to determine if a module is an extra module
const isExtraModule = (key: keyof UserModules): boolean => {
	return extraModules.includes(key as any);
};

// Helper function to get the correct endpoint for a module
const getModuleEndpoint = (key: keyof UserModules): string => {
	if (isExtraModule(key)) {
		const type = extraModuleToType[key];
		return `extra/${type}`;
	}
	return regularModuleToEndpoint[key] || key;
};

// Finds the saved item in a create/update response. Endpoints wrap it
// differently: { data }, { project } or the bare object.
const getSavedItem = (body: any) =>
	[body?.data, body?.project, body].find((item) => item?._id ?? item?.id);

// Create, update and delete don't show toasts. They rethrow, and the page that
// called them reports the result, so each action gets exactly one toast.
export function useUserModules() {
	const token = Cookies.get("token");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { setModule, addItem, updateItem, removeItem } = useUserModuleStore();

	const fetchModule = useCallback(
		async <T extends keyof UserModules>(key: T) => {
			if (!token) return;
			setLoading(true);
			setError(null);
			try {
				const endpoint = getModuleEndpoint(key);
				const res = await axios.get(`/${endpoint}`, {
					headers: { Authorization: `Bearer ${token}` },
				});

				// Attempt to extract data array safely
				let moduleData = res.data?.data ?? res.data?.[key] ?? res.data;

				if (!Array.isArray(moduleData)) {
					moduleData = []; // fallback to empty array
				}

				setModule(key, moduleData);
			} catch (err) {
				setError(`Failed to fetch ${key}`);
				toast.error(`Failed to load ${key}`);
			} finally {
				setLoading(false);
			}
		},
		[setModule, token]
	);

	const createModuleItem = useCallback(
		async <T extends keyof UserModules>(
			key: T,
			data: Partial<Omit<UserModules[T][number], "_id">>
		) => {
			if (!token) return;
			setLoading(true);
			setError(null);
			try {
				const endpoint = getModuleEndpoint(key);
				const res = await axios.post(`/${endpoint}`, data, {
					headers: { Authorization: `Bearer ${token}` },
				});

				const newItem = getSavedItem(res.data);
				if (!newItem) {
					throw new Error(`Invalid response: missing ID field`);
				}

				addItem(key, newItem);
				return newItem;
			} finally {
				setLoading(false);
			}
		},
		[addItem, token]
	);

	const updateModuleItem = useCallback(
		async <T extends keyof UserModules>(
			key: T,
			id: string,
			data: Partial<UserModules[T][number]>
		) => {
			if (!token) return;
			setLoading(true);
			setError(null);
			try {
				const endpoint = getModuleEndpoint(key);
				const res = await axios.put(`/${endpoint}/${id}`, data, {
					headers: { Authorization: `Bearer ${token}` },
				});

				// Use the item the API sent back. Fetching the whole list
				// again would make every save wait for a second request.
				const savedItem = getSavedItem(res.data);
				if (savedItem) {
					updateItem(key, id, savedItem);
				} else {
					await fetchModule(key);
				}
			} finally {
				setLoading(false);
			}
		},
		[fetchModule, updateItem, token]
	);

	const deleteModuleItem = useCallback(
		async <T extends keyof UserModules>(key: T, id: string) => {
			if (!token) return;
			setLoading(true);
			setError(null);
			try {
				const endpoint = getModuleEndpoint(key);
				await axios.delete(`/${endpoint}/${id}`, {
					headers: { Authorization: `Bearer ${token}` },
				});
				removeItem(key, id);
			} finally {
				setLoading(false);
			}
		},
		[removeItem, token]
	);

	// Helper method to fetch all extra modules at once
	const fetchAllExtraModules = useCallback(async () => {
		const promises = extraModules.map((module) => fetchModule(module));
		await Promise.allSettled(promises);
	}, [fetchModule]);

	// Helper method to check if a module type is supported
	const isModuleSupported = useCallback(
		(key: string): key is keyof UserModules => {
			return (
				key in regularModuleToEndpoint ||
				extraModules.includes(key as any)
			);
		},
		[]
	);

	return {
		fetchModule,
		createModuleItem,
		updateModuleItem,
		deleteModuleItem,
		fetchAllExtraModules,
		isModuleSupported,
		isExtraModule: (key: keyof UserModules) => isExtraModule(key),
		loading,
		error,
	};
}
