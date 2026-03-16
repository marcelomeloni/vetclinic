const supabase = require('../../config/db');
const { getVeterinarioByUserId } = require('./_helpers');

async function listarExames(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { data: consulta } = await supabase.from('consulta').select('id').eq('id', req.params.consultaId).eq('veterinario_id', vet.id).single();
    if (!consulta) return res.status(404).json({ error: 'Consulta não encontrada.' });
    const { data, error } = await supabase.from('exame').select('id, des_exame, resultado, created_at').eq('consulta_id', req.params.consultaId).order('created_at');
    if (error) throw error;
    return res.json({ exames: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function solicitarExame(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { des_exame } = req.body;
    if (!des_exame) return res.status(400).json({ error: 'Campo obrigatório: des_exame.' });
    const { data: consulta } = await supabase.from('consulta').select('id, status').eq('id', req.params.consultaId).eq('veterinario_id', vet.id).single();
    if (!consulta) return res.status(404).json({ error: 'Consulta não encontrada.' });
    if (consulta.status === 'cancelada') return res.status(400).json({ error: 'Consulta cancelada.' });
    const { data, error } = await supabase.from('exame').insert({ des_exame, consulta_id: req.params.consultaId }).select('id, des_exame, resultado').single();
    if (error) throw error;
    return res.status(201).json({ message: 'Exame solicitado.', exame: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function registrarResultado(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { resultado } = req.body;
    if (!resultado) return res.status(400).json({ error: 'Campo obrigatório: resultado.' });
    const { data: exame } = await supabase.from('exame').select('id, consulta(veterinario_id)').eq('id', req.params.id).single();
    if (!exame || exame.consulta?.veterinario_id !== vet.id) return res.status(404).json({ error: 'Exame não encontrado.' });
    const { data, error } = await supabase.from('exame').update({ resultado }).eq('id', req.params.id).select('id, des_exame, resultado').single();
    if (error) throw error;
    return res.json({ message: 'Resultado registrado.', exame: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function removerExame(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { data: exame } = await supabase.from('exame').select('id, resultado, consulta(veterinario_id)').eq('id', req.params.id).single();
    if (!exame || exame.consulta?.veterinario_id !== vet.id) return res.status(404).json({ error: 'Exame não encontrado.' });
    if (exame.resultado) return res.status(400).json({ error: 'Não é possível remover exame com resultado.' });
    await supabase.from('exame').delete().eq('id', req.params.id);
    return res.json({ message: 'Exame removido.' });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

module.exports = { listarExames, solicitarExame, registrarResultado, removerExame };