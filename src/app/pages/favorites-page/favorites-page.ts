import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { normalize, typeLabel } from '../../utils/modrinth-utils';

@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.scss',
})
export class FavoritesPageComponent {
  readonly favorites = inject(FavoritesService);
  readonly typeLabel = typeLabel;
  readonly term = signal('');
  readonly typeFilter = signal('');

  readonly visible = computed(() => {
    const q = normalize(this.term());
    return this.favorites
      .items()
      .filter((f) => !this.typeFilter() || f.type === this.typeFilter())
      .filter((f) => !q || normalize(f.title).includes(q));
  });

  onSearch(event: Event): void {
    this.term.set((event.target as HTMLInputElement).value);
  }

  onType(event: Event): void {
    this.typeFilter.set((event.target as HTMLSelectElement).value);
  }

  hideBrokenImage(event: Event): void {
    (event.target as HTMLImageElement).style.visibility = 'hidden';
  }
}
