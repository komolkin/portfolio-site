const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";
const REST_ENDPOINT = "https://api.github.com";

export interface GitHubYearCommits {
  commits: number;
  from: string;
  to: string;
  username: string;
  source: "repos" | "contributions" | "public";
}

export type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

export interface ContributionDay {
  date: string;
  contributionCount: number;
  contributionLevel: ContributionLevel;
  color: string;
}

export interface ContributionCalendarWeek {
  contributionDays: ContributionDay[];
}

export interface GitHubContributionCalendar {
  totalContributions: number;
  weeks: ContributionCalendarWeek[];
  from: string;
  to: string;
  username: string;
}

function getCredentialStatus() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const username = process.env.GITHUB_USERNAME?.trim() || "komolkin";
  return {
    token: Boolean(token),
    username,
    rawToken: token,
  };
}

function githubHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/** Start of the calendar year (Paris) through now. */
export function getCurrentYearRange(timeZone = "Europe/Paris"): {
  from: string;
  to: string;
  fromDate: string;
  toDate: string;
  year: number;
} {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);

  const from = new Date(Date.UTC(year, 0, 1, 0, 0, 0)).toISOString();
  const to = new Date().toISOString();
  const fromDate = `${year}-01-01`;
  const toDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return { from, to, fromDate, toDate, year };
}

async function countCommitsInRepo(
  token: string,
  owner: string,
  repo: string,
  since: string,
  author: string
): Promise<number | null> {
  let page = 1;
  let total = 0;

  while (page <= 10) {
    const url = new URL(`${REST_ENDPOINT}/repos/${owner}/${repo}/commits`);
    url.searchParams.set("since", since);
    url.searchParams.set("author", author);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: githubHeaders(token),
      cache: "no-store",
    });

    if (response.status === 404 || response.status === 409) {
      // Missing access, empty repo, or git repo not ready
      return page === 1 ? null : total;
    }

    if (!response.ok) {
      console.error(
        `GitHub commits failed for ${owner}/${repo}:`,
        response.status,
        await response.text()
      );
      return page === 1 ? null : total;
    }

    const commits = (await response.json()) as unknown[];
    if (!Array.isArray(commits) || commits.length === 0) break;

    total += commits.length;
    if (commits.length < 100) break;
    page += 1;
  }

  return total;
}

