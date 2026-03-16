const supabase = require('../../config/db');

async function getVeterinarioByUserId(userId) {
  const { data, error } = await supabase
    .from('veterinario')
    .select('id, nom_vet, crmv, tel_vet')
    .eq('user_id', userId)
    .eq('ativo', true)
    .single();
  if (error || !data) throw { status: 404, message: 'Perfil de veterinário não encontrado.' };
  return data;
}

module.exports = { getVeterinarioByUserId };