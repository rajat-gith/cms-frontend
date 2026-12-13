"use client";

import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDeleteDialogProps {
	open: boolean;
	onClose: () => void;
	/** Should report its own errors. The dialog closes once it settles. */
	onConfirm: () => Promise<void>;
	/** What is being deleted, e.g. "project" */
	itemType: string;
	/** Name of the item, so the user can see they picked the right one */
	itemName?: string;
}

export function ConfirmDeleteDialog({
	open,
	onClose,
	onConfirm,
	itemType,
	itemName,
}: ConfirmDeleteDialogProps) {
	const [deleting, setDeleting] = useState(false);

	const handleConfirm = async (e: React.MouseEvent) => {
		// Keep the dialog open until the request finishes
		e.preventDefault();
		setDeleting(true);
		try {
			await onConfirm();
		} finally {
			setDeleting(false);
			onClose();
		}
	};

	return (
		<AlertDialog
			open={open}
			onOpenChange={(isOpen) => !isOpen && !deleting && onClose()}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle className="capitalize">
						Delete {itemType}
					</AlertDialogTitle>
					<AlertDialogDescription className="break-words">
						Are you sure you want to delete{" "}
						{itemName ? (
							<strong>&quot;{itemName}&quot;</strong>
						) : (
							`this ${itemType}`
						)}
						? This action cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={deleting}
						className="cursor-pointer"
					>
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						onClick={handleConfirm}
						disabled={deleting}
						className="bg-red-600 hover:bg-red-700 cursor-pointer text-white"
					>
						{deleting ? "Deleting..." : "Delete"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
