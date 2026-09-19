import { useQuery } from '@tanstack/react-query'
import { health } from '@/api/endpoints'
import { Notice } from './Notice'

export function HealthBanner() {
  const state = useQuery({
    queryKey: ['health'],
    queryFn: health,
    retry: false,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })

  if (state.isError || state.data?.status === 'down') {
    return (
      <div className="px-4 pt-3">
        <Notice tone="danger">
          Справочная база недоступна — ответить сейчас не получится. Сообщите администратору сервиса.
        </Notice>
      </div>
    )
  }

  if (state.data?.status === 'degraded') {
    return (
      <div className="px-4 pt-3">
        <Notice tone="warn">Поиск работает в упрощённом режиме: результаты могут быть менее точными.</Notice>
      </div>
    )
  }

  return null
}
