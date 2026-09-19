import { createContext, useContext } from 'react'
import type { User } from '@/api/types'

export interface AuthState {
  user: User | null
  loading: boolean
  failed: boolean
  retry: () => void
  signOut: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const state = useContext(AuthContext)
  if (!state) throw new Error('auth context is missing')
  return state
}
