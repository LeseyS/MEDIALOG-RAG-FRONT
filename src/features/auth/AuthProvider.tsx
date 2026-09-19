import { useCallback, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { logout, me } from '@/api/endpoints'
import { isUnauthorized } from '@/lib/errors'
import type { User } from '@/api/types'
import { AuthContext } from './AuthContext'
import { authKey } from './keys'

async function currentUser(): Promise<User | null> {
  try {
    return await me()
  } catch (error) {
    if (isUnauthorized(error)) return null
    throw error
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useQueryClient()

  const session = useQuery({
    queryKey: authKey,
    queryFn: currentUser,
    retry: false,
    staleTime: Infinity,
  })

  const leaving = useMutation({
    mutationFn: logout,
    onSettled: () => {
      client.setQueryData(authKey, null)
      client.removeQueries({ queryKey: ['chat'] })
      client.removeQueries({ queryKey: ['history'] })
    },
  })

  const retry = useCallback(() => {
    void session.refetch()
  }, [session])

  const signOut = useCallback(() => {
    leaving.mutate()
  }, [leaving])

  const value = useMemo(
    () => ({
      user: session.data ?? null,
      loading: session.isPending,
      failed: session.isError,
      retry,
      signOut,
    }),
    [session.data, session.isPending, session.isError, retry, signOut],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
