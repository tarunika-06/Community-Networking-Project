import { useCallback, useEffect, useRef, useState } from 'react';
import { get } from './api';

/** Generic async-data hook. Returns { data, loading, error, reload }. */
export function useAsync(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fnRef.current();
      setData(res);
      return res;
    } catch (e) {
      setError(e);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps]);

  return { data, loading, error, reload: run };
}

export const usePublicEvents = () => useAsync(() => get('/api/events/discover'), []);
export const usePublicCommunities = () => useAsync(() => get('/api/communities/discover'), []);
export const useFeed = () => useAsync(() => get('/api/feed'), []);

/* ------------------------- member directory ------------------------- */

const memberCache = new Map();
let inflight = null;

async function ensureMembers(ids) {
  const missing = [...new Set(ids)].filter((id) => !memberCache.has(Number(id))).map(Number);
  if (!missing.length) return;
  if (!inflight) {
    inflight = get(`/api/members?ids=${missing.join(',')}`)
      .then((list) => {
        (list || []).forEach((m) => memberCache.set(Number(m.id), m));
      })
      .catch(() => {})
      .finally(() => {
        inflight = null;
      });
  }
  await inflight;
}

/**
 * Resolves member ids to display records { id, name, role }, fetching
 * missing ones in one public request. Safe to call repeatedly.
 */
export async function resolveMembers(ids) {
  await ensureMembers(ids || []);
  return [...(ids || [])].map((id) => memberCache.get(Number(id))).filter(Boolean);
}

export function memberOf(id) {
  return memberCache.get(Number(id));
}

/** Loads members for the given ids and re-renders once available. */
export function useMembers(ids) {
  const [version, setVersion] = useState(0);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    let cancelled = false;
    resolveMembers(ids).then((list) => {
      if (!cancelled) {
        setRecords(list);
        setVersion((v) => v + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(ids || [])]); // eslint-disable-line react-hooks/exhaustive-deps

  return { records, version };
}
