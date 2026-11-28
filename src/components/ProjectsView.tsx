import React, { useState, useMemo } from "react";
import {
  Badge,
  Button,
  Card,
  Chip,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Divider,
  Icon,
  IconButton,
  SearchInput,
} from "@rbx/foundation-ui";
import { projectsData } from "../data/projects";
import type { ProjectCategory, ProjectItem } from "../types";
import { useTheme } from "../context/ThemeContext";

const categoryFilters: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "all" },
  { id: "system", label: "system" },
  { id: "tools", label: "tools" },
  { id: "web", label: "web" },
  { id: "archive", label: "archive" },
];

export function ProjectsView() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ProjectCategory>("all");
  const { playSound } = useTheme();

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projectsData.filter((project) => {
      if (category !== "all" && project.category !== category) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        project.title,
        project.subtitle,
        project.fullDescription || "",
        ...(project.techStack || []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  const handleCopySnippet = (snippet: string) => {
    navigator.clipboard.writeText(snippet);
    playSound("pop");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-medium">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-small">
        <div>
          <h2 className="text-title-medium content-emphasis font-bold lowercase">
            projects
          </h2>
          <p className="text-body-medium content-muted lowercase">
            repositories on github (@theyh4t3-ashlxy)
          </p>
        </div>
        <span className="text-caption-large font-mono content-sub lowercase">
          showing {filteredProjects.length} of {projectsData.length}
        </span>
      </div>

      {/* Search & Category Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-small">
        <div className="flex flex-wrap items-center gap-xsmall">
          {categoryFilters.map((filter) => (
            <Chip
              key={filter.id}
              size="Small"
              variant="Standard"
              text={filter.label}
              isChecked={category === filter.id}
              onCheckedChange={() => {
                playSound("pop");
                setCategory(filter.id);
              }}
              className="lowercase"
            />
          ))}
        </div>

        <div className="width-full sm:max-width-[280px]">
          <SearchInput
            size="Small"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="filter repos or stack..."
            aria-label="filter repositories"
            trailingIconNode={
              query ? (
                <IconButton
                  icon="icon-regular-x"
                  ariaLabel="clear search"
                  size="XSmall"
                  variant="Utility"
                  onClick={() => setQuery("")}
                />
              ) : undefined
            }
          />
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <Card variant="Standard" density="Default" className="bg-surface-100">
          <div className="flex flex-col items-center justify-center gap-small padding-y-large text-center">
            <Icon name="icon-regular-magnifying-glass" size="Large" className="content-muted" />
            <p className="text-body-medium content-muted lowercase">
              nothing matches "{query}" in {category}
            </p>
            <Button
              variant="Standard"
              size="Small"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="lowercase"
            >
              reset filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-medium">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              variant="Standard"
              density="Default"
              className="group bg-surface-100 hover:stroke-emphasis transition-colors duration-200 ease-standard-out flex flex-col justify-between"
            >
              <div className="flex flex-col gap-medium height-full justify-between">
                <div className="flex flex-col gap-small">
                  <div className="flex items-start justify-between gap-small">
                    <div className="flex items-center gap-small min-width-0">
                      <div className="padding-small radius-small bg-surface-200 shrink-0">
                        <Icon
                          name={project.icon}
                          size="Medium"
                          className="content-emphasis motion-safe:transition-transform duration-200 ease-standard-out group-hover:scale-105"
                        />
                      </div>
                      <span className="font-mono text-title-small content-emphasis break-all">
                        {project.title}
                      </span>
                    </div>
                    {project.badge && (
                      <Badge
                        label={project.badge.label}
                        size="XSmall"
                        variant={project.badge.variant}
                        className="shrink-0"
                      />
                    )}
                  </div>

                  <p className="text-body-medium content-muted leading-relaxed">
                    {project.subtitle}
                  </p>

                  {project.techStack && project.techStack.length > 0 && (
                    <div className="flex flex-wrap gap-xxsmall">
                      {project.techStack.slice(0, 4).map((tech) => (
                        <Badge
                          key={tech}
                          label={tech}
                          size="XSmall"
                          variant="Neutral"
                          shape="Box"
                          className="font-mono"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="padding-top-medium flex items-center justify-between stroke-t gap-small">
                  <span className="text-caption-large font-mono content-sub">
                    {project.localOnly ? "local workspace" : project.archived ? "archived on github" : "github.com"}
                  </span>

                  <div className="flex items-center gap-xsmall">
                    {project.url && (
                      <Button
                        as="a"
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                        variant="Standard"
                        size="Small"
                        icon="icon-regular-github"
                        className="lowercase"
                      >
                        github
                      </Button>
                    )}
                    <Button
                      variant="Standard"
                      size="Small"
                      onClick={() => {
                        playSound("pop");
                        setSelectedProject(project);
                      }}
                      className="lowercase"
                    >
                      view
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Foundation Dialog popup for project details */}
      {selectedProject && (() => {
        const previewItems = selectedProject.previewMedia
          ? Array.isArray(selectedProject.previewMedia)
            ? selectedProject.previewMedia
            : [selectedProject.previewMedia]
          : [];

        return (
        <Dialog
          size="Large"
          isModal={true}
          hasCloseAffordance={true}
          closeLabel="Close dialog"
          open={!!selectedProject}
          onOpenChange={(open) => !open && setSelectedProject(null)}
        >
          <DialogContent className="max-width-[672px] bg-surface-100 clip shadow-transient-high">
            <div className="bg-surface-200 stroke-b padding-x-xlarge padding-y-medium flex items-center padding-right-[64px] shrink-0">
              <div className="flex items-center gap-small">
                <div className="padding-small radius-small bg-surface-100 stroke-standard stroke-default">
                  <Icon name={selectedProject.icon} size="Large" className="content-emphasis" />
                </div>
                <div>
                  <span className="text-title-medium font-extended content-emphasis">
                    {selectedProject.title}
                  </span>
                  <p className="text-caption-large font-mono content-muted margin-none">
                    {selectedProject.localOnly ? "local repository" : "github repository"}
                  </p>
                </div>
              </div>
            </div>

            <DialogBody className="padding-xlarge flex flex-col gap-medium max-height-[70vh] overflow-y-auto">
              {previewItems.map((media, idx) => (
                <div
                  key={`${media.src}-${idx}`}
                  className="shrink-0 clip radius-medium stroke-standard stroke-default bg-surface-0 shadow-sm flex flex-col items-center"
                >
                  <div className="width-full bg-surface-200 padding-medium flex items-center justify-center">
                    {media.type === "video" ? (
                      <video
                        src={media.src}
                        controls
                        className="max-height-[240px] max-width-full radius-small object-contain shadow-sm bg-black"
                      />
                    ) : (
                      <img
                        src={media.src}
                        alt={media.caption}
                        className="max-height-[240px] max-width-full radius-small object-contain shadow-sm"
                      />
                    )}
                  </div>
                  <div className="width-full padding-x-medium padding-y-small bg-surface-100 stroke-t flex items-center justify-between text-caption-large font-mono content-muted">
                    <span className="text-truncate-end margin-right-small">
                      {media.caption}
                    </span>
                    <Badge
                      label={media.type === "video" ? "recording" : "preview"}
                      size="Small"
                      variant="Standard"
                    />
                  </div>
                </div>
              ))}

              <div className="shrink-0 flex flex-col gap-xxsmall">
                <DialogTitle className="text-heading-small margin-none content-emphasis font-extended lowercase">
                  overview
                </DialogTitle>
                <p className="text-body-medium margin-none content-default leading-relaxed">
                  {selectedProject.fullDescription || selectedProject.subtitle}
                </p>
              </div>

              {selectedProject.quote && (
                <div className="shrink-0 padding-medium radius-medium bg-surface-0 stroke-standard stroke-default border-y-0 border-r-0 border-l-[4px] border-l-[var(--color-system-emphasis)]">
                  <p className="text-body-medium margin-none italic content-muted font-mono leading-relaxed">
                    "{selectedProject.quote}"
                  </p>
                </div>
              )}

              {selectedProject.techStack && (
                <div className="shrink-0 flex flex-col gap-xsmall">
                  <span className="text-label-small content-muted font-semibold lowercase">
                    tech stack
                  </span>
                  <div className="flex flex-wrap gap-xsmall">
                    {selectedProject.techStack.map((tech, idx) => (
                      <Badge key={idx} label={tech} size="Small" variant="Standard" />
                    ))}
                  </div>
                </div>
              )}

              {selectedProject.commandSnippet && (
                <div className="shrink-0 flex flex-col gap-xsmall">
                  <span className="text-label-small content-muted font-semibold lowercase">
                    run command
                  </span>
                  <div className="flex items-center justify-between bg-surface-0 stroke-standard stroke-default padding-x-medium padding-y-small radius-medium font-mono text-caption-large gap-small">
                    <code className="content-emphasis select-all [overflow-wrap:anywhere] min-width-0">
                      {selectedProject.commandSnippet}
                    </code>
                    <Button
                      variant="Standard"
                      size="Small"
                      icon={
                        copied
                          ? "icon-regular-check"
                          : "icon-regular-two-stacked-squares-code"
                      }
                      onClick={() => handleCopySnippet(selectedProject.commandSnippet!)}
                      className="shrink-0 lowercase"
                    >
                      {copied ? "copied" : "copy"}
                    </Button>
                  </div>
                </div>
              )}
            </DialogBody>

            <Divider />

            <DialogFooter className="padding-x-xlarge padding-y-medium flex items-center justify-between bg-surface-100">
              <Button
                variant="Standard"
                size="Medium"
                onClick={() => setSelectedProject(null)}
                className="lowercase"
              >
                close
              </Button>

              {selectedProject.url && (
                <Button
                  as="a"
                  href={selectedProject.url}
                  target="_blank"
                  rel="noreferrer"
                  variant="Emphasis"
                  size="Medium"
                  icon="icon-regular-arrow-up-right-from-square"
                  className="lowercase"
                >
                  view on github
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
        );
      })()}
    </div>
  );
}
