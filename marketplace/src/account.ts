import { useState, useEffect } from 'react';
import { api } from './shop';
export function signOut() {
  sessionStorage.removeItem('authToken');
  sessionStorage.removeItem('authRole');
  sessionStorage.removeItem('dozyo.direct');
  location.replace('/auth');
}
export async function account(path: string, body?: object) {
  const response = await fetch(api + path, {
    signal: AbortSignal.timeout(12000),
    method: body ? 'PUT' : 'GET',
    headers: {
      Authorization: 'Bearer ' + sessionStorage.getItem('authToken'),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (response.status === 401) signOut();
  if (!response.ok) throw Error();
  return response.json();
}
export function useAccount<T>(path: string, parse: (data: unknown) => T) {
  const [data, set] = useState<T>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    account(path)
      .then(parse)
      .then((value) => {
        if (active) set(value);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [path, parse]);
  return { data, failed };
}
