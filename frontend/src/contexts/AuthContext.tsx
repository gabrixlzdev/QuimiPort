import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { jwtDecode } from 'jwt-decode'
import { loginDespachante, loginOperador } from '../services/auth.service'
import { AUTH_TOKEN_KEY } from '../services/apiClient'
import type {
  JwtPayload,
  LoginCredentialsDto,
  PerfilUsuario,
  UserSession,
} from '../types/auth.types'

type PerfilLogin = Exclude<PerfilUsuario, 'ADMINISTRADOR'>

interface AuthContextValue {
  user: UserSession | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (
    credentials: LoginCredentialsDto,
    perfil: PerfilLogin,
  ) => Promise<void>
  logout: () => void
  hasRole: (allowedRoles: PerfilUsuario[]) => boolean
}

const PERFIS_USUARIO: readonly PerfilUsuario[] = [
  'ADMINISTRADOR',
  'OPERADOR',
  'DESPACHANTE',
]

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function decodeSession(token: string): UserSession {
  const payload = jwtDecode<JwtPayload>(token)

  if (
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.login !== 'string' ||
    payload.login.length === 0 ||
    !PERFIS_USUARIO.includes(payload.perfil) ||
    typeof payload.iat !== 'number' ||
    !Number.isFinite(payload.iat) ||
    typeof payload.exp !== 'number' ||
    !Number.isFinite(payload.exp) ||
    payload.exp * 1000 <= Date.now()
  ) {
    throw new Error('Token inválido ou expirado.')
  }

  return {
    id: payload.sub,
    login: payload.login,
    perfil: payload.perfil,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true

    void Promise.resolve().then(() => {
      if (!active) {
        return
      }

      const storedToken = localStorage.getItem(AUTH_TOKEN_KEY)

      if (storedToken) {
        try {
          const restoredUser = decodeSession(storedToken)
          setToken(storedToken)
          setUser(restoredUser)
        } catch {
          localStorage.removeItem(AUTH_TOKEN_KEY)
          setToken(null)
          setUser(null)
        }
      }

      setIsLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => logout()

    window.addEventListener('quimiport:unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener('quimiport:unauthorized', handleUnauthorized)
    }
  }, [logout])

  const login = useCallback(
    async (credentials: LoginCredentialsDto, perfil: PerfilLogin) => {
      const response =
        perfil === 'OPERADOR'
          ? await loginOperador(credentials)
          : await loginDespachante(credentials)
      const receivedToken = response.accessToken

      if (typeof receivedToken !== 'string' || receivedToken.length === 0) {
        throw new Error('A resposta de autenticação não contém um token.')
      }

      const authenticatedUser = decodeSession(receivedToken)

      if (authenticatedUser.perfil !== perfil) {
        throw new Error('O perfil do token não corresponde ao perfil escolhido.')
      }

      localStorage.setItem(AUTH_TOKEN_KEY, receivedToken)
      setToken(receivedToken)
      setUser(authenticatedUser)
    },
    [],
  )

  const hasRole = useCallback(
    (allowedRoles: PerfilUsuario[]) =>
      user !== null && allowedRoles.includes(user.perfil),
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: token !== null && user !== null,
      isLoading,
      login,
      logout,
      hasRole,
    }),
    [hasRole, isLoading, login, logout, token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// This hook is intentionally exported alongside the provider for the existing app API.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  }

  return context
}
