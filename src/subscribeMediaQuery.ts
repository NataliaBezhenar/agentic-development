type Handler = (e: { matches: boolean }) => void

/**
 * Subscribes to a MediaQueryList `change` event. Uses addEventListener when available,
 * falls back to the legacy addListener (Safari < 14), and does nothing if neither exists.
 * Returns an unsubscribe that always uses the same API as the registration.
 */
export function subscribeToMediaQuery(mq: MediaQueryList, handler: Handler): () => void {
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }
  if (typeof mq.addListener === 'function') {
    mq.addListener(handler)
    return () => mq.removeListener(handler)
  }
  return () => {}
}
