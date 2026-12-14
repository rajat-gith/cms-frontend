"use client";

import Cookies from "js-cookie";
import { useCallback, useState } from "react";
import { useUserStore } from "@/store/user.store";
import { toast } from "sonner";
import axios from "@/lib/axios";
import { expireSession } from "@/lib/session";
import { UserProfile } from "@/types";

export function useUserProfile() {
    const { userProfile, setUserProfile } = useUserStore();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        try {
            const token = Cookies.get("token");
            if (!token) {
                expireSession();
                return;
            }

            const response = await axios.get("/user/profile", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const userResponse = response.data.data;
            if (userResponse) {
                setUserProfile(userResponse);
            } else {
                throw new Error("User not found");
            }
        } catch (err) {
            // The session ran out, so the user is simply signed out now
            if (!Cookies.get("token")) return;
            setError("Failed to load profile");
            toast.error("Failed to load profile");
        } finally {
            setLoading(false);
        }
    }, [setUserProfile]);

    const updateProfile = useCallback(
        async (updatedData: Partial<UserProfile>) => {
            setLoading(true);
            try {
                const token = Cookies.get("token");
                if (!token) throw new Error("No auth token found");

                const response = await axios.put<{ data: UserProfile }>(
                    "/user/profile",
                    updatedData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setUserProfile(response.data.data);
                toast.success("Profile updated successfully");
                setError(null);
            } catch (err: unknown) {
                let message = "Failed to load profile";
                if (err instanceof Error) {
                    message = err.message;
                }
                setError(message);
                toast.error(message);
            } finally {
                setLoading(false);
            }
        },
        [setUserProfile]
    );

    return { userProfile, loading, error, updateProfile, fetchProfile };
}
