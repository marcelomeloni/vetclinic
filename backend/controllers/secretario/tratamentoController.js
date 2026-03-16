const supabase = require('../../config/db');

async function listarTratamentos(req, res) {
  try {
    const { data, error } = await supabase.from('tratamento').select('id, dat_ini, dat_fin, ativo').eq('animal_id', req.params.animal_id).order('dat_ini', { ascending: false });
    if (error) throw error;
    return res.json({ tratamentos: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function abrirTratamento(req, res) {
  try {
    const { animal_id } = req.body;
    if (!animal_id) return res.status(400).json({ error: 'Campo obrigatório: animal_id.' });
    const { data, error } = await supabase.from('tratamento').insert({ animal_id }).select('id, dat_ini, ativo').single();
    if (error) throw error;
    return res.status(201).json({ message: 'Tratamento aberto.', tratamento: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function encerrarTratamento(req, res) {
  try {
    const { data, error } = await supabase.from('tratamento').update({ ativo: false, dat_fin: new Date().toISOString().split('T')[0] }).eq('id', req.params.id).eq('ativo', true).select('id, dat_ini, dat_fin').single();
    if (error || !data) return res.status(404).json({ error: 'Tratamento não encontrado ou já encerrado.' });
    return res.json({ message: 'Tratamento encerrado.', tratamento: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarTratamentos, abrirTratamento, encerrarTratamento };