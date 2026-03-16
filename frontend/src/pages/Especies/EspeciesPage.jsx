import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Check, X, AlertCircle } from 'lucide-react'
import { getEspecies, cadastrarEspecie, atualizarEspecie, removerEspecie } from '../../services/secretarioService'
import styles from './EspeciesPage.module.css'

function EspeciesPage() {
  const [especies, setEspecies]         = useState([])
  const [novaEspecie, setNovaEspecie]   = useState('')
  const [editandoId, setEditandoId]     = useState(null)
  const [editandoNome, setEditandoNome] = useState('')
  const [confirmarExclusao, setConfirmarExclusao] = useState(null)
  const [loading, setLoading]           = useState(true)

  async function carregar() {
    setLoading(true)
    try {
      const data = await getEspecies()
      const lista = Array.isArray(data) ? data : (data?.especies || [])
      setEspecies(lista)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { carregar() }, [])

  async function handleAdicionar() {
    const nome = novaEspecie.trim()
    if (!nome) return
    try {
      await cadastrarEspecie(nome)   // ← string direta, não objeto
      setNovaEspecie('')
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao adicionar a espécie.')
    }
  }

  async function handleSalvarEdicao(id) {
    const nome = editandoNome.trim()
    if (!nome) return
    try {
      await atualizarEspecie(id, nome)
      setEditandoId(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao atualizar a espécie.')
    }
  }

  async function handleExcluir(id) {
    try {
      await removerEspecie(id)
      setConfirmarExclusao(null)
      carregar()
    } catch (err) {
      alert(err?.error || 'Erro ao excluir. Pode haver animais vinculados.')
    }
  }

  function iniciarEdicao(especie) {
    setEditandoId(especie.id)
    setEditandoNome(especie.nom_esp)
  }

  if (loading) return <p className={styles.loading}>Carregando espécies...</p>

  return (
    <div className={styles.container}>
      <header className={styles.formNova}>
        <input
          className={styles.input}
          placeholder="Nova espécie (ex: Cão, Gato...)"
          value={novaEspecie}
          onChange={e => setNovaEspecie(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdicionar()}
          autoFocus
        />
        <button
          className={styles.btnAdicionar}
          onClick={handleAdicionar}
          disabled={!novaEspecie.trim()}
        >
          <Plus size={18} />
          Adicionar
        </button>
      </header>

      {especies.length === 0 ? (
        <div className={styles.vazioState}>
          <p>Nenhuma espécie cadastrada no sistema.</p>
        </div>
      ) : (
        <div className={styles.lista}>
          {especies.map(e => (
            <article key={e.id} className={styles.item}>
              {editandoId === e.id ? (
                <div className={styles.edicaoWrapper}>
                  <input
                    className={styles.inputEdicao}
                    value={editandoNome}
                    onChange={ev => setEditandoNome(ev.target.value)}
                    onKeyDown={ev => ev.key === 'Enter' && handleSalvarEdicao(e.id)}
                    autoFocus
                  />
                  <div className={styles.acoes}>
                    <button className={styles.btnIconSalvar} onClick={() => handleSalvarEdicao(e.id)} title="Salvar">
                      <Check size={18} />
                    </button>
                    <button className={styles.btnIconCancelar} onClick={() => setEditandoId(null)} title="Cancelar">
                      <X size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className={styles.nomeEspecie}>{e.nom_esp}</span>
                  <div className={styles.acoes}>
                    <button className={styles.btnAcao} onClick={() => iniciarEdicao(e)} title="Editar">
                      <Edit2 size={16} />
                    </button>
                    <button className={`${styles.btnAcao} ${styles.btnDanger}`} onClick={() => setConfirmarExclusao(e.id)} title="Excluir">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>
      )}

      {confirmarExclusao && (
        <div className={styles.overlay}>
          <div className={styles.confirmBox}>
            <div className={styles.confirmHeader}>
              <AlertCircle size={24} className={styles.warningIcon} />
              <h3>Excluir Espécie</h3>
            </div>
            <p>Tem certeza que deseja remover esta espécie? Esta ação falhará se houver animais vinculados.</p>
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

export default EspeciesPage