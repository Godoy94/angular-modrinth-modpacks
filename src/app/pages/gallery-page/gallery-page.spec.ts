import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MODRINTH_API } from '../../services/modrinth.service';
import { FAVORITES_KEY } from '../../services/favorites.service';
import { emptySearchFixture, searchFixture } from '../../testing/modrinth-fixtures';
import { GalleryPageComponent } from './gallery-page';

describe('GalleryPageComponent', () => {
  let fixture: ComponentFixture<GalleryPageComponent>;
  let component: GalleryPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const flush = (
    opts: { body?: unknown; fail?: boolean; params?: Record<string, string | null> } = {},
  ) => {
    const req = httpMock.expectOne((r) => r.url === `${MODRINTH_API}/search`);
    for (const [k, v] of Object.entries(opts.params ?? {})) {
      expect(req.request.params.get(k)).toBe(v);
    }
    if (opts.fail) req.flush('erro', { status: 503, statusText: 'Indisponível' });
    else req.flush(opts.body ?? searchFixture);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [GalleryPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(GalleryPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('carrega os modpacks em destaque', () => {
    fixture.detectChanges();
    expect(text()).toContain('Carregando modpacks do Modrinth');
    flush({ params: { facets: '[["project_type:modpack"]]', index: 'relevance', offset: '0' } });
    expect(el().querySelectorAll('.project')).toHaveLength(3);
    expect(text()).toContain('Fabulously Optimized');
    expect(text()).toContain('19.644');
    expect(text()).toContain('Otimização');
    expect(text()).toContain('Modpacks em destaque');
    expect(component.pages()).toBe(819);
  });

  it('alterna para shaders', () => {
    fixture.detectChanges();
    flush();
    component.setType('shader');
    fixture.detectChanges();
    flush({ params: { facets: '[["project_type:shader"]]', offset: '0' } });
    expect(text()).toContain('Shaders em destaque');
    expect(component.suggestions()).toContain('complementary');
    component.setType('shader');
    httpMock.expectNone((r) => r.url === `${MODRINTH_API}/search`);
  });

  it('ordena por seguidores', () => {
    fixture.detectChanges();
    flush();
    component.sortControl.setValue('follows');
    fixture.detectChanges();
    flush({ params: { index: 'follows' } });
    expect(component.sort()).toBe('follows');
  });

  it('busca por texto com debounce e por sugestão', async () => {
    fixture.detectChanges();
    flush();
    component.useSuggestion('cobblemon');
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 420));
    flush({ params: { query: 'cobblemon' } });
    expect(text()).toContain('Resultados para “cobblemon”');
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    flush({ fail: true });
    expect(el().querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível consultar o Modrinth',
    );
    component.load();
    fixture.detectChanges();
    flush();
    expect(el().querySelectorAll('.project')).toHaveLength(3);
  });

  it('mostra estado vazio', () => {
    fixture.detectChanges();
    flush({ body: emptySearchFixture });
    expect(text()).toContain('Nenhum resultado encontrado');
  });

  it('pagina os resultados', () => {
    fixture.detectChanges();
    flush();
    expect(component.hasPrevious()).toBe(false);
    component.previousPage();
    component.nextPage();
    fixture.detectChanges();
    flush({ params: { offset: '24' } });
    expect(component.page()).toBe(2);
    component.previousPage();
    fixture.detectChanges();
    flush({ params: { offset: '0' } });
  });

  it('favorita e desfavorita projetos', () => {
    fixture.detectChanges();
    flush();
    const star = el().querySelector<HTMLButtonElement>('.project__fav');
    star?.click();
    fixture.detectChanges();
    expect(component.favorites.count()).toBe(1);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')[0].id).toBe('1KVo5zza');
    expect(text()).toContain('1 favorito(s)');
    expect(star?.textContent?.trim()).toBe('★');
    star?.click();
    fixture.detectChanges();
    expect(component.favorites.count()).toBe(0);
  });
});
