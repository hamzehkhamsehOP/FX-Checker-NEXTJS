export function isAbortError(error) {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function errorMessage(error) {
  return error instanceof Error ? error.message : 'Something went wrong';
}

export async function fetchJson(url, signal) {
  const res = await fetch(url, { signal });

  let body = null;
  try {
    body = await res.json();
  } catch (error) {
    if (isAbortError(error)) throw error;
  }

  if (!res.ok) {
    const message = typeof body?.error === 'string' ? body.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  if (body === null) throw new Error('Invalid response from server');

  return body;
}

