const supabase = require('../../config/db');
const { getClienteByUserId } = require('../_helpers');

async function verPerfil(req, res) {
  try {
    const { data, error } = await supabase
      .from('cliente')
      .select('id, nom_cli, end_cli, tel_cli, dep_cli, email_cli, users(username, role)')
      .eq('user_id', req.user.id)
      .eq('ativo', true)
      .single();
    if (error) throw error;
    return res.json({ perfil: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function atualizarPerfil(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { nom_cli, end_cli, tel_cli, email_cli } = req.body;
    const { data, error } = await supabase
      .from('cliente')
      .update({ nom_cli, end_cli, tel_cli, email_cli })
      .eq('id', cliente.id)
      .select('id, nom_cli, end_cli, tel_cli, email_cli')
      .single();
    if (error) throw error;
    return res.json({ message: 'Perfil atualizado.', perfil: data });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = { verPerfil, atualizarPerfil };