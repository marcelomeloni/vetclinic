import { useLocation } from 'react-router-dom'
import { useAppContext } from '../../../context/AppContext'
import styles from './Header.module.css'

const nomesDasRotas = {
  '/secretaria':              'Dashboard',
  '/secretaria/clientes':     'Clientes',
  '/secretaria/animais':      'Animais',
  '/secretaria/veterinarios': 'Veterinários',
  '/secretaria/especies':     'Espécies',
  '/secretaria/agendamentos': 'Agendamentos',
  '/veterinario':             'Dashboard',
  '/veterinario/consultas':   'Consultas',
  '/cliente':                 'Dashboard',
  '/cliente/meus-animais':    'Meus Animais',
  '/cliente/meus-agendamentos': 'Meus Agendamentos',
  '/cliente/meu-perfil':      'Meu Perfil',
}

function Header() {
  const { pathname } = useLocation()
  const { perfil } = useAppContext()
  const titulo = nomesDasRotas[pathname] || 'VetClinic'

  return (
    <header className={styles.header}>
      <h1 className={styles.titulo}>{titulo}</h1>
      <div className={styles.perfil}>
        <span className={styles.perfilTexto}>{perfil}</span>
      </div>
    </header>
  )
}

export default Header