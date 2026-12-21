/** Escapes user input so it can be used safely inside a regular expression. */
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
