import { getLang } from './i18n-core.js'
import it from '../admin-locales/it.js'
import ru from '../admin-locales/ru.js'

const packs = { it, ru }

export function adminT(source, ...args) {
  const pack = packs[getLang()]
  let value = pack && Object.hasOwn(pack, source) ? pack[source] : source
  for (let i = 0; i < args.length; i++) value = value.replaceAll('{' + i + '}', () => String(args[i]))
  return value
}
