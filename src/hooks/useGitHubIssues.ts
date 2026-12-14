import { useCallback, useEffect, useState } from "react";
import type { AnomalyItem } from "../types";

const REPOS_URL =
  "https://api.github.com/users/theyh4t3-ashlxy/repos?per_page=100&type=owner";
const CACHE_KEY = "about-gh-issues-cache-v1";
const CACHE_TTL_MS = 5 * 60 * 1000;

const EMPTY_FALLBACKS = [
  "???",
  "i dont find anything",
  "there's nothing here? since when",
] as const;

interface GitHubRepoSummary {
  name: string;
  fork: boolean;
  has_issues: boolean;
  open_issues_count: number;
}

interface GitHubRepoIssue {
  id: number;
  number: number;
  title: string;
  state: "open" | "closed";
  html_url: string;
  body: string | null;
  pull_request?: unknown;
  labels?: Array<{ name?: string }>;
}

interface CachedIssuesBlob {
  ts: number;
  issues: AnomalyItem[];
}

function readCachedIssues(): AnomalyItem[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedIssuesBlob;
    if (
      typeof parsed?.ts === "number" &&
      Array.isArray(parsed?.issues) &&
      Date.now() - parsed.ts < CACHE_TTL_MS
    ) {
      return parsed.issues;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedIssues(issues: AnomalyItem[]): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), issues }));
  } catch {
    // ignore storage errors
  }
}

export function useGitHubIssues() {
  const [issues, setIssues] = useState<AnomalyItem[]>(() => readCachedIssues() ?? []);
  const [isLoading, setIsLoading] = useState(() => readCachedIssues() === null);
  const [error, setError] = useState<string | null>(null);
  const [fallbackIndex, setFallbackIndex] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);

  const refetch = useCallback(() => {
    setFallbackIndex((prev) => (prev + 1) % EMPTY_FALLBACKS.length);
    try {
      sessionStorage.removeItem(CACHE_KEY);
    } catch {
      // ignore storage errors
    }
    setReloadNonce((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const cached = reloadNonce === 0 ? readCachedIssues() : null;
    if (cached !== null) {
      setIssues(cached);
      setIsLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function loadIssues() {
      setIsLoading(true);
      setError(null);

      try {
        const reposRes = await fetch(REPOS_URL, {
          signal: controller.signal,
          headers: { Accept: "application/vnd.github+json" },
        });

        if (reposRes.status === 403 || reposRes.status === 429) {
          throw new Error("github rate limited (403). probably too many refreshes.");
        }
        if (!reposRes.ok) {
          throw new Error(`github returned ${reposRes.status}`);
        }

        const repos = (await reposRes.json()) as GitHubRepoSummary[];
        const activeRepos = repos.filter(
          (r) => !r.fork && r.has_issues && r.open_issues_count > 0
        );

        if (activeRepos.length === 0) {
          if (!active) return;
          setIssues([]);
          writeCachedIssues([]);
          return;
        }

        const issueBatches = await Promise.all(
          activeRepos.map(async (repo) => {
            const res = await fetch(
              `https://api.github.com/repos/theyh4t3-ashlxy/${encodeURIComponent(
                repo.name
              )}/issues?state=open&per_page=30`,
              {
                signal: controller.signal,
                headers: { Accept: "application/vnd.github+json" },
              }
            );
            if (!res.ok) return [] as AnomalyItem[];
            const items = (await res.json()) as GitHubRepoIssue[];
            return items
              .filter((item) => !item.pull_request)
              .map((item) => ({
                id: `gh-${item.id}`,
                title: item.title.toLowerCase(),
                description: `${repo.name} #${item.number}`,
                status: (item.state === "open" ? "open" : "resolved") as "open" | "resolved",
                tag: item.labels?.[0]?.name?.toLowerCase() || repo.name,
                affectedComponent: `${repo.name} · issue #${item.number}`,
                postmortem: item.body?.trim() || "no description provided.",
                url: item.html_url,
              }));
          })
        );

        if (!active) return;
        const combined = issueBatches.flat();
        setIssues(combined);
        writeCachedIssues(combined);
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError(err instanceof Error ? err.message.toLowerCase() : "failed to reach github");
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
