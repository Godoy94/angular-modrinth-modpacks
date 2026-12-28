import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Modrinth Modpacks — Galeria de modpacks e shaders de Minecraft',
    loadComponent: () =>
      import('./pages/gallery-page/gallery-page').then((m) => m.GalleryPageComponent),
  },
  {
    path: 'favoritos',
    title: 'Favoritos — Modrinth Modpacks',
    loadComponent: () =>
      import('./pages/favorites-page/favorites-page').then((m) => m.FavoritesPageComponent),
  },
  {
    path: 'projeto/:id',
    title: 'Ficha do projeto — Modrinth Modpacks',
    loadComponent: () =>
      import('./pages/project-page/project-page').then((m) => m.ProjectPageComponent),
  },
  { path: '**', redirectTo: '' },
];
