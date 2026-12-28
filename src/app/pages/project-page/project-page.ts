import { Location } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProjectDetail } from '../../models/modrinth.models';
import { FavoritesService } from '../../services/favorites.service';
import { ModrinthService } from '../../services/modrinth.service';
import {
  categoryLabel,
  formatDate,
  formatNumber,
  latestVersions,
  typeLabel,
} from '../../utils/modrinth-utils';

@Component({
  selector: 'app-project-page',
  imports: [RouterLink],
  templateUrl: './project-page.html',
  styleUrl: './project-page.scss',
})
export class ProjectPageComponent {
  private readonly api = inject(ModrinthService);
  private readonly location = inject(Location);
  readonly favorites = inject(FavoritesService);

  /** Vem do parâmetro de rota :id (withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly formatNumber = formatNumber;
  readonly formatDate = formatDate;
  readonly categoryLabel = categoryLabel;
  readonly typeLabel = typeLabel;
  readonly latestVersions = latestVersions;

  readonly project = signal<ProjectDetail | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly showAllVersions = signal(false);

  private sub: Subscription | null = null;

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) this.load(id);
    });
  }

  load(id = this.id()): void {
    this.loading.set(true);
    this.error.set(null);
    this.project.set(null);
    this.showAllVersions.set(false);
    this.sub?.unsubscribe();
    this.sub = this.api.project(id).subscribe({
      next: (p) => {
        this.project.set(p);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(
          'Não foi possível carregar este projeto. Ele pode não existir ou o Modrinth está indisponível.',
        );
      },
    });
  }

  toggleFavorite(p: ProjectDetail): void {
    this.favorites.toggle({
      id: p.id,
      slug: p.slug,
      title: p.title,
      type: p.type,
      iconUrl: p.iconUrl,
    });
  }

  back(): void {
    this.location.back();
  }

  hideBrokenImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }
}
