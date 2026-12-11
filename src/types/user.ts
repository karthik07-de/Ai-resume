export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export type AuthSession = {
  user: User
  token: string
}

export interface LoginCredentials {
  email: string
  password: string
  remember?: boolean
}

export interface SignupData {
  name: string
  email: string
  password: string
}
