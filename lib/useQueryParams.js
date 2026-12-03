'use client';

import { useSearchParams } from 'next/navigation';

/** Native history updates integrate with Next navigation without scrolling or fetching the page again. */
export function useQueryParams() {
  const params = useSearchParams();
  const setParams = (next, { replace = false } = {}) => {
    const query = new URLSearchParams(next).toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history[replace ? 'replaceState' : 'pushState'](null, '', url);
  };
  return [params, setParams];
}
