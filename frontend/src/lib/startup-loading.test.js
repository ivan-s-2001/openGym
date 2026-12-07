import { describe, expect, it, vi } from 'vitest'
import { sharedLoader, onceAsync, canPrefetch, prefetchSequential } from './startup-loading.js'

describe('startup loading', () => {
  it('shares in-flight and completed route imports', async () => {
    const load = vi.fn(async () => ({ default: 'View' }))
    const get = sharedLoader(load)
    const a = get()
    expect(get()).toBe(a)
    expect(await a).toEqual({ default: 'View' })
    expect(get()).toBe(a)
    expect(load).toHaveBeenCalledTimes(1)
  })
  it('allows another attempt after a failed speculative import', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce('view')
    const get = sharedLoader(load)
    await expect(get()).rejects.toThrow('offline')
    await expect(get()).resolves.toBe('view')
    expect(load).toHaveBeenCalledTimes(2)
  })
  it('runs bootstrap once, including effect replay', async () => {
    const once = onceAsync()
    const task = vi.fn(async () => 'ready')
    expect(once(task)).toBe(once(task))
    await once(task)
    await once(task)
    expect(task).toHaveBeenCalledTimes(1)
  })
  it('does not cache a failed bootstrap', async () => {
    const once = onceAsync()
    const task = vi.fn().mockRejectedValueOnce(new Error('failed')).mockResolvedValueOnce('ready')
    await expect(once(task)).rejects.toThrow('failed')
    await expect(once(task)).resolves.toBe('ready')
  })
  it('disables speculative work for constrained or hidden browsers', () => {
    expect(canPrefetch({ onLine: false }, {})).toBe(false)
    expect(canPrefetch({ connection: { saveData: true } }, {})).toBe(false)
    for (const effectiveType of ['slow-2g', '2g', '3g']) {
      expect(canPrefetch({ connection: { effectiveType } }, {})).toBe(false)
    }
    expect(canPrefetch({}, { visibilityState: 'hidden' })).toBe(false)
    expect(canPrefetch({}, { visibilityState: 'visible' })).toBe(true)
  })
  it('loads one route at a time and stops after cancellation', async () => {
    const controller = new AbortController()
    let release
    const first = vi.fn(() => new Promise(resolve => { release = resolve }))
    const second = vi.fn()
    const pending = prefetchSequential([first, second], { signal: controller.signal })
    expect(first).toHaveBeenCalledOnce()
    expect(second).not.toHaveBeenCalled()
    controller.abort()
    release()
    await pending
    expect(second).not.toHaveBeenCalled()
  })
  it('continues past a failed speculative load and checks policy each time', async () => {
    let allowed = true
    const first = vi.fn(async () => { throw new Error('offline') })
    const second = vi.fn(async () => { allowed = false })
    const third = vi.fn()
    await prefetchSequential([first, second, third], { allowed: () => allowed })
    expect(second).toHaveBeenCalledOnce()
    expect(third).not.toHaveBeenCalled()
  })
})
