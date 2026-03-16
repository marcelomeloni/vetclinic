const bcrypt   = require('bcryptjs');
const supabase = require('../../config/db');

async function listarClientes(req, res) {
  try {
    // Adicionado 'end_cli' na lista do select
    let query = supabase
      .from('cliente')
      .select('id, nom_cli, end_cli, tel_cli, email_cli, dep_cli, ativo, users(username)')
      .eq('ativo', true)
      .order('nom_cli');
      
    if (req.query.nome) query = query.ilike('nom_cli', `%${req.query.nome}%`);
    
    const { data, error } = await query;
    if (error) throw error;
    
    return res.json({ clientes: data });
  } catch (err) { 
    return res.status(500).json({ error: err.message }); 
  }
}

async function detalharCliente(req, res) {
  try {
    const { data: cliente, error } = await supabase.from('cliente').select('id, nom_cli, end_cli, tel_cli, email_cli, dep_cli, users(username)').eq('id', req.params.id).single();
    if (error || !cliente) return res.status(404).json({ error: 'Cliente não encontrado.' });
    const { data: pets } = await supabase.from('animal').select('id, nome_animal, idade_animal, sexo_animal, especie(nom_esp)').eq('cliente_id', req.params.id).eq('ativo', true);
    return res.json({ cliente, pets });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function cadastrarCliente(req, res) {
  try {
    const { nom_cli, end_cli, tel_cli, dep_cli, email_cli, username, senha } = req.body;
    if (!nom_cli || !username || !senha)
      return res.status(400).json({ error: 'Campos obrigatórios: nom_cli, username, senha.' });

    const { data: existe } = await supabase.from('users').select('id').eq('username', username).single();
    if (existe) return res.status(409).json({ error: 'Username já em uso.' });

    const hash = await bcrypt.hash(senha, 10);
    const { data: user, error: uErr } = await supabase.from('users').insert({ username, password: hash, role: 'cliente' }).select('id').single();
    if (uErr) throw uErr;

    const { data: cliente, error: cErr } = await supabase.from('cliente').insert({ nom_cli, end_cli, tel_cli, dep_cli, email_cli, user_id: user.id }).select('id, nom_cli, email_cli').single();
    if (cErr) throw cErr;

    return res.status(201).json({ message: 'Cliente cadastrado.', cliente });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function atualizarCliente(req, res) {
  try {
    const { nom_cli, end_cli, tel_cli, dep_cli, email_cli } = req.body;
    const { data, error } = await supabase.from('cliente').update({ nom_cli, end_cli, tel_cli, dep_cli, email_cli }).eq('id', req.params.id).select('id, nom_cli, tel_cli, email_cli').single();
    if (error || !data) return res.status(404).json({ error: 'Cliente não encontrado.' });
    return res.json({ message: 'Cliente atualizado.', cliente: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function inativarCliente(req, res) {
  try {
    const { error } = await supabase.from('cliente').update({ ativo: false }).eq('id', req.params.id);
    if (error) throw error;
    return res.json({ message: 'Cliente inativado.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarClientes, detalharCliente, cadastrarCliente, atualizarCliente, inativarCliente };