"use client";

import React from "react";
import { Edit, Trash2, ExternalLink, Github, Users, Calendar, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Project } from "@/types/index";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onEdit, onDelete }) => {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const getDuration = () => {
    const start = formatDate(project.duration.startDate);
    const end = project.duration.isOngoing
      ? "Present"
      : project.duration.endDate
      ? formatDate(project.duration.endDate)
      : "Present";
    return `${start} - ${end}`;
  };

  // ✅ SAFE NORMALIZERS (prevents all crashes)
  const achievements =
    Array.isArray(project.achievements)
      ? project.achievements
      : typeof project.achievements === "string"
      ? (() => {
          try {
            const parsed = JSON.parse(project.achievements);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];

  const otherLinks =
    Array.isArray(project.otherLinks)
      ? project.otherLinks
      : typeof project.otherLinks === "string" && project.otherLinks.trim()
      ? (() => {
          try {
            const parsed = JSON.parse(project.otherLinks);
            return Array.isArray(parsed) ? parsed : [project.otherLinks];
          } catch {
            return project.otherLinks
              .split(",")
              .map((link) => link.trim())
              .filter(Boolean);
          }
        })()
      : [];

  return (
    <div className="border rounded-lg hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 pb-3">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-semibold break-words mb-1">
              {project.title}
            </h3>
            {project.role && (
              <p className="text-base text-foreground/80 mb-2">{project.role}</p>
            )}
          </div>
          <div className="flex gap-2 self-end sm:self-auto flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              className="cursor-pointer"
              onClick={() => onEdit(project)}
            >
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
              onClick={() => onDelete(project)}
            >
              Delete
            </Button>
          </div>
        </div>

        {/* Project Type and Team Size */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
          <Badge variant={project.projectType === "individual" ? "secondary" : "outline"}>
            {project.projectType === "individual" ? "Individual" : "Group"}
          </Badge>

          {project.teamSize && project.teamSize > 1 && (
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
              <Users size={14} />
              {project.teamSize} members
            </span>
          )}

          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <Calendar size={14} />
            {getDuration()}
          </span>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-muted-foreground text-sm mb-4 line-clamp-3 whitespace-pre-line">
            {project.description}
          </p>
        )}

        {/* Technologies */}
        {project.technologies?.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-1">
              {project.technologies.slice(0, 5).map((tech) => (
                <Badge key={tech} variant="secondary" className="text-xs">
                  {tech}
                </Badge>
              ))}
              {project.technologies.length > 5 && (
                <Badge variant="outline" className="text-xs">
                  +{project.technologies.length - 5} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-foreground/80 mb-2 flex items-center gap-1">
              <Award size={14} />
              Key Achievements
            </h4>
            <ul className="space-y-1">
              {achievements.slice(0, 3).map((achievement, index) => (
                <li
                  key={index}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                  {achievement}
                </li>
              ))}

              {achievements.length > 3 && (
                <li className="text-sm text-muted-foreground">
                  +{achievements.length - 3} more achievements
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Team Members */}
        {project.projectType === "group" && project.teamMembers?.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-foreground/80 mb-2">Team Members</h4>
            <div className="flex flex-wrap gap-2">
              {project.teamMembers.slice(0, 3).map((member, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-medium">
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-foreground/80">{member.name}</span>
                </div>
              ))}
              {project.teamMembers.length > 3 && (
                <span className="text-sm text-muted-foreground">
                  +{project.teamMembers.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer with Links */}
      <div className="px-4 py-3 bg-muted/50 border-t rounded-b-lg flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
        <div className="flex flex-wrap gap-3">
          {project.repositoryLink && (
            <a
              href={project.repositoryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github size={16} />
              Code
            </a>
          )}

          {project.liveDemoLink && (
            <a
              href={project.liveDemoLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink size={16} />
              Live Demo
            </a>
          )}

          {otherLinks.length > 0 && (
            <a
              href={otherLinks[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ExternalLink size={16} />
              More
            </a>
          )}
        </div>

        <div className="text-xs text-muted-foreground">
          Updated {new Date(project.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
