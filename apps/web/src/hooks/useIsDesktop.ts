import { useMediaQuery } from './useMediaQuery';

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px) and (min-height: 600px)';

export function useIsDesktop(): boolean {
  return useMediaQuery(DESKTOP_MEDIA_QUERY);
}
