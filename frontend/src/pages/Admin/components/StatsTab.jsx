import { useState, useEffect } from 'react'
import { Users, PawPrint, Stethoscope, Calendar, ClipboardList, UserCheck } from 'lucide-react'
import { getStats, getAuditoria } from '../../../services/adminService'
import styles from './StatsTab.module.css'

function StatCard({ valor, label, Icone, cor }) {
  return (
    <div className={styles.card} style={{ '--cor': cor }}>
      <span className={styles.cardIcone}><Icone size={24} /></span>
      <span className={styles.cardValor}>{valor ?? '—'}</span>
      <span className={styles.cardLabel}>{label}</span>
    </div>
  )
}

function StatsTab() {
  const [stats, setStats] = useState(null)
  const [auditoria, setAuditoria] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getAuditoria()])
      .then(([s, a]) => { 
        setStats(s)
        setAuditoria(a) 
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className={styles.loading}>Carregando...</p>

  return (
    <div className={styles.wrapper}>
      <div className={styles.cards}>
        <StatCard valor={stats?.clientes}        label="Clientes"         Icone={Users}         cor="#2E7D52" />
        <StatCard valor={stats?.animais}         label="Animais"          Icone={PawPrint}      cor="#4CAF78" />
        <StatCard valor={stats?.veterinarios}    label="Veterinários"     Icone={Stethoscope}   cor="#1B5E35" />
        <StatCard valor={stats?.consultas_hoje}  label="Consultas hoje"   Icone={Calendar}      cor="#F9A825" />
        <StatCard valor={stats?.consultas_total} label="Consultas total"  Icone={ClipboardList} cor="#6B7F73" />
        <StatCard valor={stats?.users_ativos}    label="Usuários ativos"  Icone={UserCheck}     cor="#1565C0" />
      </div>

      {auditoria?.ultimas_consultas?.length > 0 && (
        <div className={styles.secao}>
          <h3 className={styles.secaoTitulo}>Últimas consultas registradas</h3>
          <div className={styles.lista}>
            {auditoria.ultimas_consultas.map(c => {
              const animal = c.tratamento?.animal
              const dt = new Date(c.dat_con).toLocaleString('pt-BR', { 
                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
              })
              
              return (
                <div key={c.id} className={styles.item}>
                  <span className={styles.itemIcon}>
                    <PawPrint size={20} />
                  </span>
                  <div className={styles.itemInfo}>
                    <strong>{animal?.nome_animal || '—'}</strong>
                    <span>Tutor: {animal?.cliente?.nom_cli || '—'} · {c.veterinario?.nom_vet || '—'}</span>
                  </div>
                  <div className={styles.itemDireita}>
                    <span className={`${styles.badge} ${styles[c.status]}`}>{c.status}</span>
                    <span className={styles.itemData}>{dt}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default StatsTab