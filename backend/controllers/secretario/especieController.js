const supabase = require('../../config/db');

async function listarEspecies(req, res) {
  try {
    const { data, error } = await supabase
      .from('especie')
      .select('id, nom_esp')
      .order('nom_esp');
    if (error) throw error;
    return res.json({ especies: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function cadastrarEspecie(req, res) {
  try {
    const nom = String(req.body.nom_esp || '').trim();
    if (!nom) return res.status(400).json({ error: 'Campo obrigatório: nom_esp.' });
    const { data, error } = await supabase
      .from('especie')
      .insert({ nom_esp: nom })
      .select('id, nom_esp')
      .single();
    if (error?.code === '23505') return res.status(409).json({ error: 'Espécie já cadastrada.' });
    if (error) throw error;
    return res.status(201).json({ message: 'Espécie cadastrada.', especie: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function atualizarEspecie(req, res) {
  try {
    const nom = String(req.body.nom_esp || '').trim();
    if (!nom) return res.status(400).json({ error: 'Campo obrigatório: nom_esp.' });
    const { data, error } = await supabase
      .from('especie')
      .update({ nom_esp: nom })
      .eq('id', req.params.id)
      .select('id, nom_esp')
      .single();
    if (error?.code === '23505') return res.status(409).json({ error: 'Já existe uma espécie com este nome.' });
    if (error || !data) return res.status(404).json({ error: 'Espécie não encontrada.' });
    return res.json({ message: 'Espécie atualizada.', especie: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function removerEspecie(req, res) {
  try {
    const { data: animais } = await supabase
      .from('animal')
      .select('id')
      .eq('especie_id', req.params.id)
      .limit(1);
    if (animais?.length > 0)
      return res.status(409).json({ error: 'Existem animais vinculados a esta espécie.' });
    await supabase.from('especie').delete().eq('id', req.params.id);
    return res.json({ message: 'Espécie removida.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarEspecies, cadastrarEspecie, atualizarEspecie, removerEspecie };