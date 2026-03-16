const supabase = require('../../config/db');

async function listarAnimais(req, res) {
  try {
    let query = supabase.from('animal').select('id, nome_animal, idade_animal, sexo_animal, especie(nom_esp), cliente(nom_cli)').eq('ativo', true).order('nome_animal');
    if (req.query.cliente_id) query = query.eq('cliente_id', req.query.cliente_id);
    if (req.query.especie_id) query = query.eq('especie_id', req.query.especie_id);
    if (req.query.nome)       query = query.ilike('nome_animal', `%${req.query.nome}%`);
    const { data, error } = await query;
    if (error) throw error;
    return res.json({ animais: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function detalharAnimal(req, res) {
  try {
    const { data, error } = await supabase.from('animal').select('id, nome_animal, idade_animal, sexo_animal, especie(nom_esp), cliente(id, nom_cli, tel_cli)').eq('id', req.params.id).eq('ativo', true).single();
    if (error || !data) return res.status(404).json({ error: 'Animal não encontrado.' });
    const { data: tratamentos } = await supabase.from('tratamento').select('id, dat_ini, dat_fin, ativo').eq('animal_id', req.params.id).order('dat_ini', { ascending: false });
    return res.json({ animal: data, tratamentos });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function cadastrarAnimal(req, res) {
  try {
    const { nome_animal, idade_animal, sexo_animal, especie_id, cliente_id } = req.body;
    if (!nome_animal || !especie_id || !cliente_id)
      return res.status(400).json({ error: 'Campos obrigatórios: nome_animal, especie_id, cliente_id.' });
    if (sexo_animal && !['M','F'].includes(sexo_animal))
      return res.status(400).json({ error: 'sexo_animal deve ser M ou F.' });
    const { data, error } = await supabase.from('animal').insert({ nome_animal, idade_animal, sexo_animal, especie_id, cliente_id }).select('id, nome_animal').single();
    if (error) throw error;
    return res.status(201).json({ message: 'Animal cadastrado.', animal: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function atualizarAnimal(req, res) {
  try {
    const { nome_animal, idade_animal, sexo_animal, especie_id } = req.body;
    if (sexo_animal && !['M','F'].includes(sexo_animal))
      return res.status(400).json({ error: 'sexo_animal deve ser M ou F.' });
    const { data, error } = await supabase.from('animal').update({ nome_animal, idade_animal, sexo_animal, especie_id }).eq('id', req.params.id).eq('ativo', true).select('id, nome_animal').single();
    if (error || !data) return res.status(404).json({ error: 'Animal não encontrado.' });
    return res.json({ message: 'Animal atualizado.', animal: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function inativarAnimal(req, res) {
  try {
    await supabase.from('animal').update({ ativo: false }).eq('id', req.params.id);
    return res.json({ message: 'Animal inativado.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarAnimais, detalharAnimal, cadastrarAnimal, atualizarAnimal, inativarAnimal };