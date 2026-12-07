import { afterEach, describe, expect, it } from 'vitest'
import { _setLangState } from './i18n-core.js'
import { auditLine } from './audit.js'
import { adminT } from './admin-i18n.js'
import itPack from '../admin-locales/it.js'
import ruPack from '../admin-locales/ru.js'

afterEach(() => _setLangState('en', {}, null, null))

describe('admin locales', () => {
  it('uses Italian when selected and keeps the English fallback for unsupported languages', () => {
    _setLangState('it', {}, null, null)
    expect(adminT('Users')).toBe('Utenti')
    expect(adminT('{0} min ago', 4)).toBe('4 min fa')
    _setLangState('fr', {}, null, null)
    expect(adminT('Users')).toBe('Users')
  })

  it('preserves technical and unknown values', () => {
    _setLangState('it', {}, null, null)
    expect(adminT('COACH_DISABLED')).toBe('COACH_DISABLED')
    expect(adminT('Provider: {0}', 'fixture')).toBe('Provider: fixture')
  })
  it.each(['en', 'it', 'ru'])('inserts names literally in %s confirmations', lang => {
    _setLangState(lang, {}, null, null)
    for (const name of ['$&', '$`', "$'", '$$', 'Alice $& Bob']) {
      expect(adminT('Delete {0}?', name)).toBe(lang === 'it' ? `Eliminare ${name}?` : lang === 'ru' ? `Удалить пользователя ${name}?` : `Delete ${name}?`)
    }
  })

  it('translates the unnamed failed audit caller', () => {
    _setLangState('it', {}, null, null)
    expect(auditLine({ ev: 'auth.login.fail', ok: false }).sub).toBe('richiedente sconosciuto')
  })

})

describe('Russian administrative localization', () => {
  it('covers every existing admin key and preserves placeholders', () => {
    expect(Object.keys(ruPack).sort()).toEqual(Object.keys(itPack).sort())
    const placeholders = s => [...s.matchAll(/\{\d+\}/g)].map(m => m[0]).sort()
    for (const [source, translated] of Object.entries(ruPack)) {
      expect(typeof translated).toBe('string')
      if (source !== 's') expect(translated.trim(), source).not.toBe('')
      expect(placeholders(translated), source).toEqual(placeholders(source))
    }
  })
  it('uses Russian in the admin and keeps unknown technical values unchanged', () => {
    _setLangState('ru', {}, null, null)
    expect(adminT('Users')).toBe('Пользователи')
    expect(adminT('Invite codes')).toBe('Коды приглашений')
    expect(adminT('{0} min ago', 4)).toBe('4 мин назад')
    expect(adminT('COACH_DISABLED')).toBe('COACH_DISABLED')
    expect(auditLine({ ev: 'auth.login.fail', ok: false }).sub).toBe('неизвестный пользователь')
  })
})
