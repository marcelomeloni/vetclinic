import { useState, useEffect } from 'react'
import { 
  Search, 
  UserPlus, 
  UserPen, 
  Trash2, 
  ShieldCheck, 
  UserX, 
  UserCheck, 
  X, 
  AlertCircle,
  Key
} from 'lucide-react'
import { getUsers, criarUser, atualizarUser, deletarUser } from '../../../services/adminService'
import styles from './UsersTab.module.css'

const roleLabel = { admin: 'Admin', secretaria: 'Secretaria', veterinario: 'Veterinário', cliente: 'Cliente' }
const roleCor = { admin: '#7B1FA2', secretaria: '#1565C0', veterinario: '#2E7D52', cliente: '#F57C00' }

const vazioForm = { username: '', senha: '', role: 'secretaria' }

function UsersTab() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')
  const [formAberto, setFormAberto] = useState(false)
  const [form, setForm] = useState(vazioForm)
  const [editando, setEditando] = useState(null)
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)
  const [salvando, setSalvando] = useState(false)

  async function carregar() {
    setLoading(true)
    try { setUsers(await getUsers()) }
    catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  useEffect(() => { carregar() }, [])

  const usersFiltrados = users.filter(u =>
    u.username.toLowerCase().includes(busca.toLowerCase()) ||
    u.role.toLowerCase().includes(busca.toLowerCase())
  )

  function abrirCriar() {
    setEditando(null)
    setForm(vazioForm)
    setFormAberto(true)
  }

  function abrirEditar(user) {
    setEditando(user)
    setForm({ username: user.username, role: user.role, senha: '' })
    setFormAberto(true)
  }

  async function handleSalvar(e) {
    e.preventDefault()
    if (!editando && !form.username.trim()) return alert('Username obrigatório.')
    if (!editando && !form.senha.trim()) return alert('Senha obrigatória.')
    setSalvando(true)
    try {
      if (editando) {
        const payload = { role: form.role }
        if (form.senha.trim()) payload.senha = form.senha
        await atualizarUser(editando.id, payload)
      } else {
        await criarUser({ username: form.username.trim(), senha: form.senha, role: form.role })
      }
      setFormAberto(false)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao salvar.')
    } finally {
      setSalvando(false)
    }
  }

  async function handleToggleAtivo(user) {
    try {
      await atualizarUser(user.id, { ativo: !user.ativo })
      carregar()
    } catch (err) { alert(err?.error || 'Erro.') }
  }

  async function handleDeletar(id) {
    try {
      await deletarUser(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) { alert(err?.error || 'Erro ao excluir.') }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.buscaWrapper}>
          <Search size={18} className={styles.buscaIcone} />
          <input
            className={styles.busca}
            placeholder="Buscar por username ou permissão..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>
        <button className={styles.btnNovo} onClick={abrirCriar}>
          <UserPlus size={18} />
          Novo Usuário
        </button>
      </div>

      {loading && <p className={styles.loading}>Carregando usuários...</p>}

      {!loading && (
        <div className={styles.tabela}>
          <div className={styles.tabelaHeader}>
            <span>Username</span>
            <span>Permissão</span>
            <span>Status</span>
            <span>Criado em</span>
            <span>Ações</span>
          </div>
          {usersFiltrados.map(u => (
            <div key={u.id} className={styles.tabelaLinha}>
              <span className={styles.username}>@{u.username}</span>
              <span>
                <span className={styles.roleBadge} style={{ background: roleCor[u.role] + '18', color: roleCor[u.role] }}>
                  <ShieldCheck size={14} style={{ marginRight: 4 }} />
                  {roleLabel[u.role] || u.role}
                </span>
              </span>
              <span>
                <span className={`${styles.statusBadge} ${u.ativo ? styles.ativo : styles.inativo}`}>
                  {u.ativo ? <UserCheck size={14} /> : <UserX size={14} />}
                  {u.ativo ? 'Ativo' : 'Inativo'}
                </span>
              </span>
              <span className={styles.data}>
                {new Date(u.created_at).toLocaleDateString('pt-BR')}
              </span>
              <div className={styles.acoes}>
                <button className={styles.btnAcao} onClick={() => abrirEditar(u)} title="Editar">
                  <UserPen size={16} />
                </button>
                <button
                  className={`${styles.btnAcao} ${u.ativo ? styles.btnDesativar : styles.btnAtivar}`}
                  onClick={() => handleToggleAtivo(u)}
                  title={u.ativo ? 'Desativar' : 'Ativar'}
                >
                  {u.ativo ? <UserX size={16} /> : <UserCheck size={16} />}
                </button>
                <button className={`${styles.btnAcao} ${styles.btnExcluir}`} onClick={() => setConfirmarExclusao(u.id)} title="Excluir">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {usersFiltrados.length === 0 && (
            <div className={styles.vazioContainer}>
              <AlertCircle size={40} />
              <p>Nenhum usuário encontrado.</p>
            </div>
          )}
        </div>
      )}

      {formAberto && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitulo}>
                {editando ? <UserPen size={24} /> : <UserPlus size={24} />}
                {editando ? `Editar @${editando.username}` : 'Novo Usuário'}
              </h2>
              <button className={styles.btnFechar} onClick={() => setFormAberto(false)}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSalvar} className={styles.form}>
              {!editando && (
                <div className={styles.campo}>
                  <label>Username *</label>
                  <input name="username" value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} placeholder="nome.usuario" autoFocus />
                </div>
              )}
              <div className={styles.campo}>
                <label>Nível de Acesso (Role) *</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                  <option value="admin">Administrador</option>
                  <option value="secretaria">Secretaria</option>
                  <option value="veterinario">Veterinário</option>
                  <option value="cliente">Cliente</option>
                </select>
              </div>
              <div className={styles.campo}>
                <label>
                  <Key size={14} style={{ marginRight: 4 }} />
                  {editando ? 'Nova senha (deixe em branco para manter)' : 'Senha *'}
                </label>
                <input type="password" value={form.senha} onChange={e => setForm(p => ({ ...p, senha: e.target.value }))} placeholder="••••••••" autoComplete="new-password" />
              </div>
              <div className={styles.modalAcoes}>
                <button type="button" className={styles.btnCancelar} onClick={() => setFormAberto(false)}>Cancelar</button>
                <button type="submit" className={styles.btnSalvar} disabled={salvando}>
                  {salvando ? 'Processando...' : 'Salvar Usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmarExclusao && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <AlertCircle size={48} color="#d32f2f" />
            <h3>Confirmar Exclusão</h3>
            <p>Deseja realmente remover permanentemente este acesso?</p>
            <div className={styles.confirmAcoes}>
              <button className={styles.btnCancelar} onClick={() => setConfirmarExclusao(null)}>Voltar</button>
              <button className={styles.btnExcluirConfirm} onClick={() => handleDeletar(confirmarExclusao)}>Sim, Remover</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UsersTab