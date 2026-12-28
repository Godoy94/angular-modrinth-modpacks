import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProjectDetail, SearchResult } from '../models/modrinth.models';
import { projectFixture, searchFixture } from '../testing/modrinth-fixtures';
import { MODRINTH_API, ModrinthService } from './modrinth.service';

describe('ModrinthService', () => {
  let service: ModrinthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ModrinthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('busca modpacks com o facet project_type', () => {
    let result: SearchResult | undefined;
    service
      .search({ type: 'modpack', query: '', sort: 'relevance', offset: 0 })
      .subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url === `${MODRINTH_API}/search`);
    expect(req.request.params.get('facets')).toBe('[["project_type:modpack"]]');
    expect(req.request.params.get('limit')).toBe('24');
    expect(req.request.params.get('index')).toBe('relevance');
    expect(req.request.params.has('query')).toBe(false);
    req.flush(searchFixture);
    expect(result?.items).toHaveLength(3);
    expect(result?.total).toBe(19644);
  });

  it('busca shaders com texto, ordenação e página', () => {
    service.search({ type: 'shader', query: ' bsl ', sort: 'follows', offset: 48 }).subscribe();
    const req = httpMock.expectOne((r) => r.url === `${MODRINTH_API}/search`);
    expect(req.request.params.get('facets')).toBe('[["project_type:shader"]]');
    expect(req.request.params.get('query')).toBe('bsl');
    expect(req.request.params.get('index')).toBe('follows');
    expect(req.request.params.get('offset')).toBe('48');
    req.flush(searchFixture);
  });

  it('carrega a ficha do projeto por slug', () => {
    let result: ProjectDetail | undefined;
    service.project('fabulously-optimized').subscribe((r) => (result = r));
    httpMock.expectOne(`${MODRINTH_API}/project/fabulously-optimized`).flush(projectFixture);
    expect(result?.title).toBe('Fabulously Optimized');
    expect(result?.versions).toHaveLength(3);
  });

  it('propaga erros HTTP', () => {
    let failed = false;
    service.project('x').subscribe({ error: () => (failed = true) });
    httpMock
      .expectOne(`${MODRINTH_API}/project/x`)
      .flush('erro', { status: 404, statusText: 'Não encontrado' });
    expect(failed).toBe(true);
  });
});
