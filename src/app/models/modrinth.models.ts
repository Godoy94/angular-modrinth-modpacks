export type ProjectType = 'modpack' | 'shader';

export type SortIndex = 'relevance' | 'downloads' | 'follows' | 'updated' | 'newest';

export interface ModrinthHit {
  project_id: string;
  project_type?: string;
  slug?: string;
  author?: string;
  organization?: string | null;
  title?: string;
  description?: string;
  categories?: string[];
  display_categories?: string[];
  versions?: string[];
  downloads?: number;
  follows?: number;
  icon_url?: string;
  date_created?: string;
  date_modified?: string;
  license?: string;
  client_side?: string;
  server_side?: string;
  featured_gallery?: string | null;
  gallery?: string[];
  color?: number | null;
}

export interface ModrinthSearchResponse {
  hits?: ModrinthHit[];
  offset?: number;
  limit?: number;
  total_hits?: number;
}

export interface ModrinthProject {
  id: string;
  slug?: string;
  project_type?: string;
  title?: string;
  description?: string;
  body?: string;
  categories?: string[];
  additional_categories?: string[];
  loaders?: string[];
  game_versions?: string[];
  downloads?: number;
  followers?: number;
  icon_url?: string;
  published?: string;
  updated?: string;
  license?: { id?: string; name?: string; url?: string | null };
  client_side?: string;
  server_side?: string;
  source_url?: string | null;
  issues_url?: string | null;
  wiki_url?: string | null;
  discord_url?: string | null;
  gallery?: { url?: string; title?: string | null; featured?: boolean }[];
  status?: string;
}

export interface ProjectCard {
  id: string;
  slug: string;
  type: string;
  title: string;
  author: string;
  description: string;
  categories: string[];
  versions: string[];
  downloads: number;
  follows: number;
  iconUrl: string | null;
  updated: string | null;
  license: string;
  image: string | null;
  color: string | null;
}

export interface ProjectDetail extends ProjectCard {
  body: string;
  loaders: string[];
  published: string | null;
  licenseName: string;
  clientSide: string;
  serverSide: string;
  links: { label: string; url: string }[];
  gallery: string[];
}

export interface SearchResult {
  items: ProjectCard[];
  total: number;
  offset: number;
}

export interface SearchFilters {
  type: ProjectType;
  query: string;
  sort: SortIndex;
  offset: number;
}

export interface FavoriteProject {
  id: string;
  slug: string;
  title: string;
  type: string;
  iconUrl: string | null;
}
