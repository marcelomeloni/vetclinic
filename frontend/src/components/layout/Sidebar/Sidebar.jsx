import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  PawPrint,
  Stethoscope,
  Settings,
  Calendar,
  LogOut,
  UserCircle,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import styles from './Sidebar.module.css'

const menuPorPerfil = {
  secretaria: [
    { label: 'Dashboard',    rota: '/secretaria',             icon: LayoutDashboard },
    { label: 'Clientes',     rota: '/secretaria/clientes',    icon: Users },
    { label: 'Animais',      rota: '/secretaria/animais',     icon: PawPrint },
    { label: 'Veterinários', rota: '/secretaria/veterinarios',icon: Stethoscope },
    { label: 'Espécies',     rota: '/secretaria/especies',    icon: Settings },
    { label: 'Agendamentos', rota: '/secretaria/agendamentos',icon: Calendar },
  ],
  veterinario: [
    { label: 'Dashboard', rota: '/veterinario',          icon: LayoutDashboard },
    { label: 'Consultas', rota: '/veterinario/consultas',icon: Stethoscope },
  ],
  cliente: [
    { label: 'Dashboard',    rota: '/cliente',                     icon: LayoutDashboard },
    { label: 'Meus Animais', rota: '/cliente/meus-animais',        icon: PawPrint },
    { label: 'Agendamentos', rota: '/cliente/meus-agendamentos',   icon: Calendar },
    { label: 'Meu Perfil',   rota: '/cliente/meu-perfil',          icon: UserCircle },
  ],
  admin: [
    { label: 'Painel Admin',  rota: '/admin',                       icon: ShieldCheck },
    { label: 'Dashboard',     rota: '/secretaria',                  icon: LayoutDashboard },
    { label: 'Clientes',      rota: '/secretaria/clientes',         icon: Users },
    { label: 'Animais',       rota: '/secretaria/animais',          icon: PawPrint },
    { label: 'Veterinários',  rota: '/secretaria/veterinarios',     icon: Stethoscope },
    { label: 'Espécies',      rota: '/secretaria/especies',         icon: Settings },
    { label: 'Agendamentos',  rota: '/secretaria/agendamentos',     icon: Calendar },
  ],
}

const labelPerfil = {
  secretaria:  'Secretária',
  veterinario: 'Veterinário',
  cliente:     'Cliente',
  admin:       'Administrador',
}

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const role = user?.role || ''
  const menu = menuPorPerfil[role] || []

  const handleSair = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={styles.sidebar}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <PawPrint size={28} className={styles.logoIcon} />
          <span className={styles.logoTexto}>VetClinic</span>
        </div>
        <div className={`${styles.perfilBadge} ${styles[role]}`}>
          {labelPerfil[role] || role}
        </div>
      </header>

      <nav className={styles.nav}>
        {menu.map((item) => (
          <NavLink
            key={item.rota}
            to={item.rota}
            end={item.rota.split('/').length <= 2}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.navItemAtivo : ''}`
            }
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <footer className={styles.footer}>
        <div className={styles.userCard}>
          <div className={`${styles.avatar} ${styles[role]}`}>
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className={styles.userData}>
            <p className={styles.userName}>{user?.username}</p>
            <button className={styles.sairBtn} onClick={handleSair}>
              <LogOut size={14} />
              Sair
            </button>
          </div>
        </div>
      </footer>
    </aside>
  )
}

export default Sidebar