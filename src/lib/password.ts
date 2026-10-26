export const minPasswordLength = 10
export const maxPasswordBytes = 72

export function newPasswordProblem(current: string, next: string, repeat: string): string | null {
  if (next.length < minPasswordLength) return `Новый пароль короче ${minPasswordLength} символов.`
  if (new TextEncoder().encode(next).length > maxPasswordBytes) return 'Новый пароль слишком длинный.'
  if (next !== repeat) return 'Пароли не совпадают.'
  if (next === current) return 'Новый пароль совпадает с текущим.'
  return null
}
