"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema } from "@/utils/validations";
import { z } from "zod";
import { Loader2 } from "lucide-react";

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginForm({
	sessionExpired = false,
}: {
	sessionExpired?: boolean;
}) {
	const router = useRouter();
	const { login, googleLogin } = useAuth();
	const [email, setEmail] = useState<string>("");
	const [password, setPassword] = useState<string>("");
	const [loading, setLoading] = useState<boolean>(false);
	const [errors, setErrors] = useState<
		Partial<Record<keyof LoginFormData, string>>
	>({});

	const handleLogin = async () => {
		const result = loginSchema.safeParse({ email, password });

		if (!result.success) {
			const fieldErrors: Partial<Record<keyof LoginFormData, string>> = {};
			result.error.errors.forEach((err) => {
				const field = err.path[0] as keyof LoginFormData;
				fieldErrors[field] = err.message;
			});
			setErrors(fieldErrors);
			toast.error("Please fix the errors and try again.");
			return;
		}

		setErrors({});
		setLoading(true);
		try {
			await login({ email, password });
			toast.success("Logged in successfully!");
			router.push("/dashboard");
		} catch (err) {
			toast.error("Login failed. Please check your credentials.");
		} finally {
			setLoading(false);
		}
	};

	const handleGoogleLogin = async () => {
		if (loading) return;
		setLoading(true);
		try {
			await googleLogin();
		} catch (err) {
			toast.error("Google login failed. Please try again.");
			setLoading(false);
		}
	};

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-muted dark:bg-background">
			{/* Added mx-4 so on mobile there’s padding on both sides */}
			<div className="relative w-full max-w-sm mx-4 bg-card p-6 rounded-xl shadow-md space-y-6">
				{loading && (
					<div className="absolute inset-0 bg-card/60 backdrop-blur-sm flex items-center justify-center rounded-xl z-10">
						<Loader2 className="w-6 h-6 animate-spin text-indigo-600 dark:text-indigo-400" />
					</div>
				)}

				<h2 className="text-2xl font-bold text-center text-foreground">
					Login
				</h2>

				{sessionExpired && (
					<p className="text-sm text-center text-muted-foreground">
						Your session has expired. Please log in again.
					</p>
				)}

				<div className="space-y-4">
					{/* Email Field */}
					<div>
						<Label htmlFor="email" className="text-sm text-muted-foreground">
							Email
						</Label>
						<Input
							id="email"
							type="email"
							placeholder="you@example.com"
							value={email}
							disabled={loading}
							onChange={(e) => setEmail(e.target.value)}
							className="mt-1 w-full px-3 py-2 border rounded-md focus:ring focus:ring-indigo-300"
						/>
						{errors.email && (
							<p className="text-sm text-red-600 dark:text-red-400 mt-1">
								{errors.email}
							</p>
						)}
					</div>

					{/* Password Field */}
					<div>
						<Label
							htmlFor="password"
							className="text-sm text-muted-foreground"
						>
							Password
						</Label>
						<Input
							id="password"
							type="password"
							placeholder="********"
							value={password}
							disabled={loading}
							onChange={(e) => setPassword(e.target.value)}
							className={`mt-1 w-full px-3 py-2 border rounded-md focus:ring ${password.length === 0
								? "border-border"
								: errors.password
									? "border-red-500 focus:ring-red-300"
									: "border-green-500 focus:ring-green-300"
								}`}
						/>
						{errors.password && (
							<p className="text-sm text-red-600 dark:text-red-400 mt-1">
								{errors.password}
							</p>
						)}
					</div>

					{/* Sign In Button */}
					<Button
						className="w-full bg-indigo-600 text-white py-2 cursor-pointer rounded-md hover:bg-indigo-700 disabled:opacity-50"
						onClick={handleLogin}
						disabled={loading}
					>
						{loading ? "Signing in..." : "Sign In"}
					</Button>

					{/* Divider */}
					<div className="relative my-4">
						<div className="absolute inset-0 flex items-center">
							<div className="w-full border-t" />
						</div>
						<div className="relative flex justify-center text-sm">
							<span className="bg-card px-2 text-muted-foreground">
								Or continue with
							</span>
						</div>
					</div>

					{/* Google Button */}
					<Button
						className="w-full flex items-center justify-center gap-2 border py-2 rounded-md hover:bg-accent hover:text-foreground disabled:opacity-50"
						onClick={handleGoogleLogin}
						disabled={loading}
						variant="outline"
					>
						<FcGoogle className="text-xl" />
						Sign in with Google
					</Button>

					{/* Sign Up Link */}
					<p className="text-center text-sm text-muted-foreground">
						Don't have an account?{" "}
						<Link
							href="/auth/signup"
							className="text-indigo-600 dark:text-indigo-400 hover:underline"
						>
							Sign Up
						</Link>
					</p>
				</div>
			</div>
		</div>
	);
}
