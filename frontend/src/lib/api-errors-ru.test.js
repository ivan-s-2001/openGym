import { describe, expect, it } from 'vitest'
import { russianApiError } from './api-errors-ru.js'
describe('Russian API errors', () => {
  it('uses stable codes', () => {
    expect(russianApiError({ code: 'bad-credentials', error: 'wrong name or password' })).toBe('Неверное имя, электронная почта или пароль.')
  })
  it('prioritizes the precise legacy message', () => {
    expect(russianApiError({ code: 'missing', error: 'name required' })).toBe('Введите имя.')
    expect(russianApiError({ code: 'disabled', error: 'enable the account first' })).toBe('Сначала включите аккаунт.')
  })
  it('preserves unknown messages for diagnostics', () => {
    expect(russianApiError({ error: 'unexpected server response' })).toBe(null)
    expect(russianApiError({ code: 'constructor' })).toBe(null)
    expect(russianApiError(null)).toBe(null)
  })
})
