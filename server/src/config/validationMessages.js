import { z } from 'zod';

/**
 * One friendly wording for a missing value, wherever Zod is used.
 * Zod's own default reads "Invalid input: expected string, received undefined".
 * Messages written on a schema (`.min(2, 'Name must be ...')`) still win.
 */
z.config({
  customError: (issue) =>
    issue.code === 'invalid_type' && issue.input === undefined
      ? 'This field is required'
      : undefined,
});
