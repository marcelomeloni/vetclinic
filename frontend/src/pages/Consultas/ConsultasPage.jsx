import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Calendar, Clock, PawPrint, User, Phone, 
  FileText, CheckCircle2, XCircle, AlertTriangle, ChevronRight, Activity
} from 'lucide-react'
import { getAgendaDia } from '../../services/veterinarioService'
import styles from './ConsultasPage.module.css'

const statusConfig = {
  agendada:  { label: 'Aguardando', theme: 'emerald', Icon: Clock },
  realizada: { label: 'Realizada',  theme: 'slate',   Icon: CheckCircle2 },
  cancelada: { label: 'Cancelada',  theme: 'rose',    Icon: XCircle },
}

function ConsultasPage() {
  const navigate = useNavigate()
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [dataSelecionada, setDataSelecionada] = useState(
    new Date().toISOString().split('T')[0]
  )

  useEffect(() => {
    async function carregar() {
      setLoading(true)
      setErro('')
      try {
        const res = await getAgendaDia(dataSelecionada)
        // Ordenar as consultas por horário
        const consultasOrdenadas = (res.consultas || []).sort((a, b) => 
          new Date(a.dat_con) - new Date(b.dat_con)
        )
        setConsultas(consultasOrdenadas)
      } catch (err) {
        setErro(err?.error || 'Erro ao carregar a agenda de consultas.')
      } finally {
        setLoading(false)
      }
    }
    carregar()
  }, [dataSelecionada])

  const dataFormatada = new Date(dataSelecionada + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  })

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitles}>
          <h1 className={styles.tituloPagina}>Minha Agenda</h1>
          <p className={styles.dataDisplay}>
            <Calendar size={16} />
            <span className={styles.dataTexto}>{dataFormatada}</span>
          </p>
        </div>
        <div className={styles.filtroDataWrapper}>
          <label htmlFor="filtroData" className={styles.filtroLabel}>Filtrar por data:</label>
          <input
            id="filtroData"
            type="date"
            className={styles.inputData}
            value={dataSelecionada}
            onChange={e => setDataSelecionada(e.target.value)}
          />
        </div>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando os atendimentos do dia...</p>
        </div>
      ) : erro ? (
        <div className={styles.estadoCentral}>
          <AlertTriangle size={48} className={styles.erroIcon} />
          <p className={styles.erroTexto}>{erro}</p>
        </div>
      ) : consultas.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <Calendar size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum agendamento</h3>
          <p>Você não possui consultas marcadas para esta data.</p>
        </div>
      ) : (
        <div className={styles.lista}>
          {consultas.map(c => {
            const animal  = c.tratamento?.animal
            const tutor   = animal?.cliente
            const especie = animal?.especie
            const dtConsulta = new Date(c.dat_con)
            const hora = dtConsulta.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
            
            const config = statusConfig[c.status] || { label: c.status, theme: 'slate', Icon: Activity }
            const StatusIcon = config.Icon
            
            const isPassado = dtConsulta < new Date() && c.status === 'agendada' && dataSelecionada === new Date().toISOString().split('T')[0]

            return (
              <article key={c.id} className={`${styles.card} ${isPassado ? styles.cardAtrasado : ''}`}>
                <div className={styles.cardHora}>
                  <Clock size={20} />
                  <span>{hora}</span>
                </div>

                <div className={styles.cardDivisor}></div>

                <div className={styles.cardConteudo}>
                  <div className={styles.cardInfoPrincipal}>
                    <div className={styles.petAvatar}>
                      <PawPrint size={20} />
                    </div>
                    <div className={styles.petTextos}>
                      <strong className={styles.cardAnimal}>{animal?.nome_animal || 'Animal não identificado'}</strong>
                      <span className={styles.cardEspecie}>{especie?.nom_esp || 'Espécie não informada'}</span>
                    </div>
                  </div>

                  <div className={styles.cardTutorInfo}>
                    <div className={styles.infoItem}>
                      <User size={14} /> <span>{tutor?.nom_cli || 'Tutor não informado'}</span>
                    </div>
                    {tutor?.tel_cli && (
                      <div className={styles.infoItem}>
                        <Phone size={14} /> <span>{tutor.tel_cli}</span>
                      </div>
                    )}
                  </div>
                  
                  {c.sintomas && (
                    <div className={styles.sintomasBloco}>
                      <FileText size={14} className={styles.sintomasIcon} />
                      <p className={styles.sintomasTexto}>"{c.sintomas}"</p>
                    </div>
                  )}
                </div>

                <div className={styles.cardDireita}>
                  <span className={`${styles.badge} ${styles[`badge_${config.theme}`]}`}>
                    <StatusIcon size={14} />
                    {config.label}
                  </span>
                  
                  {c.status === 'agendada' && (
                    <button
                      className={styles.btnAbrir}
                      onClick={() => navigate(`/veterinario/consultas/${c.id}`)}
                    >
                      Iniciar Atendimento <ChevronRight size={16} />
                    </button>
                  )}
                  {c.status === 'realizada' && (
                    <button
                      className={styles.btnVer}
                      onClick={() => navigate(`/veterinario/consultas/${c.id}`)}
                    >
                      Ver Prontuário <ChevronRight size={16} />
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ConsultasPage