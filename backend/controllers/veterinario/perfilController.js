const supabase = require('../../config/db');
const { getVeterinarioByUserId } = require('./_helpers');

async function verPerfil(req, res) {
  try {
    const { data, error } = await supabase
      .from('veterinario')
      .select('id, nom_vet, end_vet, tel_vet, crmv, users(username, role)')
      .eq('user_id', req.user.id)
      .eq('ativo', true)
      .single();
    if (error || !data) return res.status(404).json({ error: 'Perfil não encontrado.' });
    return res.json({ perfil: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function atualizarPerfil(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { nom_vet, end_vet, tel_vet } = req.body;
    const { data, error } = await supabase
      .from('veterinario')
      .update({ nom_vet, end_vet, tel_vet })
      .eq('id', vet.id)
      .select('id, nom_vet, end_vet, tel_vet, crmv')
      .single();
    if (error) throw error;
    return res.json({ message: 'Perfil atualizado.', perfil: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

module.exports = { verPerfil, atualizarPerfil };