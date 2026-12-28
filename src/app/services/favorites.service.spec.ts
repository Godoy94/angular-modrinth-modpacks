import { TestBed } from '@angular/core/testing';
import { FAVORITES_KEY, FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  const fo = {
    id: '1KVo5zza',
    slug: 'fabulously-optimized',
    title: 'Fabulously Optimized',
    type: 'modpack',
    iconUrl: null,
  };
  const bsl = { id: 'shader2', slug: 'bsl', title: 'BSL Shaders', type: 'shader', iconUrl: null };

  it('adiciona, remove e persiste favoritos', () => {
    const service = TestBed.inject(FavoritesService);
    expect(service.count()).toBe(0);
    expect(service.toggle(fo)).toBe(true);
    expect(service.toggle(bsl)).toBe(true);
    expect(service.items().map((f) => f.id)).toEqual(['shader2', '1KVo5zza']);
    expect(service.isFavorite('shader2')).toBe(true);
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')).toHaveLength(2);
    expect(service.toggle(fo)).toBe(false);
    expect(service.isFavorite('1KVo5zza')).toBe(false);
  });

  it('restaura favoritos e ignora dados inválidos', () => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([fo]));
    expect(TestBed.inject(FavoritesService).count()).toBe(1);
    TestBed.resetTestingModule();
    localStorage.setItem(FAVORITES_KEY, '{quebrado');
    expect(TestBed.inject(FavoritesService).count()).toBe(0);
  });

  it('remove um favorito e limpa tudo', () => {
    const service = TestBed.inject(FavoritesService);
    service.toggle(fo);
    service.toggle(bsl);
    service.remove('shader2');
    expect(service.items().map((f) => f.id)).toEqual(['1KVo5zza']);
    service.clear();
    expect(service.count()).toBe(0);
  });
});
