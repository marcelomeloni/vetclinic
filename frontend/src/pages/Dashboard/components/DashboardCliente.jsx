import { useState, useEffect } from 'react'
import { 
  PawPrint, CalendarClock, Calendar, Clock, 
  Stethoscope, Activity, Info 
} from 'lucide-react'
import { getMeusPets, getMinhasConsultas } from '../../../services/clientService'
import styles from '../Dashboard.module.css'

function DashboardCliente() {
  const [pets, setPets] = useState([])
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function carregar() {
      try {
        const [petsData, consultasData] = await Promise.all([
          getMeusPets(),
          getMinhasConsultas('agendada'),
        ])
        
        setPets(Array.isArray(petsData) ? petsData : [])
        // Pega apenas as 3 consultas mais próximas
        setConsultas(Array.isArray(consultasData) ? consultasData.slice(0, 3) : [])
      } catch (err) {
        console.error("Erro ao carregar dados do cliente:", err)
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
        <p>Buscando as informações dos seus pets...</p>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      {/* ── Cards de Resumo ── */}
      <section className={styles.estatisticasGrid}>
        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#8b5cf6', backgroundColor: '#ede9fe' }}>
            <PawPrint size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{pets.length}</span>
            <span className={styles.statLabel}>{pets.length === 1 ? 'Meu Animal' : 'Meus Animais'}</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={styles.statIconWrapper} style={{ color: '#10b981', backgroundColor: '#d1fae5' }}>
            <CalendarClock size={24} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statValor}>{consultas.length}</span>
            <span className={styles.statLabel}>Próximos Agendamentos</span>
          </div>
        </article>
      </section>

      {/* ── Meus Pets ── */}
      <section className={styles.secao}>
        <header className={styles.secaoHeader}>
          <h2 className={styles.secaoTitulo}>Meus Animais</h2>
        </header>
        
        {pets.length === 0 ? (
          <div className={styles.emptyAgenda}>
            <div className={styles.emptyAgendaIcon}>
              <PawPrint size={40} />
            </div>
            <h3>Nenhum pet cadastrado</h3>
            <p>Entre em contato com a secretaria para registrar seus animais de estimação.</p>
          </div>
        ) : (
          <div className={styles.petGrid}>
            {pets.map(animal => (
              <div key={animal.id} className={styles.petCard}>
                <div className={styles.petCardAvatar}>
                  <PawPrint size={24} />
                </div>
                <div className={styles.petCardInfo}>
                  <strong>{animal.nome_animal}</strong>
                  <span>{animal.especie?.nom_esp || 'Espécie não informada'}</span>
                </div>
                <div className={styles.petCardTags}>
                  {animal.sexo_animal && (
                    <span className={styles.petTag}>
                      {animal.sexo_animal === 'M' ? 'Macho' : 'Fêmea'}
                    </span>
                  )}
                  {animal.idade_animal && (
                    <span className={styles.petTag}>
                      {animal.idade_animal} {animal.idade_animal === 1 ? 'ano' : 'anos'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Próximos Agendamentos ── */}
      <section className={styles.secao}>
        <header className={styles.secaoHeader}>
          <h2 className={styles.secaoTitulo}>Próximas Consultas</h2>
        </header>

        {consultas.length === 0 ? (
          <div className={styles.emptyAgenda}>
            <div className={styles.emptyAgendaIcon}>
              <Calendar size={40} />
            </div>
            <h3>Tudo tranquilo por aqui</h3>
            <p>Você não tem consultas futuras agendadas.</p>
          </div>
        ) : (
          <div className={styles.listaAgenda}>
            {consultas.map(c => {
              const animal = c.tratamento?.animal
              const dt = new Date(c.dat_con)
              const dataFormatada = dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
              const horaFormatada = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

              return (
                <div key={c.id} className={styles.agendaItem}>
                  <div className={styles.agendaItemTempo}>
                    <Calendar size={16} />
                    <span className={styles.agendaItemHora}>{dataFormatada}</span>
                    <span className={styles.agendaItemSubTempo}>{horaFormatada}</span>
                  </div>
                  
                  <div className={styles.agendaItemDivisor}></div>
                  
                  <div className={styles.agendaItemConteudo}>
                    <div className={styles.agendaItemPrincipal}>
                      <div className={styles.petAvatar}>
                        <PawPrint size={16} />
                      </div>
                      <div className={styles.petInfo}>
                        <strong>{animal?.nome_animal || 'Animal não identificado'}</strong>
                        <span>Consulta Veterinária</span>
                      </div>
                    </div>
                    
                    <div className={styles.agendaItemDetalhes}>
                      <div className={styles.detalheBloco}>
                        <span className={styles.detalheLabel}><Stethoscope size={12} style={{display: 'inline', verticalAlign: 'middle', marginRight: '4px'}}/> Veterinário</span>
                        <span className={styles.detalheValor}>{c.veterinario?.nom_vet || 'A definir na clínica'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className={styles.agendaItemAcoes}>
                     <span className={`${styles.badge} ${styles.badge_emerald}`}>
                        <Clock size={14} />
                        Agendado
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

export default DashboardCliente