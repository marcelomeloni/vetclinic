import { useAuth } from '../../context/AuthContext'
import DashboardSecretaria  from './components/DashboardSecretaria'
import DashboardVeterinario from './components/DashboardVeterinario'
import DashboardCliente     from './components/DashboardCliente'

function Dashboard() {
  const { user } = useAuth()

  if (user?.role === 'secretaria' || user?.role === 'admin') return <DashboardSecretaria />
  if (user?.role === 'veterinario') return <DashboardVeterinario />
  if (user?.role === 'cliente')     return <DashboardCliente />

  return null
}

export default Dashboard