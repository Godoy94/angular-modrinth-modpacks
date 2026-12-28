import {
  FavoriteProject,
  ModrinthHit,
  ModrinthProject,
  ModrinthSearchResponse,
  ProjectCard,
  ProjectDetail,
  ProjectType,
  SearchResult,
  SortIndex,
} from '../models/modrinth.models';

export const PAGE_SIZE = 24;

export const SORT_OPTIONS: { value: SortIndex; label: string }[] = [
  { value: 'relevance', label: 'Relevância' },
  { value: 'downloads', label: 'Downloads' },
  { value: 'follows', label: 'Seguidores' },
  { value: 'updated', label: 'Atualizados recentemente' },
  { value: 'newest', label: 'Mais recentes' },
];

export function isProjectType(value: unknown): value is ProjectType {
  return value === 'modpack' || value === 'shader';
}

export function isSortIndex(value: unknown): value is SortIndex {
  return SORT_OPTIONS.some((o) => o.value === value);
}

export function typeLabel(type: string | undefined): string {
  if (type === 'shader') return 'Shader';
  if (type === 'modpack') return 'Modpack';
  return type || 'Projeto';
}

const CATEGORY_PT: Record<string, string> = {
  adventure: 'Aventura',
  optimization: 'Otimização',
  lightweight: 'Leve',
  multiplayer: 'Multijogador',
  kitchen_sink: 'De tudo um pouco',
  quests: 'Missões',
  combat: 'Combate',
  technology: 'Tecnologia',
  magic: 'Magia',
  vanilla_like: 'Estilo vanilla',
  exploration: 'Exploração',
  challenging: 'Desafiador',
  realistic: 'Realista',
  cartoon: 'Cartoon',
  fantasy: 'Fantasia',
  semi_realistic: 'Semirrealista',
  vanilla: 'Vanilla',
  cursed: 'Diferentão',
  colored_lighting: 'Iluminação colorida',
  path_tracing: 'Path tracing',
  reflections: 'Reflexos',
  foliage: 'Folhagem',
  shadows: 'Sombras',
  atmosphere: 'Atmosfera',
  bloom: 'Bloom',
  pbr: 'PBR',
  high: 'Alto',
  medium: 'Médio',
  low: 'Baixo',
  potato: 'Batata',
  screenshot: 'Capturas',
};

const LOADERS = new Set([
  'fabric',
  'forge',
  'neoforge',
  'quilt',
  'iris',
  'optifine',
  'canvas',
  'vanilla',
]);

export function categoryLabel(category: string): string {
  return (
    CATEGORY_PT[category] ?? category.replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  );
}

export function isLoader(category: string): boolean {
  return LOADERS.has(category);
}

export function licenseLabel(license: string | undefined | null): string {
  if (!license) return 'Não informada';
  if (license.startsWith('LicenseRef-')) {
    const ref = license.replace('LicenseRef-', '').replace(/-/g, ' ');
    return /all rights reserved/i.test(ref) ? 'Todos os direitos reservados' : ref;
  }
  return license;
}

export function colorToHex(color: number | null | undefined): string | null {
  if (color === null || color === undefined || !Number.isFinite(color)) return null;
  return '#' + (color & 0xffffff).toString(16).padStart(6, '0');
}

export function mapHit(hit: ModrinthHit): ProjectCard {
  const categories = (hit.display_categories ?? hit.categories ?? []).filter((c) => !isLoader(c));
  return {
    id: hit.project_id,
    slug: hit.slug || hit.project_id,
    type: hit.project_type ?? '',
    title: hit.title || 'Projeto sem título',
    author: hit.organization || hit.author || 'Autor não informado',
    description: hit.description ?? '',
    categories,
    versions: hit.versions ?? [],
    downloads: hit.downloads ?? 0,
    follows: hit.follows ?? 0,
    iconUrl: hit.icon_url || null,
    updated: hit.date_modified ?? null,
    license: licenseLabel(hit.license),
    image: hit.featured_gallery ?? hit.gallery?.[0] ?? null,
    color: colorToHex(hit.color),
  };
}

export function mapSearch(response: ModrinthSearchResponse): SearchResult {
  const items = (response?.hits ?? []).filter((h) => !!h?.project_id).map(mapHit);
  return {
    items,
    total: response?.total_hits ?? items.length,
    offset: response?.offset ?? 0,
  };
}

/** Resume o corpo em Markdown do projeto como texto simples. */
export function markdownToText(body: string | undefined | null, max = 900): string {
  if (!body) return '';
  const text = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/^\s*\[[^\]]+\]:.*$/gm, ' ')
    .replace(/[#>*_`~|]+/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut) + '…';
}

const SIDE_PT: Record<string, string> = {
  required: 'Obrigatório',
  optional: 'Opcional',
  unsupported: 'Não suportado',
  unknown: 'Desconhecido',
};

export function sideLabel(side: string | undefined): string {
  if (!side) return 'Desconhecido';
  return SIDE_PT[side] ?? side;
}

export function mapProject(p: ModrinthProject): ProjectDetail {
  const loaders = p.loaders ?? [];
  const categories = [...(p.categories ?? []), ...(p.additional_categories ?? [])].filter(
    (c, i, arr) => !isLoader(c) && arr.indexOf(c) === i,
  );
  const links: { label: string; url: string }[] = [
    {
      label: 'Ver no Modrinth',
      url: `https://modrinth.com/${p.project_type ?? 'project'}/${p.slug ?? p.id}`,
    },
  ];
  if (p.source_url) links.push({ label: 'Código-fonte', url: p.source_url });
  if (p.wiki_url) links.push({ label: 'Wiki', url: p.wiki_url });
  if (p.issues_url) links.push({ label: 'Problemas', url: p.issues_url });
  if (p.discord_url) links.push({ label: 'Discord', url: p.discord_url });
  return {
    id: p.id,
    slug: p.slug || p.id,
    type: p.project_type ?? '',
    title: p.title || 'Projeto sem título',
    author: 'Autor não informado',
    description: p.description ?? '',
    categories,
    versions: p.game_versions ?? [],
    downloads: p.downloads ?? 0,
    follows: p.followers ?? 0,
    iconUrl: p.icon_url || null,
    updated: p.updated ?? null,
    license: licenseLabel(p.license?.id),
    image: null,
    color: null,
    body: markdownToText(p.body),
    loaders,
    published: p.published ?? null,
    licenseName: p.license?.name || licenseLabel(p.license?.id),
    clientSide: sideLabel(p.client_side),
    serverSide: sideLabel(p.server_side),
    links,
    gallery: (p.gallery ?? [])
      .map((g) => g.url ?? '')
      .filter(Boolean)
      .slice(0, 6),
  };
}

/** Versões mais recentes primeiro (a API devolve em ordem crescente). */
export function latestVersions(versions: string[], max = 6): string[] {
  return [...versions].reverse().slice(0, max);
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return value.toLocaleString('pt-BR');
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  );
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function totalPages(total: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('pt-BR');
}

export function isFavoriteProject(value: unknown): value is FavoriteProject {
  if (!value || typeof value !== 'object') return false;
  const v = value as FavoriteProject;
  return typeof v.id === 'string' && typeof v.title === 'string';
}

export function parseFavorites(raw: string | null): FavoriteProject[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isFavoriteProject).map((f) => ({
      id: f.id,
      slug: f.slug ?? f.id,
      title: f.title,
      type: f.type ?? '',
      iconUrl: f.iconUrl ?? null,
    }));
  } catch {
    return [];
  }
}
