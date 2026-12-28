import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  ModrinthProject,
  ModrinthSearchResponse,
  ProjectDetail,
  SearchFilters,
  SearchResult,
} from '../models/modrinth.models';
import { PAGE_SIZE, mapProject, mapSearch } from '../utils/modrinth-utils';

export const MODRINTH_API = 'https://api.modrinth.com/v2';

@Injectable({ providedIn: 'root' })
export class ModrinthService {
  private readonly http = inject(HttpClient);

  search(filters: SearchFilters): Observable<SearchResult> {
    let params = new HttpParams()
      .set('facets', JSON.stringify([[`project_type:${filters.type}`]]))
      .set('limit', String(PAGE_SIZE))
      .set('offset', String(filters.offset))
      .set('index', filters.sort);
    const q = filters.query.trim();
    if (q) params = params.set('query', q);
    return this.http
      .get<ModrinthSearchResponse>(`${MODRINTH_API}/search`, { params })
      .pipe(map(mapSearch));
  }

  project(idOrSlug: string): Observable<ProjectDetail> {
    return this.http
      .get<ModrinthProject>(`${MODRINTH_API}/project/${encodeURIComponent(idOrSlug)}`)
      .pipe(map(mapProject));
  }
}
