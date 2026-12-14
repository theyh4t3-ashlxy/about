import { useCallback, useEffect, useState } from "react";
import type { AnomalyItem } from "../types";

const GITHUB_ISSUES_URL =
  "https://api.github.com/search/issues?q=user:theyh4t3-ashlxy+is:issue&sort=updated&per_page=30";

const EMPTY_FALLBACKS = [
  "???",
  "i dont find anything",
  "there's nothing here? since when",
] as const;

interface GitHubSearchIssue {
  id: number;
  number: number;
  title: string;
  state: "open" | "closed";
  html_url: string;
  repository_url: string;
  body: string | null;
  labels?: Array<{ name?: string }>;
}

function repoNameFromUrl(repositoryUrl: string): string {
  const parts = repositoryUrl.split("/");
  return parts[parts.length - 1] || "github";
}

export function useGitHubIssues() {
  const [issues, setIssues] = useState<AnomalyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fallbackIndex, setFallbackIndex] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refetch = useCallback(() => {
    setFallbackIndex((prev) => (prev + 1) % EMPTY_FALLBACKS.length);
    setReloadNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadIssues() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(GITHUB_ISSUES_URL, {
          signal: controller.signal,
          headers: { Accept: "application/vnd.github+json" },
        });

        if (!res.ok) {
          throw new Error(`github returned ${res.status}`);
        }

        const data = (await res.json()) as { items?: GitHubSearchIssue[] };
        if (!active) return;

        const mapped: AnomalyItem[] = (data.items ?? []).map((item) => {
          const repo = repoNameFromUrl(item.repository_url);
          const firstLabel = item.labels?.[0]?.name?.toLowerCase();

          return {
            id: `gh-${item.id}`,
            title: item.title.toLowerCase(),
            description: `${repo} #${item.number}`,
            status: item.state === "open" ? "open" : "resolved",
            tag: firstLabel || repo,
            affectedComponent: `${repo} · issue #${item.number}`,
            postmortem: item.body?.trim() || "no description provided.",
            url: item.html_url,
          };
        });

        setIssues(mapped);
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError(err instanceof Error ? err.message.toLowerCase() : "failed to query github");
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadIssues();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadNonce]);

  return {
    issues,
    isLoading,
    error,
    emptyFallback: EMPTY_FALLBACKS[fallbackIndex],
    refetch,
  };
}
