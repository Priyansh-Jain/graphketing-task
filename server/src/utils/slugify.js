/**
 * Turns a name into a URL-friendly slug.
 * @example slugify('Home & Kitchen') // 'home-and-kitchen'
 */
export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .toLowerCase()
    .replace(/['’]/g, '') // "women's" becomes "womens", not "women-s"
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
