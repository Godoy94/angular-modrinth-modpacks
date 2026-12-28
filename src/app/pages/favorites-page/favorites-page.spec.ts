import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FAVORITES_KEY, FavoritesService } from '../../services/favorites.service';
import { FavoritesPageComponent } from './favorites-page';

describe('FavoritesPageComponent', () => {
  let fixture: ComponentFixture<FavoritesPageComponent>;

  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const setup = async (items: unknown[] | null) => {
    localStorage.clear();
    if (items) localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [FavoritesPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(FavoritesPageComponent);
    fixture.detectChanges();
  };

  const items = [
    {
      id: '1KVo5zza',
      slug: 'fabulously-optimized',
      title: 'Fabulously Optimized',
      type: 'modpack',
      iconUrl: null,
    },
    {
      id: 'shader2',
      slug: 'bsl',
      title: 'BSL Shaders',
      type: 'shader',
      iconUrl: 'https://cdn/x.png',
    },
  ];

  it('mostra estado vazio sem favoritos', async () => {
    await setup(null);
    expect(text()).toContain('Você ainda não favoritou nenhum projeto');
  });

  it('lista, filtra por tipo e nome e remove favoritos', async () => {
    await setup(items);
    expect(el().querySelectorAll('.saved-item')).toHaveLength(2);
    fixture.componentInstance.typeFilter.set('shader');
    fixture.detectChanges();
    expect(el().querySelectorAll('.saved-item')).toHaveLength(1);
    expect(text()).toContain('BSL Shaders');
    fixture.componentInstance.typeFilter.set('');
    fixture.componentInstance.term.set('fabulously');
    fixture.detectChanges();
    expect(el().querySelectorAll('.saved-item')).toHaveLength(1);
    fixture.componentInstance.term.set('zzz');
    fixture.detectChanges();
    expect(text()).toContain('Nenhum favorito corresponde');
    fixture.componentInstance.term.set('');
    fixture.detectChanges();
    el().querySelector<HTMLButtonElement>('.saved-item button')?.click();
    fixture.detectChanges();
    expect(el().querySelectorAll('.saved-item')).toHaveLength(1);
  });

  it('lê os campos dos inputs de filtro', async () => {
    await setup(items);
    const input = el().querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'bsl';
    input.dispatchEvent(new Event('input'));
    const select = el().querySelector<HTMLSelectElement>('select')!;
    select.value = 'shader';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.term()).toBe('bsl');
    expect(el().querySelectorAll('.saved-item')).toHaveLength(1);
  });

  it('remove todos os favoritos', async () => {
    await setup(items);
    const clear = [...el().querySelectorAll<HTMLButtonElement>('button')].find((b) =>
      b.textContent?.includes('Remover todos'),
    );
    clear?.click();
    fixture.detectChanges();
    expect(TestBed.inject(FavoritesService).count()).toBe(0);
    expect(text()).toContain('Você ainda não favoritou nenhum projeto');
  });
});
