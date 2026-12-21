import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Toaster } from 'react-hot-toast';
import { MemoryRouter } from 'react-router-dom';

/**
 * Renders a component the way the app does: inside the router, with React
 * Query and toasts. Every test gets its own empty cache.
 *
 * @param {React.ReactElement} ui
 * @param {{ route?: string }} [options] The URL the component is rendered at
 */
export function renderWithProviders(ui, { route = '/' } = {}) {
  const queryClient = new QueryClient({
    // No retries: a failing request should fail the test straight away.
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={[route]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        {ui}
      </MemoryRouter>
      <Toaster />
    </QueryClientProvider>,
  );
}
