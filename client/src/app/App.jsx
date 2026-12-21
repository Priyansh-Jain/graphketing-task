import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import { PageLoader } from '@/components/ui/Spinner';
import { useRestoreSession } from '@/features/auth/hooks';
import { queryClient } from '@/lib/queryClient';
import { selectIsRestoring, useAuthStore } from '@/stores/authStore';
import { AppRoutes } from './AppRoutes';
import { ErrorBoundary } from './ErrorBoundary';

/** Opt in to React Router 7 behaviour now, so a later upgrade changes nothing. */
const ROUTER_V7_BEHAVIOUR = { v7_startTransition: true, v7_relativeSplatPath: true };

/** The root of the app: global providers around the routes. */
export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter future={ROUTER_V7_BEHAVIOUR}>
          <SessionGate>
            <AppRoutes />
          </SessionGate>
        </BrowserRouter>
        <Toaster position="top-center" toastOptions={{ duration: 4000 }} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

/**
 * Holds back the routes until we know whether the visitor is signed in.
 * Without it, reloading a protected page would bounce a signed-in user to /login.
 */
function SessionGate({ children }) {
  useRestoreSession();
  const isRestoring = useAuthStore(selectIsRestoring);

  return isRestoring ? <PageLoader /> : children;
}
