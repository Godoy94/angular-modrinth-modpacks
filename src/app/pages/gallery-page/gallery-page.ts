import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { ProjectCard, ProjectType, SortIndex } from '../../models/modrinth.models';
import { FavoritesService } from '../../services/favorites.service';
import { ModrinthService } from '../../services/modrinth.service';
import {
  PAGE_SIZE,
  SORT_OPTIONS,
  categoryLabel,
  formatCompact,
  formatDate,
  formatNumber,
  isSortIndex,
  latestVersions,
  totalPages,
} from '../../utils/modrinth-utils';

@Component({
  selector: 'app-gallery-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './gallery-page.html',
  styleUrl: './gallery-page.scss',
})
export class GalleryPageComponent implements OnInit {
  private readonly api = inject(ModrinthService);
  private readonly destroyRef = inject(DestroyRef);
  readonly favorites = inject(FavoritesService);

  readonly sortOptions = SORT_OPTIONS;
  readonly pageSize = PAGE_SIZE;
  readonly formatNumber = formatNumber;
  readonly formatCompact = formatCompact;
  readonly formatDate = formatDate;
  readonly categoryLabel = categoryLabel;
  readonly latestVersions = latestVersions;

  readonly queryControl = new FormControl('', { nonNullable: true });
  readonly sortControl = new FormControl<SortIndex>('relevance', { nonNullable: true });

  readonly type = signal<ProjectType>('modpack');
  readonly items = signal<ProjectCard[]>([]);
  readonly total = signal(0);
  readonly offset = signal(0);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly query = signal('');
  readonly sort = signal<SortIndex>('relevance');

  private sub: Subscription | null = null;

  readonly page = computed(() => Math.floor(this.offset() / PAGE_SIZE) + 1);
  readonly pages = computed(() => totalPages(this.total()));
  readonly hasPrevious = computed(() => this.offset() > 0);
  readonly hasNext = computed(() => this.offset() + PAGE_SIZE < this.total());
  readonly typeName = computed(() => (this.type() === 'shader' ? 'shaders' : 'modpacks'));
  readonly downloadsOnPage = computed(() => this.items().reduce((acc, p) => acc + p.downloads, 0));
  readonly suggestions = computed(() =>
    this.type() === 'shader'
      ? ['complementary', 'bsl', 'realistic', 'vanilla']
      : ['optimization', 'cobblemon', 'adventure', 'create'],
  );

  ngOnInit(): void {
    this.queryControl.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        this.query.set(v);
        this.load(0);
      });
    this.sortControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => {
      this.sort.set(isSortIndex(v) ? v : 'relevance');
      this.load(0);
    });
    this.load(0);
  }

  load(offset = this.offset()): void {
    this.loading.set(true);
    this.error.set(null);
    this.sub?.unsubscribe();
    this.sub = this.api
      .search({ type: this.type(), query: this.query(), sort: this.sort(), offset })
      .subscribe({
        next: (result) => {
          this.items.set(result.items);
          this.total.set(result.total);
          this.offset.set(offset);
          this.loading.set(false);
        },
        error: () => {
          this.items.set([]);
          this.loading.set(false);
          this.error.set(
            'Não foi possível consultar o Modrinth agora. Verifique sua conexão e tente novamente.',
          );
        },
      });
  }

  setType(type: ProjectType): void {
    if (this.type() === type) return;
    this.type.set(type);
    this.load(0);
  }

  nextPage(): void {
    if (this.hasNext()) this.load(this.offset() + PAGE_SIZE);
  }

  previousPage(): void {
    if (this.hasPrevious()) this.load(Math.max(0, this.offset() - PAGE_SIZE));
  }

  useSuggestion(term: string): void {
    this.queryControl.setValue(term);
  }

  toggleFavorite(p: ProjectCard): void {
    this.favorites.toggle({
      id: p.id,
      slug: p.slug,
      title: p.title,
      type: p.type,
      iconUrl: p.iconUrl,
    });
  }

  hideBrokenImage(event: Event): void {
    (event.target as HTMLImageElement).style.visibility = 'hidden';
  }
}
