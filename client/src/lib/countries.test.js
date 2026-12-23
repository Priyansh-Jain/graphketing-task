import { COUNTRIES, countryName } from './countries';

describe('COUNTRIES', () => {
  it('lists every country once, sorted by name', () => {
    const names = COUNTRIES.map((country) => country.name);

    expect(new Set(COUNTRIES.map((country) => country.code)).size).toBe(249);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});

describe('countryName', () => {
  it('turns a country code into the name of the country', () => {
    expect(countryName('US')).toBe('United States');
    expect(countryName('IN')).toBe('India');
  });

  it('returns text that is not a country code unchanged', () => {
    expect(countryName('Narnia')).toBe('Narnia');
  });
});
