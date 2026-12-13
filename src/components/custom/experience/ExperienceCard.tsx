"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, MapPin, Calendar, Building } from "lucide-react";
import { format } from "date-fns";
import type { Experience } from "@/types";

interface ExperienceCardProps {
	experience: Experience;
	onEdit: (experience: Experience) => void;
	onDelete: (id: string) => void;
}

export function ExperienceCard({
	experience,
	onEdit,
	onDelete,
}: ExperienceCardProps) {
	const formatDate = (dateString: string) => {
		try {
			const date = new Date(dateString);
			if (isNaN(date.getTime())) {
				return dateString;
			}
			return format(date, "MMM yyyy");
		} catch {
			return dateString;
		}
	};

	const getPeriodString = () => {
		const start = formatDate(experience.period.startDate);
		if (experience.period.ongoing) {
			return `${start} - Present`;
		}
		if (experience.period.endDate) {
			return `${start} - ${formatDate(experience.period.endDate)}`;
		}
		return start;
	};

	return (
		<Card className="group hover:shadow-md transition-shadow duration-200">
			<CardHeader className="pb-3 relative">
				{/* Add padding-right so text doesn't overlap with icons */}
				<div className="flex items-start justify-between gap-4 pr-16">
					<div className="flex-1 min-w-0">
						<h3 className="font-semibold text-lg text-foreground break-words">
							{experience.title}
						</h3>

						<div className="flex items-start gap-2 text-muted-foreground mt-1">
							<Building className="h-4 w-4 flex-shrink-0 mt-0.5" />
							<span className="font-medium break-words">
								{experience.company}
							</span>
						</div>

						{experience.location && (
							<div className="flex items-start gap-2 text-muted-foreground mt-1">
								<MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
								<span className="text-sm break-words">
									{experience.location}
								</span>
							</div>
						)}
					</div>
				</div>

				{/* Absolute positioned icons */}
				<div className="absolute top-3 right-3 flex gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => onEdit(experience)}
						aria-label={`Edit ${experience.title}`}
						className="h-8 w-8 p-0"
					>
						<Edit className="h-4 w-4" />
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => onDelete(experience._id)}
						aria-label={`Delete ${experience.title}`}
						className="h-8 w-8 p-0 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</div>
			</CardHeader>

			<CardContent className="pt-0">
				<div className="space-y-3">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="secondary" className="text-xs">
							{experience.employmentType}
						</Badge>
						<div className="flex items-center gap-1 text-sm text-muted-foreground">
							<Calendar className="h-3 w-3 flex-shrink-0" />
							<span>{getPeriodString()}</span>
						</div>
					</div>

					{experience.description && (
						<p className="text-sm text-foreground/80 break-words line-clamp-3 whitespace-pre-line">
							{experience.description}
						</p>
					)}

					{experience.technologiesUsed &&
						experience.technologiesUsed.length > 0 && (
							<div className="flex flex-wrap gap-1">
								{experience.technologiesUsed.map(
									(tech, index) => (
										<Badge
											key={index}
											variant="outline"
											className="text-xs"
										>
											{tech}
										</Badge>
									)
								)}
							</div>
						)}
				</div>
			</CardContent>
		</Card>
	);
}
