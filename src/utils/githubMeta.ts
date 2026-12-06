import { ProjectItem } from '../data/portfolio';
import { RepoTelemetryMap } from '../hooks/useGithubTelemetry';

export interface ProjectRepoBadgeInfo {
  stars: number | null;
  updatedLabel: string | null;
  isCollab: boolean;
}

const MONTH_SHORT = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

function formatMonthYear(iso: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  const m = MONTH_SHORT[parsed.getUTCMonth()];
  const y = parsed.getUTCFullYear();
  return m ? `${m} ${y}` : null;
}

export function getRepoMetaForProject(
  project: ProjectItem,
  reposByName: RepoTelemetryMap,
): ProjectRepoBadgeInfo | null {
  const match = project.repoUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
  if (!match) return null;
  const owner = match[1].toLowerCase();
  const repo = match[2].toLowerCase();

  if (owner !== 'andiakbararyaputra') {
    return {
      stars: null,
      updatedLabel: 'COLLAB',
      isCollab: true,
    };
  }

  const meta = reposByName[repo];
  if (!meta) return null;

  return {
    stars: meta.stars,
    updatedLabel: formatMonthYear(meta.updatedAt),
    isCollab: false,
  };
}
