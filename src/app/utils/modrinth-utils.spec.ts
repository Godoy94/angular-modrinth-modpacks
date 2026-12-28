import { projectFixture, searchFixture } from '../testing/modrinth-fixtures';
import {
  categoryLabel,
  colorToHex,
  formatCompact,
  formatDate,
  formatNumber,
  isLoader,
  isProjectType,
  isSortIndex,
  latestVersions,
  licenseLabel,
  mapHit,
  mapProject,
  mapSearch,
  markdownToText,
  normalize,
  parseFavorites,
  sideLabel,
  totalPages,
  typeLabel,
} from './modrinth-utils';

describe('modrinth-utils', () => {
  it('valida tipos de projeto e ordenações', () => {
    expect(isProjectType('modpack')).toBe(true);
    expect(isProjectType('shader')).toBe(true);
    expect(isProjectType('mod')).toBe(false);
    expect(isSortIndex('follows')).toBe(true);
    expect(isSortIndex('fulltext')).toBe(false);
    expect(typeLabel('shader')).toBe('Shader');
    expect(typeLabel('modpack')).toBe('Modpack');
    expect(typeLabel(undefined)).toBe('Projeto');
  });

  it('traduz categorias e identifica loaders', () => {
    expect(categoryLabel('optimization')).toBe('Otimização');
    expect(categoryLabel('kitchen_sink')).toBe('De tudo um pouco');
    expect(categoryLabel('some-new_category')).toBe('Some new category');
    expect(isLoader('fabric')).toBe(true);
    expect(isLoader('iris')).toBe(true);
    expect(isLoader('magic')).toBe(false);
  });

  it('formata licenças', () => {
    expect(licenseLabel('MIT')).toBe('MIT');
    expect(licenseLabel('LicenseRef-All-Rights-Reserved')).toBe('Todos os direitos reservados');
    expect(licenseLabel('LicenseRef-Custom-License')).toBe('Custom License');
    expect(licenseLabel(undefined)).toBe('Não informada');
  });

  it('converte cores numéricas em hexadecimal', () => {
    expect(colorToHex(13879726)).toBe('#d3c9ae');
    expect(colorToHex(255)).toBe('#0000ff');
    expect(colorToHex(null)).toBeNull();
  });

  it('mapeia resultados da busca', () => {
    const card = mapHit(searchFixture.hits![0]);
    expect(card.title).toBe('Fabulously Optimized');
    expect(card.author).toBe('Fabulously Optimized');
    expect(card.categories).toEqual(['lightweight', 'multiplayer', 'optimization']);
    expect(card.image).toBe('https://cdn.modrinth.com/featured.webp');
    expect(card.color).toBe('#d3c9ae');
    const shader = mapHit(searchFixture.hits![2]);
    expect(shader.license).toBe('Todos os direitos reservados');
    expect(shader.categories).toEqual(['fantasy']);
    const result = mapSearch(searchFixture);
    expect(result.items).toHaveLength(3);
    expect(result.total).toBe(19644);
    expect(mapSearch({}).items).toEqual([]);
    expect(mapSearch({ hits: [{ project_id: '' }] }).items).toEqual([]);
  });

  it('converte Markdown em texto simples', () => {
    const text = markdownToText(projectFixture.body);
    expect(text).toBe('Performance Faster thanks to Sodium and Lithium.');
    expect(markdownToText(null)).toBe('');
    expect(markdownToText('palavra '.repeat(300)).endsWith('…')).toBe(true);
  });

  it('mapeia a ficha do projeto', () => {
    const p = mapProject(projectFixture);
    expect(p.loaders).toEqual(['fabric']);
    expect(p.categories).toEqual(['lightweight', 'optimization']);
    expect(p.follows).toBe(5224);
    expect(p.licenseName).toBe('BSD 3-Clause License');
    expect(p.clientSide).toBe('Obrigatório');
    expect(p.serverSide).toBe('Não suportado');
    expect(p.links.map((l) => l.label)).toEqual(['Ver no Modrinth', 'Código-fonte']);
    expect(p.links[0].url).toBe('https://modrinth.com/modpack/fabulously-optimized');
    expect(p.gallery).toEqual(['https://cdn.modrinth.com/g1.webp']);
    expect(sideLabel(undefined)).toBe('Desconhecido');
    expect(sideLabel('optional')).toBe('Opcional');
  });

  it('lista versões recentes e pagina', () => {
    expect(latestVersions(['1.20', '1.21', '1.21.1'], 2)).toEqual(['1.21.1', '1.21']);
    expect(totalPages(19644)).toBe(819);
    expect(totalPages(0)).toBe(1);
  });

  it('formata números, datas e normaliza texto', () => {
    expect(formatNumber(20561336)).toBe('20.561.336');
    expect(formatNumber(null)).toBe('—');
    expect(formatCompact(20561336)).toMatch(/mi/);
    expect(formatCompact(undefined)).toBe('—');
    expect(formatDate('2026-12-27T12:00:00Z')).toBe('27/12/2026');
    expect(formatDate(null)).toBe('—');
    expect(formatDate('xx')).toBe('xx');
    expect(normalize('  Otimização ')).toBe('otimizacao');
  });

  it('lê favoritos ignorando dados inválidos', () => {
    expect(parseFavorites(null)).toEqual([]);
    expect(parseFavorites('{x')).toEqual([]);
    expect(parseFavorites('{}')).toEqual([]);
    expect(parseFavorites('[{"id":"a","title":"A"},{"id":1},null]')).toEqual([
      { id: 'a', slug: 'a', title: 'A', type: '', iconUrl: null },
    ]);
  });
});
