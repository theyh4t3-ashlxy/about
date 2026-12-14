import type { TTailwindIconClass } from "@rbx/foundation-tailwind/classes";

export interface TelemetryMeter {
  label: string;
  value: number;
  minLabel: string;
  maxLabel: string;
}

export interface HardwareSpec {
  title: string;
  subtitle: string;
  badge?: string;
  icon: TTailwindIconClass;
  details?: { label: string; value: string }[];
  meters?: TelemetryMeter[];
}

export type ProjectCategory = "system" | "tools" | "web" | "archive";

export interface MediaAttachment {
  type: "image" | "video";
  src: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  icon: TTailwindIconClass;
  url?: string;
  badge?: {
    label: string;
    variant: "Standard" | "Emphasis" | "Success" | "Warning" | "Alert" | "Neutral";
  };
  localOnly?: boolean;
  archived?: boolean;
  techStack?: string[];
  quote?: string;
  commandSnippet?: string;
  fullDescription?: string;
  previewMedia?: MediaAttachment | MediaAttachment[];
}

export interface MediaCaptureItem {
  id: string;
  title: string;
  subtitle: string;
  type: "image" | "video";
  src: string;
  tag: string;
  resolution: string;
  description: string;
  timestamp: string;
}

export interface AnomalyItem {
  id: string;
  title: string;
  description: string;
  status: "resolved" | "open" | "pushed";
  tag: string;
  postmortem?: string;
  affectedComponent?: string;
  url?: string;
  previewMedia?: MediaAttachment;
}
