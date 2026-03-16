const bcrypt   = require('bcryptjs');
const supabase = require('../../config/db');

// ================================================================
// USERS
// ================================================================

// GET /admin/users
async function listarUsers(req, res) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, role, ativo, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return res.json({ users: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

// POST /admin/users
async function criarUser(req, res) {
  try {
    const { username, senha, role } = req.body;
    if (!username || !senha || !role)
      return res.status(400).json({ error: 'Campos obrigatórios: username, senha, role.' });

    const rolesValidas = ['admin', 'secretaria', 'veterinario', 'cliente'];
    if (!rolesValidas.includes(role))
      return res.status(400).json({ error: `Role inválida. Use: ${rolesValidas.join(', ')}.` });

    const { data: existe } = await supabase.from('users').select('id').eq('username', username).single();
    if (existe) return res.status(409).json({ error: 'Username já em uso.' });

    const hash = await bcrypt.hash(senha, 10);
    const { data, error } = await supabase
      .from('users')
      .insert({ username, password: hash, role })
      .select('id, username, role, ativo')
      .single();
    if (error) throw error;
    return res.status(201).json({ message: 'Usuário criado.', user: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

// PATCH /admin/users/:id
async function atualizarUser(req, res) {
  try {
    const { role, ativo, senha } = req.body;
    const updates = {};

    if (role !== undefined) {
      const rolesValidas = ['admin', 'secretaria', 'veterinario', 'cliente'];
      if (!rolesValidas.includes(role))
        return res.status(400).json({ error: `Role inválida. Use: ${rolesValidas.join(', ')}.` });
      updates.role = role;
    }
    if (ativo !== undefined) updates.ativo = ativo;
    if (senha) updates.password = await bcrypt.hash(senha, 10);

    if (Object.keys(updates).length === 0)
      return res.status(400).json({ error: 'Nenhum campo para atualizar.' });

    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.params.id)
      .select('id, username, role, ativo')
      .single();
    if (error || !data) return res.status(404).json({ error: 'Usuário não encontrado.' });
    return res.json({ message: 'Usuário atualizado.', user: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

// DELETE /admin/users/:id
async function deletarUser(req, res) {
  try {
    const { error } = await supabase.from('users').update({ ativo: false }).eq('id', req.params.id);
    if (error) throw error;
    return res.json({ message: 'Usuário inativado.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

// ================================================================
// STATS — overview do sistema
// ================================================================

// GET /admin/stats
async function stats(req, res) {
  try {
    const [
      { count: totalClientes },
      { count: totalAnimais },
      { count: totalVets },
      { count: totalConsultas },
      { count: consultasHoje },
      { count: totalUsers },
    ] = await Promise.all([
      supabase.from('cliente').select('*', { count: 'exact', head: true }).eq('ativo', true),
      supabase.from('animal').select('*', { count: 'exact', head: true }).eq('ativo', true),
      supabase.from('veterinario').select('*', { count: 'exact', head: true }).eq('ativo', true),
      supabase.from('consulta').select('*', { count: 'exact', head: true }),
      supabase.from('consulta').select('*', { count: 'exact', head: true })
        .gte('dat_con', new Date().toISOString().split('T')[0] + 'T00:00:00')
        .lte('dat_con', new Date().toISOString().split('T')[0] + 'T23:59:59'),
      supabase.from('users').select('*', { count: 'exact', head: true }).eq('ativo', true),
    ]);

    return res.json({
      stats: {
        clientes:        totalClientes,
        animais:         totalAnimais,
        veterinarios:    totalVets,
        consultas_total: totalConsultas,
        consultas_hoje:  consultasHoje,
        users_ativos:    totalUsers,
      }
    });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

// ================================================================
// AUDITORIA — últimas atividades
// ================================================================

// GET /admin/auditoria
async function auditoria(req, res) {
  try {
    const [clientes, vets, consultas] = await Promise.all([
      supabase.from('cliente').select('id, nom_cli, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('veterinario').select('id, nom_vet, created_at').order('created_at', { ascending: false }).limit(5),
      supabase.from('consulta').select('id, dat_con, status, tratamento(animal(nome_animal, cliente(nom_cli))), veterinario(nom_vet)').order('created_at', { ascending: false }).limit(10),
    ]);

    return res.json({
      ultimos_clientes:   clientes.data  || [],
      ultimos_vets:       vets.data      || [],
      ultimas_consultas:  consultas.data || [],
    });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarUsers, criarUser, atualizarUser, deletarUser, stats, auditoria };