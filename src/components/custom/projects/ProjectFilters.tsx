"use client";

import React, { useState } from "react";
import { Search, Filter, X, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProjectFilters } from "@/types/index";

interface ProjectFiltersProps {
  filters: ProjectFilters;
  onFiltersChange: (filters: ProjectFilters) => void;
  availableTechnologies: string[];
}

const ProjectFiltersComponent: React.FC<ProjectFiltersProps> = ({
  filters,
  onFiltersChange,
  availableTechnologies,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTech, setSelectedTech] = useState("");

  const handleSearchChange = (search: string) => {
    onFiltersChange({ ...filters, search });
  };

  const handleProjectTypeChange = (projectType: string) => {
    onFiltersChange({ ...filters, projectType });
  };

  const handleTechnologyAdd = () => {
    if (selectedTech && !filters.technologies.includes(selectedTech)) {
      onFiltersChange({
        ...filters,
        technologies: [...filters.technologies, selectedTech],
      });
      setSelectedTech("");
    }
  };

  const handleTechnologyRemove = (tech: string) => {
    onFiltersChange({
      ...filters,
      technologies: filters.technologies.filter((t) => t !== tech),
    });
  };

  const handleDateRangeChange = (field: "start" | "end", value: string) => {
    onFiltersChange({
      ...filters,
      dateRange: {
        ...filters.dateRange,
        [field]: value ? new Date(value) : undefined,
      },
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      search: "",
      projectType: "",
      technologies: [],
      dateRange: {},
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.projectType ||
    filters.technologies.length > 0 ||
    filters.dateRange.start ||
    filters.dateRange.end;

  return (
    <div className="border rounded-lg p-4">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center mb-4">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
            size={20}
          />
          <Input type="text"
            aria-label="Search projects"
            placeholder="Search projects..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10" />
        </div>
        <div className="flex gap-2">
          <Button variant={showFilters || hasActiveFilters ? "secondary" : "outline"} onClick={() => setShowFilters(!showFilters)} className="flex-1 sm:flex-none cursor-pointer">
            <Filter size={16} />
            Filters
            {hasActiveFilters && (
              <span className="bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5 ml-1">
                {
                  [
                    filters.search && "search",
                    filters.projectType && "type",
                    filters.technologies.length > 0 && "tech",
                    (filters.dateRange.start || filters.dateRange.end) && "date",
                  ].filter(Boolean).length
                }
              </span>
            )}
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearAllFilters} className="cursor-pointer whitespace-nowrap">
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          {/* Project Type Filter */}
          <div>
            <Label htmlFor="filter-project-type" className="mb-2">
              Project Type
            </Label>
            <select
              id="filter-project-type"
              value={filters.projectType}
              onChange={(e) => handleProjectTypeChange(e.target.value)}
              className="border-input h-9 w-full md:w-48 rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
            >
              <option value="">All Types</option>
              <option value="individual">Individual</option>
              <option value="group">Group</option>
            </select>
          </div>

          {/* Technology Filter */}
          <div>
            <Label htmlFor="filter-technology" className="mb-2">
              Technologies
            </Label>
            <div className="flex gap-2 mb-2">
              <select
                id="filter-technology"
                value={selectedTech}
                onChange={(e) => setSelectedTech(e.target.value)}
                className="border-input h-9 flex-1 md:flex-none md:w-48 rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
              >
                <option value="">Select technology</option>
                {availableTechnologies
                  .filter((tech) => !filters.technologies.includes(tech))
                  .map((tech) => (
                    <option key={tech} value={tech}>
                      {tech}
                    </option>
                  ))}
              </select>
              <Button type="button" variant="outline" onClick={handleTechnologyAdd} disabled={!selectedTech} className="cursor-pointer">
                Add
              </Button>
            </div>
            {filters.technologies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {filters.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                  >
                    {tech}
                    <button
                      onClick={() => handleTechnologyRemove(tech)}
                      aria-label={`Remove technology ${tech}`}
                      className="hover:bg-accent rounded-full p-0.5"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Date Range Filter */}
          <div>
            <p className="mb-2 flex items-center text-sm font-medium leading-none">
              <Calendar size={16} className="inline mr-1" />
              Date Range
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="filter-start-date" className="text-xs text-muted-foreground mb-1">
                  Start Date
                </Label>
                <Input
                  id="filter-start-date"
                  type="date"
                  value={
                    filters.dateRange.start?.toISOString().split("T")[0] || ""
                  }
                  onChange={(e) =>
                    handleDateRangeChange("start", e.target.value)
                  }
                  />
              </div>
              <div>
                <Label htmlFor="filter-end-date" className="text-xs text-muted-foreground mb-1">
                  End Date
                </Label>
                <Input
                  id="filter-end-date"
                  type="date"
                  value={
                    filters.dateRange.end?.toISOString().split("T")[0] || ""
                  }
                  onChange={(e) => handleDateRangeChange("end", e.target.value)}
                  />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="border-t pt-4 mt-4">
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm">
                Search: "{filters.search}"
                <button
                  onClick={() => handleSearchChange("")}
                  aria-label="Clear search filter"
                  className="hover:bg-accent rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filters.projectType && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm">
                Type: {filters.projectType}
                <button
                  onClick={() => handleProjectTypeChange("")}
                  aria-label="Clear project type filter"
                  className="hover:bg-accent rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filters.technologies.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm"
              >
                Technology: {tech}
                <button
                  onClick={() => handleTechnologyRemove(tech)}
                  aria-label={`Clear technology filter ${tech}`}
                  className="hover:bg-accent rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            {(filters.dateRange.start || filters.dateRange.end) && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-secondary text-secondary-foreground rounded text-sm">
                Date: {filters.dateRange.start?.toLocaleDateString()} -{" "}
                {filters.dateRange.end?.toLocaleDateString() || "Present"}
                <button
                  onClick={() => onFiltersChange({ ...filters, dateRange: {} })}
                  aria-label="Clear date filter"
                  className="hover:bg-accent rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectFiltersComponent;
