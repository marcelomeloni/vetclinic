import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Uso: <PrivateRoute roles={['secretaria', 'admin']} />
 * Se não autenticado → /login
 * Se role não permitida → /login
 */
function PrivateRoute({ children, roles = [] }) {
  const { autenticado, user } = useAuth()

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default PrivateRoute