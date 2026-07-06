export type Rol = 'lector' | 'bibliotecario' | 'administrador'
export type Subrol = 'alumno' | 'docente' | 'egresado' | null

export interface AuthUser {
  id: number | string
  rol: Rol
  subrol: Subrol
  nombre: string
  usuario?: string
  email?: string
}

export interface AuthState {
  token: string
  user: AuthUser
}

export function getAuth(): AuthState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem('uniarchive_auth')
    if (!raw) return null
    return JSON.parse(raw) as AuthState
  } catch {
    return null
  }
}

export function setAuth(state: AuthState) {
  localStorage.setItem('uniarchive_auth', JSON.stringify(state))
}

export function clearAuth() {
  localStorage.removeItem('uniarchive_auth')
}

export function authHeaders(): Record<string, string> {
  const auth = getAuth()
  if (!auth) return {}
  return { Authorization: `Bearer ${auth.token}` }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...authHeaders(),
    ...(options.headers as Record<string, string> | undefined),
  }
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || ''
  const url = `${baseUrl}/api${path}`
  const res = await fetch(url, { ...options, headers })
  if (!res.ok) {
    let msg = `Error ${res.status}`
    try {
      const body = await res.json()
      msg = body.message || body.error || msg
    } catch {
      // ignore
    }
    throw new Error(msg)
  }
  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) {
    return res.json() as Promise<T>
  }
  return res.text() as unknown as Promise<T>
}
