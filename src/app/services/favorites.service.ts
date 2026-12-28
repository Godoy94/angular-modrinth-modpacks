import { Injectable, computed, signal } from '@angular/core';
import { FavoriteProject } from '../models/modrinth.models';
import { parseFavorites } from '../utils/modrinth-utils';

export const FAVORITES_KEY = 'modrinth-modpacks:favoritos';

function read(): FavoriteProject[] {
  try {
    return parseFavorites(localStorage.getItem(FAVORITES_KEY));
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly state = signal<FavoriteProject[]>(read());

  readonly items = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  isFavorite(id: string): boolean {
    return this.state().some((f) => f.id === id);
  }

  /** Adiciona ou remove dos favoritos. Retorna true se ficou favorito. */
  toggle(project: FavoriteProject): boolean {
    const exists = this.isFavorite(project.id);
    const next = exists
      ? this.state().filter((f) => f.id !== project.id)
      : [{ ...project }, ...this.state()];
    this.state.set(next);
    this.persist(next);
    return !exists;
  }

  remove(id: string): void {
    const next = this.state().filter((f) => f.id !== id);
    this.state.set(next);
    this.persist(next);
  }

  clear(): void {
    this.state.set([]);
    this.persist([]);
  }

  private persist(items: FavoriteProject[]): void {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
    } catch {
      // Armazenamento indisponível: mantém apenas em memória.
    }
  }
}
