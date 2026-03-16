const supabase = require('../../config/db');
const { getVeterinarioByUserId } = require('./_helpers');

async function listarConsultas(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    let query = supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli)))')
      .eq('veterinario_id', vet.id)
      .order('dat_con', { ascending: false });
    if (req.query.status) query = query.eq('status', req.query.status);
    const { data, error } = await query;
    if (error) throw error;
    return res.json({ consultas: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function detalharConsulta(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);

    const { data, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, historico, receituario, tratamento(id, animal(id, nome_animal, idade_animal, sexo_animal, especie(nom_esp), cliente(nom_cli, tel_cli, email_cli))), exame(id, des_exame, resultado)')
      .eq('id', req.params.id)
      .eq('veterinario_id', vet.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Consulta não encontrada.' });

    // Historico anterior do animal
    const animalId = data.tratamento?.animal?.id;
    let historico = [];
    if (animalId) {
      const { data: trats } = await supabase.from('tratamento').select('id').eq('animal_id', animalId);
      const tratIds = trats?.map(t => t.id) || [];
      if (tratIds.length > 0) {
        const { data: hist } = await supabase
          .from('consulta')
          .select('id, dat_con, status, sintomas, historico, receituario, veterinario(nom_vet)')
          .in('tratamento_id', tratIds)
          .eq('status', 'realizada')
          .neq('id', req.params.id)
          .order('dat_con', { ascending: false })
          .limit(5);
        historico = hist || [];
      }
    }

    return res.json({ consulta: data, historico_anterior: historico });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function realizarConsulta(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);
    const { historico, receituario } = req.body;
    if (!historico) return res.status(400).json({ error: 'Campo obrigatório: historico.' });

    const { data, error } = await supabase
      .from('consulta')
      .update({ historico, receituario: receituario || null, status: 'realizada' })
      .eq('id', req.params.id)
      .eq('veterinario_id', vet.id)
      .eq('status', 'agendada')
      .select('id, status, historico, receituario')
      .single();

    if (error || !data) return res.status(404).json({ error: 'Consulta não encontrada ou não está agendada.' });
    return res.json({ message: 'Consulta realizada.', consulta: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

module.exports = { listarConsultas, detalharConsulta, realizarConsulta };