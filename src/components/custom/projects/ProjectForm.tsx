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
				teamSize: project.teamSize || 1,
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
					endDate: project.duration.endDate
						? new Date(project.duration.endDate)
						: undefined,
					isOngoing: project.duration.isOngoing,
				},
			});
		}
	}, [project]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		await onSubmit(formData);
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
							<Label className="mb-2">
								Title *
							</Label>
							<Input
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
							<Label className="mb-2">
								Role
							</Label>
							<Input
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
						<Label className="mb-2">
							Description
						</Label>
						<Textarea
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
							<Label className="mb-2">
								Project Type
							</Label>
							<select
								value={formData.projectType}
								onChange={(e) =>
									setFormData({
										...formData,
										projectType: e.target.value as
											| "individual"
											| "group",
									})
								}
							>
								<option value="individual">Individual</option>
								<option value="group">Group</option>
							</select>
						</div>
						<div>
							<Label className="mb-2">
								Team Size
							</Label>
							<Input
								type="number"
								min="1"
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
						<Label className="mb-2">
							Technologies
						</Label>
						<div className="flex gap-2 mb-2">
							<Input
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
							<Button type="button" onClick={addTechnology} variant="outline" size="sm">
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
							<Label className="mb-2">
								Repository Link
							</Label>
							<Input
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
							<Label className="mb-2">
								Live Demo Link
							</Label>
							<Input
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
						<Label className="mb-2">
							Other Links
						</Label>
						<Input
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
						<Label className="mb-2">
							Duration
						</Label>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div>
								<Label className="text-xs text-muted-foreground mb-1">
									Start Date
								</Label>
								<Input
									type="date"
									required
									value={formData.duration.startDate
										.toISOString()
										.split("T")[0]}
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
								<Label className="text-xs text-muted-foreground mb-1">
									End Date
								</Label>
								<Input
									type="date"
									disabled={formData.duration.isOngoing}
									value={
										formData.duration.endDate
											?.toISOString()
											.split("T")[0] || ""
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
												},
											})
										}
										className="w-4 h-4"
									/>
									<span className="text-sm">Ongoing</span>
								</label>
							</div>
						</div>
					</div>

					{/* Achievements */}
					<div>
						<Label className="mb-2">
							Achievements
						</Label>
						<div className="flex gap-2 mb-2">
							<Input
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
							<Button type="button" onClick={addAchievement} variant="outline" size="sm">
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
								<Label>
									Team Members
								</Label>
								<Button type="button" onClick={addTeamMember} variant="outline" size="sm">
									Add Member
								</Button>
							</div>
							<div className="space-y-4">
								{formData.teamMembers.map((member, index) => (
									<div
										key={index}
										className="p-4 border border-gray-200 rounded-md"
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
												className="p-1 hover:bg-red-100 rounded text-red-600"
											>
												<Trash2 size={16} />
											</button>
										</div>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
											<Input
												type="text"
												placeholder="Name"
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
