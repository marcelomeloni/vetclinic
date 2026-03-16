import { useState } from 'react'
import { BarChart3, Users } from 'lucide-react'
import UsersTab from './components/UsersTab'
import StatsTab from './components/StatsTab'
import styles from './AdminPage.module.css'

const tabs = [
  { id: 'stats', label: ' Visão Geral', icon: BarChart3 },
  { id: 'users', label: ' Usuários', icon: Users },
]

function AdminPage() {
  const [abaAtiva, setAbaAtiva] = useState('stats')

  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        {tabs.map(tab => {
          const Icon = tab.icon
          
          return (
            <button
              key={tab.id}
              className={`${styles.tab} ${abaAtiva === tab.id ? styles.tabAtiva : ''}`}
              onClick={() => setAbaAtiva(tab.id)}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div className={styles.conteudo}>
        {abaAtiva === 'stats' && <StatsTab />}
        {abaAtiva === 'users' && <UsersTab />}
      </div>
    </div>
  )
}

export default AdminPage