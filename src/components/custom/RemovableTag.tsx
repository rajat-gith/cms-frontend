import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RemovableTagProps {
	label: string;
	onRemove: () => void;
	variant?: "secondary" | "outline";
}

export function RemovableTag({
	label,
	onRemove,
	variant = "secondary",
}: RemovableTagProps) {
	return (
		<Badge variant={variant}>
			{label}
			<button
				type="button"
				onClick={onRemove}
				aria-label={`Remove ${label}`}
				className="ml-1 cursor-pointer hover:text-red-600 dark:hover:text-red-400"
			>
				<X className="h-3 w-3" />
			</button>
		</Badge>
	);
}
