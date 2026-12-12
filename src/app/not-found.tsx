import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
	return (
		<div className="min-h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
			<h1 className="text-3xl font-bold">Page not found</h1>
			<p className="text-muted-foreground">
				The page you&apos;re looking for doesn&apos;t exist or has moved.
			</p>
			<Button asChild>
				<Link href="/">Go to home page</Link>
			</Button>
		</div>
	);
}
