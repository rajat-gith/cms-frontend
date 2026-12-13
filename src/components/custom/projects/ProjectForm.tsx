"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Project, ProjectFormData, TeamMember } from "@/types/index";
import { DATE_ORDER_MESSAGE, isEndBeforeStart } from "@/utils/validations";

// "YYYY-MM-DD" for a date input, "" when there is no (valid) date
const toDateInputValue = (date?: Date | null): string =>
	date && !Number.isNaN(date.getTime())
		? date.toISOString().split("T")[0]
		: "";

interface ProjectFormProps {
	project?: Project;
	onSubmit: (data: ProjectFormData) => Promise<void>;
	onCancel: () => void;
	isLoading?: boolean;
}

const ProjectForm: React.FC<ProjectFormProps> = ({
	project,
	onSubmit,
	onCancel,
	isLoading = false,
}) => {
	const [formData, setFormData] = useState<ProjectFormData>({
		title: "",
		description: "",
		technologies: [],
		role: "",
		teamSize: 1,
		projectType: "individual",
		teamMembers: [],
		otherLinks: "",
		repositoryLink: "",
		liveDemoLink: "",
		// ✅ achievements as array
		achievements: [],
		duration: {
			startDate: new Date(),
			endDate: undefined,
			isOngoing: false,
		},
	});

	const [newTechnology, setNewTechnology] = useState("");
	const [newAchievement, setNewAchievement] = useState("");

	useEffect(() => {
		if (project) {
			setFormData({
				title: project.title,
				description: project.description || "",
				technologies: project.technologies,
				role: project.role || "",
				teamSize:
					project.projectType === "individual"
						? 1
						: project.teamSize || 1,
				projectType: project.projectType,
				teamMembers: project.teamMembers,
				otherLinks: project.otherLinks || "",
				repositoryLink: project.repositoryLink || "",
				liveDemoLink: project.liveDemoLink || "",
				// ✅ Normalize achievements to array (handles "[]" string or [] array)
				achievements: Array.isArray(project.achievements)
					? project.achievements
					: project.achievements
						? (() => {
							try {
								const parsed = JSON.parse(
									project.achievements as unknown as string
								);
								return Array.isArray(parsed) ? parsed : [];
							} catch {
								return [];
							}
						})()
						: [],
				duration: {
					startDate: new Date(project.duration.startDate),
					endDate:
						project.duration.endDate && !project.duration.isOngoing
							? new Date(project.duration.endDate)
							: undefined,
					isOngoing: project.duration.isOngoing,
				},
			});
		}
	}, [project]);

	const startDateValue = toDateInputValue(formData.duration.startDate);
	const endDateValue = toDateInputValue(formData.duration.endDate);
	const hasDateError = isEndBeforeStart(startDateValue, endDateValue);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (hasDateError) return;
		await onSubmit({
			...formData,
			duration: {
				...formData.duration,
				endDate: formData.duration.endDate ?? null,
			},
		});
	};

	const addTechnology = () => {
		if (
			newTechnology.trim() &&
			!formData.technologies.includes(newTechnology.trim())
		) {
			setFormData({
				...formData,
				technologies: [...formData.technologies, newTechnology.trim()],
			});
			setNewTechnology("");
		}
	};

	const removeTechnology = (tech: string) => {
		setFormData({
			...formData,
			technologies: formData.technologies.filter((t) => t !== tech),
		});
	};

	const addAchievement = () => {
		if (newAchievement.trim()) {
			setFormData({
				...formData,
				achievements: [
					...(formData.achievements || []),
					newAchievement.trim(),
				],
			});
			setNewAchievement("");
		}
	};

	const removeAchievement = (index: number) => {
		setFormData({
			...formData,
			achievements: (formData.achievements || []).filter(
				(_, i) => i !== index
			),
		});
	};

	const addTeamMember = () => {
		const newMember: TeamMember = {
			name: "",
			linkedinURL: "",
			twitterURL: "",
			otherLinks: [],
			id: "",
		};
		setFormData({
			...formData,
			teamMembers: [...formData.teamMembers, newMember],
		});
	};

	const updateTeamMember = (
		index: number,
		field: keyof TeamMember,
		value: string
	) => {
		const updatedMembers = [...formData.teamMembers];
		updatedMembers[index] = { ...updatedMembers[index], [field]: value };
		setFormData({ ...formData, teamMembers: updatedMembers });
	};

	const removeTeamMember = (index: number) => {
		setFormData({
			...formData,
			teamMembers: formData.teamMembers.filter((_, i) => i !== index),
		});
	};

	return (
		<Dialog open onOpenChange={(open) => !open && onCancel()}>
			<DialogContent className="sm:max-w-2xl max-h-[90dvh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>
						{project ? "Edit Project" : "Add New Project"}
					</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					{/* Basic Information */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<Label htmlFor="project-title" className="mb-2">
								Title *
							</Label>
							<Input
								id="project-title"
								type="text"
								required
								value={formData.title}
								onChange={(e) =>
									setFormData({
										...formData,
										title: e.target.value,
									})
								}
							/>
						</div>
						<div>
							<Label htmlFor="project-role" className="mb-2">
								Role
							</Label>
							<Input
								id="project-role"
								type="text"
								value={formData.role}
								onChange={(e) =>
									setFormData({
										...formData,
										role: e.target.value,
									})
								}
							/>
						</div>
					</div>

					<div>
						<Label htmlFor="project-description" className="mb-2">
							Description
						</Label>
						<Textarea
							id="project-description"
							rows={4}
							value={formData.description}
							onChange={(e) =>
								setFormData({
									...formData,
									description: e.target.value,
								})
							}
						/>
					</div>

					{/* Project Type and Team Size */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<Label htmlFor="project-type" className="mb-2">
								Project Type
							</Label>
							<select
								id="project-type"
								value={formData.projectType}
								onChange={(e) => {
									const projectType = e.target.value as
										| "individual"
										| "group";
									setFormData({
										...formData,
										projectType,
										teamSize:
											projectType === "individual"
												? 1
												: formData.teamSize,
									});
								}}
								className="border-input h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
							>
								<option value="individual">Individual</option>
								<option value="group">Group</option>
							</select>
						</div>
						<div>
							<Label htmlFor="project-team-size" className="mb-2">
								Team Size
							</Label>
							<Input
								id="project-team-size"
								type="number"
								min="1"
								disabled={formData.projectType === "individual"}
								value={formData.teamSize || ""}
								onChange={(e) => {
									const value = e.target.value;
									setFormData({
										...formData,
										teamSize:
											value === ""
												? undefined
												: parseInt(value),
									});
								}}
							/>
						</div>
					</div>

					{/* Technologies */}
					<div>
						<Label htmlFor="project-technology" className="mb-2">
							Technologies
						</Label>
						<div className="flex gap-2 mb-2">
							<Input
								id="project-technology"
								type="text"
								value={newTechnology}
								onChange={(e) =>
									setNewTechnology(e.target.value)
								}
								placeholder="Add technology" className="flex-1"
								onKeyPress={(e) =>
									e.key === "Enter" &&
									(e.preventDefault(), addTechnology())
								}
							/>
							<Button type="button" onClick={addTechnology} variant="outline" size="sm" aria-label="Add technology">
								<Plus className="h-4 w-4" />
							</Button>
						</div>
						<div className="flex flex-wrap gap-2">
							{formData.technologies.map((tech) => (
								<span
									key={tech}
									className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
								>
									{tech}
									<button
										type="button"
										onClick={() => removeTechnology(tech)}
										aria-label={`Remove ${tech}`}
										className="hover:bg-accent rounded-full p-0.5"
									>
										<X size={12} />
									</button>
								</span>
							))}
						</div>
					</div>

					{/* Links */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<Label htmlFor="project-repository" className="mb-2">
								Repository Link
							</Label>
							<Input
								id="project-repository"
								type="url"
								value={formData.repositoryLink}
								onChange={(e) =>
									setFormData({
										...formData,
										repositoryLink: e.target.value,
									})
								}
							/>
						</div>
						<div>
							<Label htmlFor="project-demo" className="mb-2">
								Live Demo Link
							</Label>
							<Input
								id="project-demo"
								type="url"
								value={formData.liveDemoLink}
								onChange={(e) =>
									setFormData({
										...formData,
										liveDemoLink: e.target.value,
									})
								}
							/>
						</div>
					</div>

					<div>
						<Label htmlFor="project-other-links" className="mb-2">
							Other Links
						</Label>
						<Input
							id="project-other-links"
							type="text"
							value={formData.otherLinks}
							onChange={(e) =>
								setFormData({
									...formData,
									otherLinks: e.target.value,
								})
							}
						/>
					</div>

					{/* Duration */}
					<div>
						<p className="mb-2 text-sm font-medium leading-none">
							Duration
						</p>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div>
								<Label htmlFor="project-start-date" className="text-xs text-muted-foreground mb-1">
									Start Date
								</Label>
								<Input
									id="project-start-date"
									type="date"
									required
									value={startDateValue}
									onChange={(e) =>
										setFormData({
											...formData,
											duration: {
												...formData.duration,
												startDate: new Date(
													e.target.value
												),
											},
										})
									}
								/>
							</div>
							<div>
								<Label htmlFor="project-end-date" className="text-xs text-muted-foreground mb-1">
									End Date
								</Label>
								<Input
									id="project-end-date"
									type="date"
									disabled={formData.duration.isOngoing}
									value={endDateValue}
									aria-invalid={hasDateError}
									aria-describedby={
										hasDateError
											? "project-date-error"
											: undefined
									}
									onChange={(e) =>
										setFormData({
											...formData,
											duration: {
												...formData.duration,
												endDate: e.target.value
													? new Date(e.target.value)
													: undefined,
											},
										})
									}
								/>
							</div>
							<div className="flex items-center">
								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										checked={formData.duration.isOngoing}
										onChange={(e) =>
											setFormData({
												...formData,
												duration: {
													...formData.duration,
													isOngoing: e.target.checked,
													endDate: e.target.checked
														? undefined
														: formData.duration
																.endDate,
												},
											})
										}
										className="w-4 h-4"
									/>
									<span className="text-sm">Ongoing</span>
								</label>
							</div>
						</div>
						{hasDateError && (
							<p
								id="project-date-error"
								role="alert"
								className="mt-2 text-sm text-red-600 dark:text-red-400"
							>
								{DATE_ORDER_MESSAGE}
							</p>
						)}
					</div>

					{/* Achievements */}
					<div>
						<Label htmlFor="project-achievement" className="mb-2">
							Achievements
						</Label>
						<div className="flex gap-2 mb-2">
							<Input
								id="project-achievement"
								type="text"
								value={newAchievement}
								onChange={(e) =>
									setNewAchievement(e.target.value)
								}
								placeholder="Add achievement" className="flex-1"
								onKeyPress={(e) =>
									e.key === "Enter" &&
									(e.preventDefault(), addAchievement())
								}
							/>
							<Button type="button" onClick={addAchievement} variant="outline" size="sm" aria-label="Add achievement">
								<Plus className="h-4 w-4" />
							</Button>
						</div>
						<div className="space-y-2">
							{(formData.achievements || []).map(
								(achievement, index) => (
									<div
										key={index}
										className="flex items-center gap-2 p-2 bg-muted rounded-md"
									>
										<span className="flex-1 text-sm">
											{achievement}
										</span>
										<button
											type="button"
											onClick={() =>
												removeAchievement(index)
											}
											aria-label={`Remove achievement ${index + 1}`}
											className="p-1 hover:bg-accent rounded"
										>
											<Trash2 size={16} />
										</button>
									</div>
								)
							)}
						</div>
					</div>

					{/* Team Members */}
					{formData.projectType === "group" && (
						<div>
							<div className="flex justify-between items-center mb-4">
								<p className="text-sm font-medium leading-none">
									Team Members
								</p>
								<Button type="button" onClick={addTeamMember} variant="outline" size="sm">
									Add Member
								</Button>
							</div>
							<div className="space-y-4">
								{formData.teamMembers.map((member, index) => (
									<div
										key={index}
										className="p-4 border border-border rounded-md"
									>
										<div className="flex justify-between items-start mb-3">
											<h4 className="font-medium">
												Team Member {index + 1}
											</h4>
											<button
												type="button"
												onClick={() =>
													removeTeamMember(index)
												}
												aria-label={`Remove team member ${index + 1}`}
												className="p-1 hover:bg-red-100 dark:hover:bg-red-950 rounded text-red-600 dark:text-red-400"
											>
												<Trash2 size={16} />
											</button>
										</div>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
											<Input
												type="text"
												placeholder="Name"
												aria-label={`Team member ${index + 1} name`}
												value={member.name}
												onChange={(e) =>
													updateTeamMember(
														index,
														"name",
														e.target.value
													)
												}
											/>
											<Input
												type="url"
												placeholder="LinkedIn URL"
												aria-label={`Team member ${index + 1} LinkedIn URL`}
												value={member.linkedinURL || ""}
												onChange={(e) =>
													updateTeamMember(
														index,
														"linkedinURL",
														e.target.value
													)
												}
											/>
											<Input
												type="url"
												placeholder="Twitter URL"
												aria-label={`Team member ${index + 1} Twitter URL`}
												value={member.twitterURL || ""}
												onChange={(e) =>
													updateTeamMember(
														index,
														"twitterURL",
														e.target.value
													)
												}
											/>
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Form Actions */}
					<div className="flex flex-col sm:flex-row gap-2 pt-4">
						<Button
							type="submit"
							disabled={isLoading}
							className="cursor-pointer w-full sm:w-auto"
						>
							{isLoading
								? "Saving..."
								: project
									? "Update Project"
									: "Add Project"}
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={onCancel}
							disabled={isLoading}
							className="cursor-pointer w-full sm:w-auto"
						>
							Cancel
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default ProjectForm;
