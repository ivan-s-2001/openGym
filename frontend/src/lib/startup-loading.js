// Startup loading policies are framework-independent so they can be unit tested.
export function sharedLoader(load) {
  let pending
  return () => {
    if (!pending) {
      pending = Promise.resolve().then(load).catch(error => {
        pending = undefined
        throw error
      })
    }
    return pending
  }
}

// A completed bootstrap is not repeated by effect replay. A rejected one can be
// retried by an explicit caller; it is not treated as a successful boot.
export function onceAsync() {
  let pending
  return task => {
    if (!pending) {
      pending = Promise.resolve().then(task).catch(error => {
        pending = undefined
        throw error
      })
    }
    return pending
  }
}

export function canPrefetch(nav, doc) {
  if (nav?.onLine === false || doc?.visibilityState === 'hidden') return false
  const connection = nav?.connection
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType)
}

// Do not dispatch a burst of route imports. Imports already in flight cannot be
// aborted, but no further work starts after cancellation or a policy change.
export async function prefetchSequential(loaders, { signal, allowed = () => true } = {}) {
  for (const load of loaders) {
    if (signal?.aborted || !allowed()) return
    try { await load() } catch { /* a speculative import must not break navigation */ }
  }
}
