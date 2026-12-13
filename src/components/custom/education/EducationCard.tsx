"use client";

import { Education } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, BookOpen, Award, Calendar } from "lucide-react";
import { format } from "date-fns";

interface EducationCardProps {
	education: Education;
	onEdit: () => void;
	onDelete: () => void;
}

export function EducationCard({
	education,
	onEdit,
	onDelete,
}: EducationCardProps) {
	const formatDate = (dateString: string) => {
		if (!dateString) return "";
		const date = new Date(dateString);
		return format(date, "MMM yyyy");
	};

	return (
		<div className="border rounded-lg p-4 hover:shadow-md transition-shadow">
			<div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-4">
				<div className="flex items-start gap-3 min-w-0">
					<GraduationCap className="h-6 w-6 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0" />
					<div className="min-w-0">
						<h3 className="text-xl font-semibold break-words">
							{education.courseName}
						</h3>
						<p className="text-lg text-foreground/80">
							{education.degree}
						</p>
						<div className="flex items-center gap-2 text-muted-foreground mt-1">
							<BookOpen className="h-4 w-4 flex-shrink-0" />
							<span className="break-words">{education.institute}</span>
						</div>
					</div>
				</div>
				<div className="flex gap-2 self-end sm:self-auto flex-shrink-0">
					<Button
						className="cursor-pointer"
						variant="ghost"
						size="sm"
						onClick={onEdit}
					>
						Edit
					</Button>
					<Button
						variant="ghost"
						size="sm"
						onClick={onDelete}
						className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
					>
						Delete
					</Button>
				</div>
			</div>

			<div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
				<div className="flex items-center gap-1">
					<Calendar className="h-4 w-4" />
					<span>
						{formatDate(education.periodOfCourse.startDate)} -{" "}
						{education.periodOfCourse.isOngoing ? (
							<Badge variant="secondary">Ongoing</Badge>
						) : (
							formatDate(education.periodOfCourse.endDate || "")
						)}
					</span>
				</div>
				<div className="flex items-center gap-1">
					<Award className="h-4 w-4" />
					<Badge variant="outline">
						{education.grades.type.toUpperCase()}:{" "}
						{education.grades.value}
						{education.grades.type === "percentage" && "%"}
					</Badge>
				</div>
			</div>

			{education.skills && education.skills.length > 0 && (
				<div className="mb-3">
					<p className="text-sm font-medium text-foreground/80 mb-2">
						Skills:
					</p>
					<div className="flex flex-wrap gap-1">
						{education.skills.map((skill, index) => (
							<Badge
								key={index}
								variant="secondary"
								className="text-xs"
							>
								{skill}
							</Badge>
						))}
					</div>
				</div>
			)}

			{education.courseworks && education.courseworks.length > 0 && (
				<div>
					<p className="text-sm font-medium text-foreground/80 mb-2">
						Courseworks:
					</p>
					<div className="flex flex-wrap gap-1">
						{education.courseworks.map((coursework, index) => (
							<Badge
								key={index}
								variant="outline"
								className="text-xs"
							>
								{coursework}
							</Badge>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
