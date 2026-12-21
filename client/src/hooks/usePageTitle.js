import { useEffect } from 'react';

const SITE_NAME = 'Mini Store';

/** Sets the browser tab title, for example "Your cart · Mini Store". */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  }, [title]);
}
