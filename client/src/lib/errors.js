const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/**
 * The message to show a person for a failed request.
 * The API always answers errors as `{ success: false, message, errors? }`.
 */
export function getErrorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.';
  // Errors thrown by our own code (not by Axios) already carry a message written for people.
  if (error?.message && !error.isAxiosError) return error.message;
  return DEFAULT_MESSAGE;
}

/** True for a 4xx answer: the request itself is wrong, so sending it again will not help. */
export function isClientError(error) {
  const status = error?.response?.status;
  return status >= 400 && status < 500;
}

/**
 * Shows a failed submission inside a React Hook Form:
 * per-field messages from the server go under their inputs, and the general
 * message goes to `errors.root.server` (rendered by <FormError />).
 */
export function applyServerErrors(error, setError) {
  const fieldErrors = error?.response?.data?.errors ?? [];
  fieldErrors.forEach(({ field, message }) => setError(field, { type: 'server', message }));

  setError('root.server', { type: 'server', message: getErrorMessage(error) });
}
