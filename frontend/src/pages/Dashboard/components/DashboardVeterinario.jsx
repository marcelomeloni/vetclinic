import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Stethoscope, Clock, CheckCircle2, PawPrint, 
  CalendarClock, Activity, XCircle, AlertTriangle 
} from 'lucide-react'
import { getAgendaDia } from '../../../services/veterinarioService'
import styles from '../Dashboard.module.css'

const statusConfig = {
  agendada:  { label: 'Aguardando', theme: 'emerald', Icon: Clock },
  realizada: { label: 'Realizada',  theme: 'slate',   Icon: CheckCircle2 },
  cancelada: { label: 'Cancelada',  theme: 'rose',    Icon: XCircle },
}

function DashboardVeterinario() {
  const navigate = useNavigate()
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    async function carregar() {
      try {
        const res = await getAgendaDia()
        // Ordena para garantir que a agenda está cronológica
        const consultasOrdenadas = (res.consultas || []).sort((a, b) => 
          new Date(a.dat_con) - new Date(b.dat_con)
        )
        setConsultas(consultasOrdenadas)
      } catch (err) {
        setErro(err?.error || 'Não foi possível carregar a agenda de hoje.')
      } finally {
        setLoading(false)
      }
    }
    carregar()
  }, [])

  const aguardando = consultas.filter(c => c.status === 'agendada').length
  const realizadas = consultas.filter(c => c.status === 'realizada').length

  if (loading) {
    return (
      <div className={styles.estadoCentral}>
        <div className={styles.spinner}></div>
        <p>Carregando sua agenda...</p>
      </div>
    )
  }

  if (erro) {
    return (
      <div className={styles.estadoCentral}>
        <AlertTriangle size={48} className={styles.erroIcon} />
        <p className={styles.erroTexto}>{erro}</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <section className={styles.estatisticasGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#0ea5e9', backgroundColor: '#e0f2fe' }}>
            <Stethoscope size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{consultas.length}</span>
            <span className={styles.statLabel}>Total Hoje</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#f59e0b', backgroundColor: '#fef3c7' }}>
            <Clock size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{aguardando}</span>
            <span className={styles.statLabel}>Aguardando Atendimento</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#10b981', backgroundColor: '#d1fae5' }}>
            <CheckCircle2 size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{realizadas}</span>
            <span className={styles.statLabel}>Atendimentos Realizados</span>
          </div>
        </article>
      </section>

      <section className={styles.secao}>
        <header className={styles.secaoHeader}>
          <h2 className={styles.secaoTitulo}>Consultas do Dia</h2>
          <span className={styles.secaoData}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
          </span>
        </header>

        {consultas.length === 0 ? (
          <div className={styles.emptyAgenda}>
            <div className={styles.emptyAgendaIcon}>
              <CalendarClock size={40} />
            </div>
            <h3>Dia Livre</h3>
            <p>Você não possui consultas agendadas para hoje.</p>
          </div>
        ) : (
          <div className={styles.listaAgenda}>
            {consultas.map(c => {
              const animal = c.tratamento?.animal
              const tutor = animal?.cliente
              const especie = animal?.especie
              const dataConsulta = new Date(c.dat_con)
              const hora = dataConsulta.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              
              const config = statusConfig[c.status] || { label: c.status, theme: 'slate', Icon: Activity }
              const StatusIcon = config.Icon
              
              const isPassado = dataConsulta < new Date() && c.status === 'agendada'

              return (
                <div 
                  key={c.id} 
                  className={`${styles.agendaItem} ${styles.agendaItemClickable} ${isPassado ? styles.agendaItemAtrasado : ''}`}
                  onClick={() => navigate(`/veterinario/consultas/${c.id}`)}
                  title="Clique para abrir o prontuário"
                >
                  <div className={styles.agendaItemTempo}>
                    <Clock size={16} />
                    <span className={styles.agendaItemHora}>{hora}</span>
                  </div>
                  
                  <div className={styles.agendaItemDivisor}></div>
                  
                  <div className={styles.agendaItemConteudo}>
                    <div className={styles.agendaItemPrincipal}>
                      <div className={styles.petAvatar}>
                        <PawPrint size={16} />
                      </div>
                      <div className={styles.petInfo}>
                        <strong>{animal?.nome_animal || '—'}</strong>
                        <span>{especie?.nom_esp || 'Sem espécie'}</span>
                      </div>
                    </div>
                    
                    <div className={styles.agendaItemDetalhes}>
                      <div className={styles.detalheBloco}>
                        <span className={styles.detalheLabel}>Tutor</span>
                        <span className={styles.detalheValor}>{tutor?.nom_cli || '—'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.agendaItemAcoes}>
                     <span className={`${styles.badge} ${styles[`badge_${config.theme}`]}`}>
                        <StatusIcon size={14} />
                        {config.label}
                      </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default DashboardVeterinario