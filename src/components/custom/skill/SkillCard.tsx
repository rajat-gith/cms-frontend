// components/skills/SkillCard.tsx
"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit, Trash2, Tag } from "lucide-react";
import { toast } from "sonner";
import { useUserModules } from "@/hooks/useUserModules";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Skill } from "@/types/index";

interface SkillCardProps {
	skill: Skill;
	onEdit: (skill: Skill) => void;
}

export function SkillCard({ skill, onEdit }: SkillCardProps) {
	const { deleteModuleItem, loading } = useUserModules();
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);

	const handleDelete = async () => {
		try {
			await deleteModuleItem("skills", skill._id);
			toast.success("Skill deleted successfully");
			setShowDeleteDialog(false);
		} catch (error) {
			toast.error(getApiErrorMessage(error, "Failed to delete skill"));
		}
	};

	const getLevelBadgeColor = (level: string) => {
		switch (level) {
			case "Beginner":
				return "bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900";
			case "Intermediate":
				return "bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-900";
			case "Advanced":
				return "bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900";
			case "Expert":
				return "bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900";
			default:
				return "bg-muted text-foreground hover:bg-accent";
		}
	};

	const getLevelProgress = (level: string) => {
		switch (level) {
			case "Beginner":
				return 25;
			case "Intermediate":
				return 50;
			case "Advanced":
				return 75;
			case "Expert":
				return 100;
			default:
				return 0;
		}
	};

	return (
		<>
			<Card className="group hover:shadow-md transition-shadow duration-200 border-l-4 border-l-blue-500">
				<CardHeader className="pb-3 relative">
					{/* Add padding-right so text doesn't overlap with menu */}
					<div className="flex items-start justify-between pr-12">
						<div className="flex-1 min-w-0">
							<h3 className="font-semibold text-lg text-foreground mb-2 break-words">
								{skill.name}
							</h3>

							<div className="flex flex-wrap items-center gap-2 mb-3">
								<Badge
									className={`${getLevelBadgeColor(skill.level)} border-none`}
								>
									{skill.level}
								</Badge>

								{skill.category && (
									<Badge
										variant="outline"
										className="text-muted-foreground border-border break-words"
									>
										<Tag className="w-3 h-3 mr-1" />
										{skill.category}
									</Badge>
								)}
							</div>

							{/* Progress Bar */}
							<div className="w-full bg-foreground/10 rounded-full h-2">
								<div
									className={`h-2 rounded-full transition-all duration-300 ${skill.level === "Beginner"
											? "bg-red-500"
											: skill.level === "Intermediate"
												? "bg-yellow-500"
												: skill.level === "Advanced"
													? "bg-blue-500"
													: "bg-green-500"
										}`}
									style={{
										width: `${getLevelProgress(skill.level)}%`,
									}}
								/>
							</div>
						</div>
					</div>

					{/* Absolute positioned dropdown menu */}
					<div className="absolute top-3 right-3">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									variant="ghost"
									aria-label={`Actions for ${skill.name}`}
									className="h-8 w-8 p-0 cursor-pointer"
								>
									<MoreHorizontal className="h-4 w-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								<DropdownMenuItem
									onClick={() => onEdit(skill)}
									className="cursor-pointer"
								>
									<Edit className="mr-2 h-4 w-4" />
									Edit
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => setShowDeleteDialog(true)}
									className="cursor-pointer text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
								>
									<Trash2 className="mr-2 h-4 w-4" />
									Delete
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</CardHeader>

				<CardContent className="pt-0">
					<div className="text-sm text-muted-foreground">
						Added{" "}
						{new Date(skill.createdAt).toLocaleDateString("en-US", {
							year: "numeric",
							month: "short",
							day: "numeric",
						})}
					</div>
				</CardContent>
			</Card>

			<AlertDialog
				open={showDeleteDialog}
				onOpenChange={setShowDeleteDialog}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Skill</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to delete "{skill.name}"? This
							action cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel className="cursor-pointer">
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDelete}
							disabled={loading}
							className="bg-red-600 hover:bg-red-700 cursor-pointer text-white"
						>
							{loading ? "Deleting..." : "Delete"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
