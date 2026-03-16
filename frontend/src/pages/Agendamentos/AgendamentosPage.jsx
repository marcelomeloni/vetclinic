import { useState, useEffect } from 'react'
import { 
  Search, Plus, Calendar, Clock, PawPrint, User, Stethoscope, 
  Activity, CalendarClock, CheckCircle2, XCircle, Edit2, Trash2, AlertTriangle, X 
} from 'lucide-react'
import { getConsultas, agendarConsulta, reagendarConsulta, cancelarConsulta } from '../../services/secretarioService'
import AgendamentoForm from './components/AgendamentoForm'
import styles from './AgendamentosPage.module.css'

const statusConfig = {
  agendada:  { label: 'Agendado',  theme: 'emerald', Icon: CalendarClock },
  realizada: { label: 'Realizado', theme: 'slate',   Icon: CheckCircle2 },
  cancelada: { label: 'Cancelado', theme: 'rose',    Icon: XCircle }
}

function AgendamentosPage() {
  const [consultas, setConsultas] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [agendamentoEditando, setAgendamentoEditando] = useState(null)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)

  const carregar = async () => {
    setLoading(true)
    try {
      const filtros = filtroStatus ? { status: filtroStatus } : {}
      const data = await getConsultas(filtros)
      setConsultas(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [filtroStatus])

  const consultasFiltradas = consultas.filter(c => {
    if (!busca) return true
    const texto = busca.toLowerCase()
    const animal = c.tratamento?.animal
    const tutor = animal?.cliente
    const vet = c.veterinario
    
    return (
      animal?.nome_animal?.toLowerCase().includes(texto) ||
      tutor?.nom_cli?.toLowerCase().includes(texto) ||
      vet?.nom_vet?.toLowerCase().includes(texto)
    )
  })

  const handleSalvar = async (dados) => {
    try {
      if (agendamentoEditando?.id) {
        await reagendarConsulta(agendamentoEditando.id, { 
          dat_con: dados.dat_con, 
          veterinario_id: dados.veterinario_id 
        })
      } else {
        await agendarConsulta(dados)
      }
      setFormAberto(false)
      setAgendamentoEditando(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar o agendamento.')
    }
  }

  const handleCancelar = async (id) => {
    try {
      await cancelarConsulta(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao cancelar o agendamento.')
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.filtros}>
          <div className={styles.buscaWrapper}>
            <Search className={styles.buscaIcon} size={18} />
            <input 
              className={styles.buscaInput} 
              placeholder="Buscar por pet, tutor ou vet..." 
              value={busca} 
              onChange={e => setBusca(e.target.value)} 
            />
          </div>
          
          <div className={styles.selectWrapper}>
            <select 
              className={styles.selectStatus} 
              value={filtroStatus} 
              onChange={e => setFiltroStatus(e.target.value)}
            >
              <option value="">Todos os status</option>
              <option value="agendada">Agendados</option>
              <option value="realizada">Realizados</option>
              <option value="cancelada">Cancelados</option>
            </select>
          </div>
        </div>
        
        <button className={styles.btnNovo} onClick={() => setFormAberto(true)}>
          <Plus size={18} />
          Novo Agendamento
        </button>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando agenda...</p>
        </div>
      ) : consultasFiltradas.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <Calendar size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum agendamento encontrado</h3>
          <p>Não há consultas {filtroStatus ? `com o status selecionado` : 'registradas'} que correspondam à sua busca.</p>
        </div>
      ) : (
        <div className={styles.tabelaContainer}>
          <div className={styles.tabelaHeader}>
            <div className={styles.th}><Calendar size={14} /> Data</div>
            <div className={styles.th}><Clock size={14} /> Horário</div>
            <div className={styles.th}><PawPrint size={14} /> Animal</div>
            <div className={styles.th}><User size={14} /> Cliente</div>
            <div className={styles.th}><Stethoscope size={14} /> Veterinário</div>
            <div className={styles.th}><Activity size={14} /> Status</div>
            <div className={styles.thAcoes}>Ações</div>
          </div>
          
          <div className={styles.tabelaBody}>
            {consultasFiltradas.map(c => {
              const animal = c.tratamento?.animal
              const dt = new Date(c.dat_con)
              const config = statusConfig[c.status] || { label: c.status, theme: 'slate', Icon: Activity }
              const StatusIcon = config.Icon

              return (
                <div key={c.id} className={styles.tabelaLinha}>
                  <div className={styles.tdDestaque}>{dt.toLocaleDateString('pt-BR')}</div>
                  <div className={styles.tdDestaque}>{dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                  <div className={styles.tdAvatar}>
                    <div className={styles.avatarPet}><PawPrint size={14} /></div>
                    <span className={styles.tdDestaque}>{animal?.nome_animal || '—'}</span>
                  </div>
                  <div className={styles.tdSub}>{animal?.cliente?.nom_cli || '—'}</div>
                  <div className={styles.tdSub}>
                    {c.veterinario?.nom_vet || <span className={styles.semVet}>A definir</span>}
                  </div>
                  <div>
                    <span className={`${styles.badge} ${styles[`badge_${config.theme}`]}`}>
                      <StatusIcon size={12} />
                      {config.label}
                    </span>
                  </div>
                  <div className={styles.tdAcoes}>
                    {c.status === 'agendada' && (
                      <>
                        <button className={styles.btnAcao} onClick={() => { setAgendamentoEditando(c); setFormAberto(true) }} title="Editar Agendamento">
                          <Edit2 size={16} />
                        </button>
                        <button className={`${styles.btnAcao} ${styles.btnDanger}`} onClick={() => setConfirmarExclusao(c.id)} title="Cancelar Agendamento">
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {formAberto && (
        <AgendamentoForm 
          agendamentoInicial={agendamentoEditando} 
          onSalvar={handleSalvar} 
          onCancelar={() => { setFormAberto(false); setAgendamentoEditando(null) }} 
        />
      )}

      {confirmarExclusao && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <header className={styles.confirmHeader}>
              <div className={styles.warningIconWrapper}>
                <AlertTriangle size={24} className={styles.warningIcon} />
              </div>
              <button className={styles.btnClose} onClick={() => setConfirmarExclusao(null)}>
                <X size={20} />
              </button>
            </header>
            <h3 className={styles.confirmTitle}>Cancelar Agendamento</h3>
            <p className={styles.confirmText}>
              Tem certeza que deseja cancelar esta consulta? Esta ação atualizará o status na agenda do veterinário e do cliente.
            </p>
            <footer className={styles.confirmAcoes}>
              <button className={styles.btnCancelarConfirm} onClick={() => setConfirmarExclusao(null)}>
                Voltar
              </button>
              <button className={styles.btnConfirmarExclusao} onClick={() => handleCancelar(confirmarExclusao)}>
                Sim, Cancelar
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

export default AgendamentosPage