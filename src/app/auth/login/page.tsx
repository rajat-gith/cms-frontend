import LoginForm from "@/components/forms/LoginForm";

export default async function LoginPage({
	searchParams,
}: {
	searchParams: Promise<{ expired?: string }>;
}) {
	const { expired } = await searchParams;

	return (
		<div className="flex items-center justify-center min-h-full bg-muted dark:bg-background p-4">
			<LoginForm sessionExpired={Boolean(expired)} />
		</div>
	);
}
