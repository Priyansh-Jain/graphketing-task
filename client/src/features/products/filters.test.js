import { readFilters, toApiParams, writeFilters } from './filters';

const fromUrl = (query) => readFilters(new URLSearchParams(query));

describe('readFilters', () => {
  it('reads every filter from the query string', () => {
    const filters = fromUrl(
      'search=lamp&category=home-kitchen&minPrice=10&maxPrice=49.99&minRating=4&inStock=true&sort=price_asc&page=3',
    );

    expect(filters).toEqual({
      search: 'lamp',
      category: 'home-kitchen',
      minPrice: '10',
      maxPrice: '49.99',
      minRating: 4,
      inStock: true,
      sort: 'price_asc',
      page: 3,
    });
  });

  it('falls back to defaults for missing or hand-edited invalid values', () => {
    const filters = fromUrl('minPrice=cheap&minRating=9&sort=random&page=-2');

    expect(filters).toMatchObject({
      minPrice: '',
      minRating: 0,
      sort: 'newest',
      page: 1,
    });
  });
});

describe('writeFilters', () => {
  const write = (query, changes) => writeFilters(new URLSearchParams(query), changes).toString();

  it('adds a filter and keeps the others', () => {
    expect(write('search=lamp', { category: 'fashion' })).toBe('search=lamp&category=fashion');
  });

  it('goes back to the first page when a filter changes', () => {
    expect(write('search=lamp&page=3', { inStock: true })).toBe('search=lamp&inStock=true');
  });

  it('keeps the other filters when only the page changes', () => {
    expect(write('search=lamp', { page: 2 })).toBe('search=lamp&page=2');
  });

  it('removes a filter that is switched off, to keep the URL short', () => {
    expect(write('category=fashion&sort=rating', { category: '', sort: 'newest' })).toBe('');
  });
});

describe('toApiParams', () => {
  it('sends only the active filters, with prices converted to cents', () => {
    const params = toApiParams(fromUrl('search=lamp&minPrice=10&maxPrice=49.99'));

    expect(params).toEqual({
      page: 1,
      limit: 12,
      sort: 'newest',
      search: 'lamp',
      minPrice: 1000,
      maxPrice: 4999,
    });
  });
});
