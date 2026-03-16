import { useState, useEffect } from 'react'
import { 
  Users, PawPrint, Stethoscope, CalendarClock, 
  Activity, CheckCircle2, XCircle, Clock 
} from 'lucide-react'
import { getClientes, getAnimais, getVeterinarios, getAgendaDia } from '../../../services/secretarioService'
import styles from '../Dashboard.module.css'

const statusConfig = {
  agendada:  { label: 'Agendado',  theme: 'emerald', Icon: CalendarClock },
  realizada: { label: 'Realizado', theme: 'slate',   Icon: CheckCircle2 },
  cancelada: { label: 'Cancelado', theme: 'rose',    Icon: XCircle }
}

function DashboardSecretaria() {
  const [totais, setTotais] = useState({ clientes: 0, animais: 0, veterinarios: 0, consultas: 0 })
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function carregar() {
      try {
        const [clientesData, animaisData, vetsData, agendaData] = await Promise.all([
          getClientes(), getAnimais(), getVeterinarios(), getAgendaDia(),
        ])
        
        const consultasDoDia = agendaData.consultas || []
        
        setTotais({ 
          clientes: Array.isArray(clientesData) ? clientesData.length : 0, 
          animais: Array.isArray(animaisData) ? animaisData.length : 0, 
          veterinarios: Array.isArray(vetsData) ? vetsData.length : 0,
          consultas: consultasDoDia.length
        })
        
        setConsultas(consultasDoDia)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    carregar()
  }, [])

  if (loading) {
    return (
      <div className={styles.estadoCentral}>
        <div className={styles.spinner}></div>
        <p>Carregando informações do dashboard...</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <section className={styles.estatisticasGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#0ea5e9', backgroundColor: '#e0f2fe' }}>
            <Users size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{totais.clientes}</span>
            <span className={styles.statLabel}>Clientes Registrados</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#8b5cf6', backgroundColor: '#ede9fe' }}>
            <PawPrint size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{totais.animais}</span>
            <span className={styles.statLabel}>Animais Cadastrados</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#f59e0b', backgroundColor: '#fef3c7' }}>
            <Stethoscope size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{totais.veterinarios}</span>
            <span className={styles.statLabel}>Veterinários Ativos</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#10b981', backgroundColor: '#d1fae5' }}>
            <CalendarClock size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{totais.consultas}</span>
            <span className={styles.statLabel}>Consultas Hoje</span>
          </div>
        </article>
      </section>

      <section className={styles.secao}>
        <header className={styles.secaoHeader}>
          <h2 className={styles.secaoTitulo}>Agenda do Dia</h2>
          <span className={styles.secaoData}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
          </span>
        </header>

        {consultas.length === 0 ? (
          <div className={styles.emptyAgenda}>
            <div className={styles.emptyAgendaIcon}>
              <CalendarClock size={40} />
            </div>
            <h3>Agenda Livre</h3>
            <p>Não há consultas agendadas para o dia de hoje.</p>
          </div>
        ) : (
          <div className={styles.listaAgenda}>
            {consultas.map(c => {
              const animal = c.tratamento?.animal
              const tutor = animal?.cliente
              const dataConsulta = new Date(c.dat_con)
              const hora = dataConsulta.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              
              const config = statusConfig[c.status] || { label: c.status, theme: 'slate', Icon: Activity }
              const StatusIcon = config.Icon

              // Lógica simples para ver se a consulta já passou ou é a próxima
              const isPassado = dataConsulta < new Date() && c.status === 'agendada'

              return (
                <div key={c.id} className={`${styles.agendaItem} ${isPassado ? styles.agendaItemAtrasado : ''}`}>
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
                        <strong>{animal?.nome_animal || 'Animal não identificado'}</strong>
                        <span>{animal?.especie?.nom_esp || 'Espécie não informada'}</span>
                      </div>
                    </div>
                    
                    <div className={styles.agendaItemDetalhes}>
                      <div className={styles.detalheBloco}>
                        <span className={styles.detalheLabel}>Tutor</span>
                        <span className={styles.detalheValor}>{tutor?.nom_cli || '—'}</span>
                      </div>
                      <div className={styles.detalheBloco}>
                        <span className={styles.detalheLabel}>Veterinário</span>
                        <span className={styles.detalheValor}>{c.veterinario?.nom_vet || 'A definir'}</span>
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

export default DashboardSecretaria