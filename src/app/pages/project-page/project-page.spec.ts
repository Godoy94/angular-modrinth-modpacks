import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MODRINTH_API } from '../../services/modrinth.service';
import { projectFixture } from '../../testing/modrinth-fixtures';
import { ProjectPageComponent } from './project-page';

describe('ProjectPageComponent', () => {
  let fixture: ComponentFixture<ProjectPageComponent>;
  let component: ProjectPageComponent;
  let httpMock: HttpTestingController;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProjectPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ProjectPageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('id', 'fabulously-optimized');
  });

  afterEach(() => httpMock.verify());

  it('mostra a ficha com versões, categorias e licença', () => {
    fixture.detectChanges();
    expect(text()).toContain('Carregando ficha do projeto');
    httpMock.expectOne(`${MODRINTH_API}/project/fabulously-optimized`).flush(projectFixture);
    fixture.detectChanges();
    expect(text()).toContain('Fabulously Optimized');
    expect(text()).toContain('20.562.896');
    expect(text()).toContain('BSD 3-Clause License');
    expect(text()).toContain('fabric');
    expect(text()).toContain('Obrigatório');
    expect(text()).toContain('Faster thanks to Sodium and Lithium.');
    const versions = [...el().querySelectorAll('.tags--versions li')].map((li) =>
      li.textContent?.trim(),
    );
    expect(versions).toEqual(['1.21.1', '1.21', '1.20.1']);
    expect(el().querySelectorAll('.gallery img')).toHaveLength(1);
  });

  it('mostra erro e tenta novamente', () => {
    fixture.detectChanges();
    httpMock
      .expectOne(`${MODRINTH_API}/project/fabulously-optimized`)
      .flush('não encontrado', { status: 404, statusText: 'Não encontrado' });
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain(
      'Não foi possível carregar este projeto',
    );
    component.load();
    fixture.detectChanges();
    httpMock.expectOne(`${MODRINTH_API}/project/fabulously-optimized`).flush(projectFixture);
    fixture.detectChanges();
    expect(text()).toContain('Fabulously Optimized');
  });

  it('favorita o projeto pela ficha', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${MODRINTH_API}/project/fabulously-optimized`).flush(projectFixture);
    fixture.detectChanges();
    const btn = [...el().querySelectorAll<HTMLButtonElement>('button')].find((b) =>
      b.textContent?.includes('Favoritar'),
    );
    btn?.click();
    fixture.detectChanges();
    expect(component.favorites.isFavorite('1KVo5zza')).toBe(true);
    expect(text()).toContain('★ Favorito');
  });
});
