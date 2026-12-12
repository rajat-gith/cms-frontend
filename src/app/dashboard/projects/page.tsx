"use client";

import React, { useState, useEffect } from "react";
import { Plus, Download, Upload } from "lucide-react";
import { Project, ProjectFormData, ProjectFilters } from "@/types/index";
import { useUserModules } from "@/hooks/useUserModules";
import ProjectForm from "@/components/custom/projects/ProjectForm";
import ProjectFiltersComponent from "@/components/custom/projects/ProjectFilters";
import ProjectList from "@/components/custom/projects/ProjectList";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/custom/ConfirmDeleteDialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { toast } from "sonner";
import { useUserModuleStore } from "@/store/user.store";

const ProjectsPage: React.FC = () => {
	const { modules } = useUserModuleStore();
	const projects = modules.projects;
	const [showForm, setShowForm] = useState(false);
	const [editingProject, setEditingProject] = useState<Project | null>(null);
	const [projectToDelete, setProjectToDelete] = useState<Project | null>(
		null
	);
	const [filters, setFilters] = useState<ProjectFilters>({
		search: "",
		projectType: "",
		technologies: [],
		dateRange: {},
	});

	const {
		fetchModule,
		createModuleItem,
		updateModuleItem,
		deleteModuleItem,
		loading,
		error,
	} = useUserModules();

	const availableTechnologies = React.useMemo(() => {
		const allTechs = projects.flatMap((project) => project.technologies);
		return [...new Set(allTechs)].sort();
	}, [projects]);

	useEffect(() => {
		loadProjects();
	}, []);

	const loadProjects = async () => {
		try {
			await fetchModule("projects");
			// Note: This would need to be connected to your store
			// For now, we'll use mock data
		} catch {
			toast.error("Failed to load projects");
		}
	};

	const handleCreateProject = async (data: ProjectFormData) => {
		try {
			const newProject = await createModuleItem("projects", data);
			setShowForm(false);
			toast.success("Project created successfully!");
		} catch (err) {
			toast.error(getApiErrorMessage(err, "Failed to create project"));
		}
	};

	const handleUpdateProject = async (data: ProjectFormData) => {
		if (!editingProject) return;

		try {
			await updateModuleItem("projects", editingProject.id, data);
			setEditingProject(null);
			setShowForm(false);
			toast.success("Project updated successfully!");
		} catch (err) {
			toast.error(getApiErrorMessage(err, "Failed to update project"));
		}
	};

	const handleDeleteProject = async (id: string) => {
		try {
			await deleteModuleItem("projects", id);
			toast.success("Project deleted successfully!");
		} catch (err) {
			toast.error(getApiErrorMessage(err, "Failed to delete project"));
		}
	};

	const handleEditProject = (project: Project) => {
		setEditingProject(project);
		setShowForm(true);
	};

	const handleCloseForm = () => {
		setShowForm(false);
		setEditingProject(null);
	};

	const handleFormSubmit = async (data: ProjectFormData) => {
		if (editingProject) {
			await handleUpdateProject(data);
		} else {
			await handleCreateProject(data);
		}
	};

	const exportProjects = () => {
		const dataStr = JSON.stringify(projects, null, 2);
		const dataUri =
			"data:application/json;charset=utf-8," +
			encodeURIComponent(dataStr);

		const exportFileDefaultName = `projects-${new Date().toISOString().split("T")[0]}.json`;

		const linkElement = document.createElement("a");
		linkElement.setAttribute("href", dataUri);
		linkElement.setAttribute("download", exportFileDefaultName);
		linkElement.click();
	};

	return (
		<div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
			{/* Header */}
			<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
				<h2 className="text-2xl font-semibold">Your Projects</h2>
				<div className="flex flex-col sm:flex-row gap-2">
					<Button
						variant="outline"
						onClick={exportProjects}
						className="cursor-pointer w-full sm:w-auto"
					>
						<Download className="h-4 w-4 mr-2" />
						Export
					</Button>
					<Button
						onClick={() => setShowForm(true)}
						className="cursor-pointer w-full sm:w-auto"
					>
						<Plus className="h-4 w-4 mr-2" />
						Add Project
					</Button>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
				{[
					["Total Projects", projects.length],
					["Individual", projects.filter((p) => p.projectType === "individual").length],
					["Group Projects", projects.filter((p) => p.projectType === "group").length],
					["Technologies", availableTechnologies.length],
				].map(([label, value]) => (
					<div key={label} className="border rounded-lg p-4">
						<div className="text-2xl font-semibold">{value}</div>
						<div className="text-sm text-muted-foreground">{label}</div>
					</div>
				))}
			</div>

			{/* Filters */}
			<ProjectFiltersComponent
				filters={filters}
				onFiltersChange={setFilters}
				availableTechnologies={availableTechnologies}
			/>

			{/* Error State */}
			{error && (
				<div className="border border-destructive/30 bg-destructive/10 rounded-lg p-4">
					<div className="text-destructive text-sm">{error}</div>
				</div>
			)}

			{/* Project List */}
			<ProjectList
				projects={projects}
				filters={filters}
				onEdit={handleEditProject}
				onDelete={setProjectToDelete}
				loading={loading}
			/>

			{/* Form Modal */}
			{showForm && (
				<ProjectForm
					project={editingProject || undefined}
					onSubmit={handleFormSubmit}
					onCancel={handleCloseForm}
					isLoading={loading}
				/>
			)}

			<ConfirmDeleteDialog
				open={Boolean(projectToDelete)}
				onClose={() => setProjectToDelete(null)}
				onConfirm={async () => {
					if (projectToDelete) {
						await handleDeleteProject(projectToDelete.id);
					}
				}}
				itemType="project"
				itemName={projectToDelete?.title}
			/>
		</div>
	);
};

export default ProjectsPage;
