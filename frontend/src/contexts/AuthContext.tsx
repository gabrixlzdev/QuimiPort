import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { jwtDecode } from 'jwt-decode'
import { AUTH_TOKEN_KEY, apiClient } from '../services/apiClient'
import type {
  AuthUser,
  LoginCredentials,
  LoginResponse,
  UserRole,
} from '../types/auth.types'

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  role: UserRole | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
  hasRole: (allowedRoles: UserRole[]) => boolean
}

interface DecodedToken {
  exp?: number
  sub?: string
  id?: string
  name?: string
  email?: string
  role?: string
  perfil?: string
  roles?: string[]
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function normalizeRole(value: unknown): UserRole | null {
  if (typeof value !== 'string') {
    return null
  }

  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[\s-]+/g, '_')

  if (normalized.includes('ADMIN')) return 'ADMINISTRADOR'
  if (normalized.includes('OPERADOR')) return 'OPERADOR'
  if (normalized.includes('DESPACHANTE')) return 'DESPACHANTE'

  return null
}

function getTokenRole(payload: DecodedToken): UserRole | null {
  if (payload.role) {
    return normalizeRole(payload.role)
  }

  if (payload.perfil) {
    return normalizeRole(payload.perfil)
  }

  if (payload.roles) {
    for (const role of payload.roles) {
      const normalized = normalizeRole(role)
      if (normalized) return normalized
    }
  }

  return null
}

function createUser(payload: DecodedToken, role: UserRole): AuthUser {
  return {
    id: payload.sub ?? payload.id,
    name: payload.name,
    email: payload.email,
    role,
  }
}

function restoreSession(): { token: string | null; user: AuthUser | null; role: UserRole | null } {
  const token = localStorage.getItem(AUTH_TOKEN_KEY)

  if (!token) {
    return { token: null, user: null, role: null }
  }

  try {
    const payload = jwtDecode<DecodedToken>(token)

    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      return { token: null, user: null, role: null }
    }

    const role = getTokenRole(payload)
    if (!role) {
      localStorage.removeItem(AUTH_TOKEN_KEY)
      return { token: null, user: null, role: null }
    }

    return { token, user: createUser(payload, role), role }
  } catch {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    return { token: null, user: null, role: null }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const restoredSession = restoreSession()
  const [token, setToken] = useState<string | null>(restoredSession.token)
  const [user, setUser] = useState<AuthUser | null>(restoredSession.user)
  const [role, setRole] = useState<UserRole | null>(restoredSession.role)
  const [isLoading] = useState(false)

  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken(null)
    setUser(null)
    setRole(null)
  }

  useEffect(() => {
    const handleUnauthorized = () => logout()

    window.addEventListener('quimiport:unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener('quimiport:unauthorized', handleUnauthorized)
    }
  }, [])

  const login = async (credentials: LoginCredentials) => {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials)
    const receivedToken =
      response.data.accessToken ??
      response.data.access_token ??
      response.data.token

    if (!receivedToken) {
      throw new Error('A resposta de autenticação não contém um token.')
    }

    const payload = jwtDecode<DecodedToken>(receivedToken)

    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      throw new Error('O token recebido está expirado.')
    }

    const receivedRole =
      response.data.user?.role ?? getTokenRole(payload)

    if (!receivedRole) {
      throw new Error('O usuário não possui um perfil válido.')
    }

    localStorage.setItem(AUTH_TOKEN_KEY, receivedToken)
    setToken(receivedToken)
    setRole(receivedRole)
    setUser(response.data.user ?? createUser(payload, receivedRole))
  }

  const hasRole = (allowedRoles: UserRole[]) =>
    role !== null && allowedRoles.includes(role)

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated: Boolean(token && user),
        isLoading,
        login,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  }

  return context
}
