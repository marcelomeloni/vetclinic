import { createContext, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login as loginService, logout as logoutService, getUser, isAuthenticated } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(getUser)
  const [loading, setLoading] = useState(false)
  const [erro, setErro]       = useState('')
  const navigate              = useNavigate()

  async function login(username, password) {
    setLoading(true)
    setErro('')
    try {
      const data = await loginService(username, password)
      setUser(data.user)
      const rotas = {
        admin:       '/admin',
        secretaria:  '/secretaria',
        veterinario: '/veterinario',
        cliente:     '/cliente',
      }
      navigate(rotas[data.user.role] || '/login')
    } catch (err) {
      setErro(err?.error || 'Usuário ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setUser(null)
    logoutService()
  }

  return (
    <AuthContext.Provider value={{
      user, loading, erro, login, logout,
      autenticado:   isAuthenticated(),
      isCliente:     user?.role === 'cliente',
      isSecretaria:  user?.role === 'secretaria',
      isVeterinario: user?.role === 'veterinario',
      isAdmin:       user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}