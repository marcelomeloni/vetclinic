import { useState, useEffect } from 'react'
import { 
  Search, Plus, Edit2, Trash2, AlertTriangle, 
  X, Users, User, Phone, Mail, CreditCard 
} from 'lucide-react'
import { getClientes, cadastrarCliente, atualizarCliente, inativarCliente } from '../../services/secretarioService'
import ClienteForm from './components/ClienteForm'
import styles from './ClientesPage.module.css'

function ClientesPage() {
  const [clientes, setClientes] = useState([])
  const [busca, setBusca] = useState('')
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [clienteEditando, setClienteEditando] = useState(null)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)

  const carregar = async (nome = '') => {
    setLoading(true)
    setErro('')
    try {
      const data = await getClientes(nome)
      setClientes(Array.isArray(data) ? data : [])
    } catch (err) {
      setErro(err?.error || 'Erro ao carregar a lista de clientes.')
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
      if (clienteEditando?.id) {
        await atualizarCliente(clienteEditando.id, {
          nom_cli: dados.nom_cli, 
          end_cli: dados.end_cli,
          tel_cli: dados.tel_cli, 
          dep_cli: dados.dep_cli, 
          email_cli: dados.email_cli,
        })
      } else {
        await cadastrarCliente(dados)
      }
      setFormAberto(false)
      setClienteEditando(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar os dados do cliente.')
    }
  }

  const handleExcluir = async (id) => {
    try {
      await inativarCliente(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao inativar o cliente. Verifique se há animais vinculados.')
    }
  }

  return (
    <div className={styles.container}>
      <header className={styles.topo}>
        <div className={styles.buscaWrapper}>
          <Search className={styles.buscaIcon} size={18} />
          <input 
            className={styles.buscaInput} 
            placeholder="Buscar cliente por nome..." 
            value={busca} 
            onChange={e => setBusca(e.target.value)} 
          />
        </div>
        <button className={styles.btnNovo} onClick={() => setFormAberto(true)}>
          <Plus size={18} />
          Novo Cliente
        </button>
      </header>

      {loading ? (
        <div className={styles.estadoCentral}>
          <div className={styles.spinner}></div>
          <p>Carregando carteira de clientes...</p>
        </div>
      ) : erro ? (
        <div className={styles.estadoCentral}>
          <AlertTriangle size={48} className={styles.erroIcon} />
          <p className={styles.erroTexto}>{erro}</p>
        </div>
      ) : clientes.length === 0 ? (
        <div className={styles.estadoCentral}>
          <div className={styles.emptyIconWrapper}>
            <Users size={48} className={styles.emptyIcon} />
          </div>
          <h3>Nenhum cliente encontrado</h3>
          <p>{busca ? 'Tente buscar com outros termos.' : 'Você ainda não possui clientes cadastrados no sistema.'}</p>
        </div>
      ) : (
        <div className={styles.tabelaContainer}>
          <div className={styles.tabelaHeader}>
            <div className={styles.th}><User size={14} /> Cliente</div>
            <div className={styles.th}><CreditCard size={14} /> CPF</div>
            <div className={styles.th}><Phone size={14} /> Telefone</div>
            <div className={styles.th}><Mail size={14} /> E-mail</div>
            <div className={styles.thAcoes}>Ações</div>
          </div>
          
          <div className={styles.tabelaBody}>
            {clientes.map(c => (
              <div key={c.id} className={styles.tabelaLinha}>
                <div className={styles.clienteInfo}>
                  <div className={styles.avatar}>
                    {c.nom_cli.charAt(0).toUpperCase()}
                  </div>
                  <span className={styles.nome}>{c.nom_cli}</span>
                </div>
                <div className={styles.tdDestaque}>{c.dep_cli || <span className={styles.vazioTxt}>Não informado</span>}</div>
                <div className={styles.tdDestaque}>{c.tel_cli || <span className={styles.vazioTxt}>Não informado</span>}</div>
                <div className={styles.tdSub}>{c.email_cli || <span className={styles.vazioTxt}>Não informado</span>}</div>
                <div className={styles.acoes}>
                  <button 
                    className={styles.btnAcao} 
                    onClick={() => { setClienteEditando(c); setFormAberto(true) }}
                    title="Editar Cliente"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    className={`${styles.btnAcao} ${styles.btnDanger}`} 
                    onClick={() => setConfirmarExclusao(c.id)}
                    title="Excluir Cliente"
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
        <ClienteForm 
          clienteInicial={clienteEditando} 
          onSalvar={handleSalvar} 
          onCancelar={() => { setFormAberto(false); setClienteEditando(null) }} 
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
            <h3 className={styles.confirmTitle}>Excluir Cliente</h3>
            <p className={styles.confirmText}>
              Tem certeza que deseja inativar o registro deste cliente? Se houver animais vinculados, esta operação poderá ser bloqueada.
            </p>
            <footer className={styles.confirmAcoes}>
              <button className={styles.btnCancelarConfirm} onClick={() => setConfirmarExclusao(null)}>
                Cancelar
              </button>
              <button className={styles.btnConfirmar} onClick={() => handleExcluir(confirmarExclusao)}>
                Sim, excluir
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClientesPage