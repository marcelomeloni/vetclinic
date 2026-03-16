import { useState, useEffect } from 'react'
import { 
  Search, Plus, Stethoscope, Hash, Phone, User, 
  Edit2, Trash2, AlertTriangle, X 
} from 'lucide-react'
import {
  getVeterinarios,
  cadastrarVeterinario,
  atualizarVeterinario,
  inativarVeterinario,
} from '../../services/secretarioService'
import VeterinarioForm from './components/VeterinarioForm'
import styles from './VeterinariosPage.module.css'

function VeterinariosPage() {
  const [veterinarios, setVeterinarios] = useState([])
  const [busca, setBusca] = useState('')
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [veterinarioEditando, setVeterinarioEditando] = useState(null)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)

  const carregar = async (nome = '') => {
    setLoading(true)
    setErro('')
    try {
      const data = await getVeterinarios(nome)
      setVeterinarios(Array.isArray(data) ? data : [])
    } catch (err) {
      setErro(err?.error || 'Erro ao carregar a lista de veterinários.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => carregar(busca), 400)
    return () => clearTimeout(timer)
  }, [busca])

  const handleSalvar = async (dados) => {
    try {
      if (veterinarioEditando?.id) {
        await atualizarVeterinario(veterinarioEditando.id, {
          nom_vet: dados.nom_vet,
          end_vet: dados.end_vet,
          tel_vet: dados.tel_vet,
          crmv:    dados.crmv,
        })
      } else {
        await cadastrarVeterinario(dados)
      }
      setFormAberto(false)
      setVeterinarioEditando(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar os dados do veterinário.')
    }
  }

  const handleExcluir = async (id) => {
    try {
      await inativarVeterinario(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao inativar o veterinário. Pode haver consultas vinculadas.')
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.topo}>
        <div className={styles.buscaWrapper}>
          <Search className={styles.buscaIcon} size={18} />
          <input
            className={styles.buscaInput}
            placeholder="Buscar por nome ou CRMV..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>
        <button className={styles.btnNovo} onClick={() => setFormAberto(true)}>
          <Plus size={18} />
          Novo Veterinário
        </button>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando equipe veterinária...</p>
        </div>
      ) : erro ? (
        <div className={styles.estadoCentral}>
          <AlertTriangle size={48} className={styles.erroIcon} />
          <p className={styles.erroTexto}>{erro}</p>
        </div>
      ) : veterinarios.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <Stethoscope size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum profissional encontrado</h3>
          <p>{busca ? 'Tente buscar com outros termos.' : 'Você ainda não possui veterinários cadastrados no sistema.'}</p>
        </div>
      ) : (
        <div className={styles.tabelaContainer}>
          <div className={styles.tabelaHeader}>
            <div className={styles.th}><Stethoscope size={14} /> Veterinário</div>
            <div className={styles.th}><Hash size={14} /> CRMV</div>
            <div className={styles.th}><Phone size={14} /> Telefone</div>
            <div className={styles.th}><User size={14} /> Usuário (Login)</div>
            <div className={styles.thAcoes}>Ações</div>
          </div>
          
          <div className={styles.tabelaBody}>
            {veterinarios.map(vet => (
              <div key={vet.id} className={styles.tabelaLinha}>
                <div className={styles.vetInfo}>
                  <div className={styles.avatar}>
                    {vet.nom_vet.charAt(0).toUpperCase()}
                  </div>
                  <span className={styles.nome}>{vet.nom_vet}</span>
                </div>
                
                <div className={styles.tdDestaque}>
                  <span className={styles.badgeCrmv}>
                    {vet.crmv || '—'}
                  </span>
                </div>
                
                <div className={styles.tdSub}>{vet.tel_vet || <span className={styles.vazioTxt}>Não informado</span>}</div>
                <div className={styles.tdSub}>{vet.users?.username || <span className={styles.vazioTxt}>Sem acesso</span>}</div>
                
                <div className={styles.acoes}>
                  <button 
                    className={styles.btnAcao} 
                    onClick={() => { setVeterinarioEditando(vet); setFormAberto(true) }}
                    title="Editar Profissional"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    className={`${styles.btnAcao} ${styles.btnDanger}`} 
                    onClick={() => setConfirmarExclusao(vet.id)}
                    title="Excluir Profissional"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {formAberto && (
        <VeterinarioForm
          veterinarioInicial={veterinarioEditando}
          onSalvar={handleSalvar}
          onCancelar={() => { setFormAberto(false); setVeterinarioEditando(null) }}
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
            <h3 className={styles.confirmTitle}>Remover Veterinário</h3>
            <p className={styles.confirmText}>
              Tem certeza que deseja inativar o registro deste profissional? O histórico de atendimentos continuará salvo.
            </p>
            <footer className={styles.confirmAcoes}>
              <button className={styles.btnCancelarConfirm} onClick={() => setConfirmarExclusao(null)}>
                Cancelar
              </button>
              <button className={styles.btnConfirmar} onClick={() => handleExcluir(confirmarExclusao)}>
                Sim, remover
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

export default VeterinariosPage