/** Count commits across repos the token can access (includes private with `repo` scope). */
async function countCommitsAcrossRepos(
  token: string,
  username: string,
  since: string
): Promise<number | null> {
  const reposUrl = new URL(`${REST_ENDPOINT}/user/repos`);
  reposUrl.searchParams.set("affiliation", "owner,collaborator,organization_member");
  reposUrl.searchParams.set("per_page", "100");
  reposUrl.searchParams.set("sort", "pushed");
  reposUrl.searchParams.set("direction", "desc");

  type GitHubRepo = {
    name: string;
    full_name: string;
    owner: { login: string };
    pushed_at: string | null;
    fork: boolean;
  };

  const sinceMs = Date.parse(since);
  const eligibleRepos = new Map<string, GitHubRepo>();

  for (let page = 1; ; page += 1) {
    reposUrl.searchParams.set("page", String(page));
    const response = await fetch(reposUrl, {
      headers: githubHeaders(token),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("GitHub list repos failed:", response.status);
      return null;
    }

    const repos = (await response.json()) as GitHubRepo[];
    if (!Array.isArray(repos)) return null;
    if (repos.length === 0) break;

    for (const repo of repos) {
      if (!repo.fork && repo.pushed_at && Date.parse(repo.pushed_at) >= sinceMs) {
        eligibleRepos.set(repo.full_name, repo);
      }
    }
  }

  // Always try explicitly configured extras (e.g. private portfolio) even if missing from list
  const extraRepos = (process.env.GITHUB_COMMIT_REPOS || "komolkin/portfolio-site")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const targets = [
    ...Array.from(eligibleRepos.values(), (r) => ({ owner: r.owner.login, repo: r.name, full: r.full_name })),
    ...extraRepos
      .filter((full) => !eligibleRepos.has(full))
      .map((full) => {
        const [owner, repo] = full.split("/");
        return owner && repo ? { owner, repo, full } : null;
      })
      .filter((v): v is { owner: string; repo: string; full: string } => Boolean(v)),
  ];

  let total = 0;
  let anyAccessible = false;

  for (const target of targets) {
    const count = await countCommitsInRepo(
      token,
      target.owner,
      target.repo,
      since,
      username
    );
    if (count !== null) {
      anyAccessible = true;
      total += count;
    }
  }

  return anyAccessible ? total : null;
}

async function countContributionCommits(
  token: string,
  username: string,
  from: string,
  to: string
): Promise<number | null> {
  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
        }
      }
    }
  `;

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      ...githubHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from, to },
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    console.error(
      "GitHub GraphQL request failed:",
      response.status,
      await response.text()
    );
    return null;
  }

  const json = (await response.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          totalCommitContributions?: number;
        };
      };
    };
    errors?: Array<{ message: string }>;
  };

  if (json.errors?.length) {
    console.error("GitHub GraphQL errors:", json.errors);
    return null;
  }

  return (
    json.data?.user?.contributionsCollection?.totalCommitContributions ?? 0
  );
}

export async function getContributionCalendar(): Promise<GitHubContributionCalendar | null> {
  const { token, username, rawToken } = getCredentialStatus();
  if (!token || !rawToken) {
    console.error("GITHUB_TOKEN is not configured");
    return null;
  }

  const { from, to } = getCurrentYearRange();

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
                color
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        ...githubHeaders(rawToken),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        variables: { login: username, from, to },
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "GitHub GraphQL request failed:",
        response.status,
        await response.text()
      );
      return null;
    }

    const json = (await response.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions?: number;
              weeks?: ContributionCalendarWeek[];
            };
          };
        };
      };
      errors?: Array<{ message: string }>;
    };

    if (json.errors?.length) {
      console.error("GitHub GraphQL errors:", json.errors);
      return null;
    }

    const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar?.weeks) return null;

    return {
      totalContributions: calendar.totalContributions ?? 0,
      weeks: calendar.weeks,
      from,
      to,
      username,
    };
  } catch (error) {
    console.error("Error fetching GitHub contribution calendar:", error);
    return null;
  }
}

export async function getCurrentYearCommits(): Promise<GitHubYearCommits | null> {
  const { username, rawToken } = getCredentialStatus();
  const { from, to, fromDate, toDate } = getCurrentYearRange();

  if (rawToken) {
    try {
      const repoCount = await countCommitsAcrossRepos(rawToken, username, from);
      if (repoCount !== null) {
        return { commits: repoCount, from, to, username, source: "repos" };
      }

      const commits = await countContributionCommits(rawToken, username, from, to);
      if (commits !== null) {
        return { commits, from, to, username, source: "contributions" };
      }
    } catch (error) {
      console.error("Error fetching authenticated GitHub commit count:", error);
    }
  }

  try {
    const url = new URL(`${REST_ENDPOINT}/search/commits`);
    url.searchParams.set("q", `author:${username} committer-date:${fromDate}..${toDate}`);
    url.searchParams.set("per_page", "1");

    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("GitHub public commit search failed:", response.status);
      return null;
    }

    const { total_count: commits, incomplete_results } = (await response.json()) as {
      total_count?: number;
      incomplete_results?: boolean;
    };
    if (incomplete_results || typeof commits !== "number" || !Number.isSafeInteger(commits) || commits < 0) {
      return null;
    }

    return { commits, from, to, username, source: "public" };
  } catch (error) {
    console.error("Error fetching public GitHub commit count:", error);
    return null;
  }
}
