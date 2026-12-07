// Stable server codes and exact legacy English messages. Never alter status or response data.
const byCode = {
  'bad-credentials': 'Неверное имя, электронная почта или пароль.',
  'missing': 'Заполните обязательные поля.',
  'invite': 'Недействительный код приглашения.',
  'disabled': 'Аккаунт отключён.',
  'name-taken': 'Это имя уже используется другим профилем.',
  'email-invalid': 'Введите корректный адрес электронной почты.',
  'email-taken': 'Этот адрес электронной почты уже используется.',
  'current-wrong': 'Неверный текущий пароль.',
  'current-required': 'Введите текущий пароль.',
  'passkey-required': 'Подтвердите действие с помощью ключа доступа.',
  'passkey': 'Не удалось проверить ключ доступа.',
  'unknown-credential': 'Ключ доступа не найден. Сначала создайте профиль.',
  'challenge-expired': 'Время ожидания истекло. Попробуйте ещё раз.',
  'last-way-in': 'Это единственный способ входа в профиль.',
  'reset-invalid': 'Код сброса неверен или просрочен.',
  'account-mismatch': 'Выполнен вход в другой аккаунт.',
  'not-synced': 'Данные этого профиля ещё не синхронизированы.',
  'confirm-name': 'Введите имя аккаунта для подтверждения.',
  'last-admin': 'Нельзя удалить последнего администратора, пока есть другие пользователи.',
  'busy': 'Сервер занят. Попробуйте чуть позже.',
}
const byMessage = {
  'not signed in': 'Войдите в аккаунт.',
  'name required': 'Введите имя.',
  'name and password required': 'Введите имя и пароль.',
  'name and code required': 'Введите имя и код.',
  'too many attempts, try again later': 'Слишком много попыток. Попробуйте позже.',
  'too many requests, try again later': 'Слишком много запросов. Попробуйте позже.',
  'slow down a little': 'Слишком много запросов. Попробуйте позже.',
  'credential already registered': 'Этот ключ доступа уже зарегистрирован.',
  'an admin sets their own password in Settings': 'Администратор меняет свой пароль в настройках.',
  'you cannot delete your own account': 'Нельзя удалить собственный аккаунт из панели администратора.',
  'this subscription belongs to another account': 'Эта подписка принадлежит другому аккаунту.',
  'enable the account first': 'Сначала включите аккаунт.',
  'you are signed in: add a passkey in Settings instead': 'Вы уже вошли. Добавьте ключ доступа в настройках.',
}
export function russianApiError(body) {
  if (!body || typeof body !== 'object') return null
  // Exact messages take precedence where the same code has different meanings.
  if (Object.hasOwn(byMessage, body.error)) return byMessage[body.error]
  if (Object.hasOwn(byCode, body.code)) return byCode[body.code]
  return null
}
