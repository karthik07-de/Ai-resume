import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { AuthSession, LoginCredentials, SignupData } from '../types/user'
import {
  clearStoredSession,
  getCurrentUser,
  login as loginAccount,
  logout as logoutAccount,
  readStoredSession,
  SessionExpiredError,
  signup as signupAccount,
  updateStoredUser,
} from '../services/authService'

interface AuthContextValue {
  session: AuthSession | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (credentials: LoginCredentials) => Promise<boolean>
  signup: (data: SignupData) => Promise<boolean>
  updateUser: (user: AuthSession['user']) => void
  logout: (revokeServerSession?: boolean) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize synchronously so a cold load of a protected route doesn't
  // redirect to /login before the stored session is restored.
  const [session, setSession] = useState<AuthSession | null>(() => readStoredSession())
  const [isLoading, setIsLoading] = useState(() => readStoredSession() !== null)
  const [error, setError] = useState<string | null>(null)
  const sessionToRestore = useRef(session)
  const restoreRequest = useRef<ReturnType<typeof getCurrentUser> | null>(null)

  useEffect(() => {
    const savedSession = sessionToRestore.current
    if (!savedSession) return
    let cancelled = false
    restoreRequest.current ??= getCurrentUser()
    restoreRequest.current
      .then((user) => {
        if (cancelled) return
        const restored = { ...savedSession, user }
        updateStoredUser(restored)
        setSession(restored)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        if (error instanceof SessionExpiredError) {
          console.info('The saved account session expired.')
        } else {
          console.error('Could not verify the saved account session.', error)
        }
        clearStoredSession()
        setSession(null)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true)
    setError(null)
    try {
      const next = await loginAccount(credentials)
      setSession(next)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed. Please try again.')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  const signup = useCallback(async (data: SignupData) => {
    setIsLoading(true)
    setError(null)
    try {
      const next = await signupAccount(data)
      setSession(next)
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed. Please try again.')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback((revokeServerSession = true) => {
    if (revokeServerSession) {
      void logoutAccount().catch((err: unknown) => {
        console.error('Could not revoke the server session during sign-out.', err)
      })
    }
    clearStoredSession()
    setSession(null)
  }, [])

  const updateUser = useCallback((user: AuthSession['user']) => {
    setSession((current) => {
      if (!current) return null
      const next = { ...current, user }
      updateStoredUser(next)
      return next
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      isLoading,
      error,
      login,
      signup,
      updateUser,
      logout,
    }),
    [session, isLoading, error, login, signup, updateUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
