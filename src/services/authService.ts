import { AxiosError } from 'axios'
import type { AuthSession, LoginCredentials, SignupData, User } from '../types/user'
import { STORAGE_KEYS } from '../config'
import { API_ENDPOINTS, api, extractApiErrorMessage } from './api'

interface AuthResponse {
  user: User
  token: string
}

export class SessionExpiredError extends Error {}

function storeSession(response: AuthResponse, remember = true): AuthSession {
  const session: AuthSession = response
  const storage = remember ? localStorage : sessionStorage
  const otherStorage = remember ? sessionStorage : localStorage
  otherStorage.removeItem(STORAGE_KEYS.session)
  storage.setItem(STORAGE_KEYS.session, JSON.stringify(session))
  return session
}

export function readStoredSession(): AuthSession | null {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.session) ??
      sessionStorage.getItem(STORAGE_KEYS.session)
    if (!raw) return null
    const session = JSON.parse(raw) as Partial<AuthSession>
    if (
      typeof session.token !== 'string' ||
      !session.user?.id ||
      !session.user.name ||
      !session.user.email
    ) {
      clearStoredSession()
      return null
    }
    return session as AuthSession
  } catch {
    clearStoredSession()
    return null
  }
}

export function clearStoredSession(): void {
  localStorage.removeItem(STORAGE_KEYS.session)
  sessionStorage.removeItem(STORAGE_KEYS.session)
}

export async function login(credentials: LoginCredentials): Promise<AuthSession> {
  try {
    const { data } = await api.post<AuthResponse>(API_ENDPOINTS.login, {
      email: credentials.email,
      password: credentials.password,
    })
    return storeSession(data, credentials.remember !== false)
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function signup(signupData: SignupData): Promise<AuthSession> {
  try {
    const { data } = await api.post<AuthResponse>(API_ENDPOINTS.register, signupData)
    return storeSession(data)
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export function updateStoredUser(session: AuthSession): void {
  const storage = localStorage.getItem(STORAGE_KEYS.session) !== null
    ? localStorage
    : sessionStorage
  storage.setItem(STORAGE_KEYS.session, JSON.stringify(session))
}

export async function getCurrentUser(): Promise<User> {
  try {
    const { data } = await api.get<User>(API_ENDPOINTS.currentUser)
    return data
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      throw new SessionExpiredError('Your session expired. Please sign in again.')
    }
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function updateProfile(profile: Pick<User, 'name' | 'email'>): Promise<User> {
  try {
    const { data } = await api.patch<User>(API_ENDPOINTS.profile, profile)
    return data
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function logout(): Promise<void> {
  const session = readStoredSession()
  try {
    await api.post(
      API_ENDPOINTS.logout,
      undefined,
      session ? { headers: { Authorization: `Bearer ${session.token}` } } : undefined,
    )
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}

export async function deleteAccount(): Promise<void> {
  try {
    await api.delete(API_ENDPOINTS.account)
  } catch (error) {
    throw new Error(extractApiErrorMessage(error))
  }
}
