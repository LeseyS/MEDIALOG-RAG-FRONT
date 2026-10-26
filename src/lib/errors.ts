import { ApiError, NetworkError } from '@/api/client'

const byCode: Record<string, string> = {
  'empty query': 'Вопрос пустой — напишите, что нужно найти.',
  'malformed json': 'Не удалось отправить вопрос. Попробуйте ещё раз.',
  'top_k is above the candidate limit': 'Запрошено слишком много разделов.',
  'invalid image id': 'Картинка недоступна.',
  'invalid query id': 'Не удалось привязать оценку к вопросу.',
  'query not found': 'Вопрос не найден.',
  'comment is too long': 'Комментарий слишком длинный — уложитесь в две тысячи символов.',
  'image not found': 'Картинка не найдена.',
  'page not found': 'Страница справки не найдена.',
  'search failed': 'Справочная база недоступна. Сообщите администратору.',
  'image lookup failed': 'Справочная база недоступна. Сообщите администратору.',
  'invalid credentials': 'Неверная почта или пароль.',
  'password too short': 'Пароль слишком короткий — нужно не меньше десяти символов.',
  'password too long': 'Пароль слишком длинный.',
  'query too long': 'Вопрос слишком длинный — сократите до двух тысяч символов.',
  'top_k is above the llm section limit': 'Запрошено слишком много разделов.',
  'request body too large': 'Запрос слишком большой.',
  'too many attempts': 'Слишком много попыток входа. Подождите минуту.',
  unauthorized: 'Сессия закончилась, войдите заново.',
}

const byStatus: Record<number, string> = {
  400: 'Не удалось обработать запрос.',
  401: 'Сессия закончилась, войдите заново.',
  403: 'Доступ закрыт.',
  404: 'Ничего не найдено.',
  429: 'Слишком много запросов. Подождите немного.',
  500: 'Сервис недоступен. Сообщите администратору.',
  502: 'Сервис недоступен. Сообщите администратору.',
  503: 'Сервис недоступен. Сообщите администратору.',
}

export function humanMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return 'Нет связи с сервером. Проверьте сеть и повторите.'
  }

  if (error instanceof ApiError) {
    return byCode[error.code] ?? byStatus[error.status] ?? 'Что-то пошло не так. Попробуйте ещё раз.'
  }

  return 'Что-то пошло не так. Попробуйте ещё раз.'
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}
