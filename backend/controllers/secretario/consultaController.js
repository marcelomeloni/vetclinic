const supabase = require('../../config/db');

async function agendaDia(req, res) {
  try {
    const data = req.query.data || new Date().toISOString().split('T')[0];
    const { data: rows, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli))), veterinario(nom_vet)')
      .gte('dat_con', `${data}T00:00:00`)
      .lte('dat_con', `${data}T23:59:59`)
      .order('dat_con');
    if (error) throw error;
    return res.json({ data, consultas: rows });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function listarConsultas(req, res) {
  try {
    let query = supabase.from('consulta').select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli))), veterinario(nom_vet)').order('dat_con', { ascending: false });
    if (req.query.status)        query = query.eq('status', req.query.status);
    if (req.query.veterinario_id) query = query.eq('veterinario_id', req.query.veterinario_id);
    if (req.query.data) {
      query = query.gte('dat_con', `${req.query.data}T00:00:00`).lte('dat_con', `${req.query.data}T23:59:59`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return res.json({ consultas: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function detalharConsulta(req, res) {
  try {
    const { data, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, historico, receituario, tratamento(id, animal(id, nome_animal, especie(nom_esp), cliente(id, nom_cli, tel_cli, email_cli))), veterinario(id, nom_vet), exame(id, des_exame, resultado)')
      .eq('id', req.params.id)
      .single();
    if (error || !data) return res.status(404).json({ error: 'Consulta não encontrada.' });
    return res.json({ consulta: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function agendarConsulta(req, res) {
  try {
    const { animal_id, dat_con, sintomas, veterinario_id } = req.body;
    if (!animal_id || !dat_con || !veterinario_id)
      return res.status(400).json({ error: 'Campos obrigatórios: animal_id, dat_con, veterinario_id.' });

    let tratamentoId;
    const { data: tratAtivo } = await supabase.from('tratamento').select('id').eq('animal_id', animal_id).eq('ativo', true).order('dat_ini', { ascending: false }).limit(1);
    if (tratAtivo?.length > 0) {
      tratamentoId = tratAtivo[0].id;
    } else {
      const { data: novo } = await supabase.from('tratamento').insert({ animal_id }).select('id').single();
      tratamentoId = novo.id;
    }

    const { data, error } = await supabase.from('consulta').insert({ dat_con, sintomas: sintomas || null, tratamento_id: tratamentoId, veterinario_id }).select('id, dat_con, status').single();
    if (error) throw error;
    return res.status(201).json({ message: 'Consulta agendada.', consulta: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function reagendarConsulta(req, res) {
  try {
    const { dat_con, veterinario_id } = req.body;
    const updates = {};
    if (dat_con)        updates.dat_con        = dat_con;
    if (veterinario_id) updates.veterinario_id = veterinario_id;
    const { data, error } = await supabase.from('consulta').update(updates).eq('id', req.params.id).eq('status', 'agendada').select('id, dat_con, status').single();
    if (error || !data) return res.status(404).json({ error: 'Consulta não encontrada ou não está agendada.' });
    return res.json({ message: 'Consulta atualizada.', consulta: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function cancelarConsulta(req, res) {
  try {
    const { error } = await supabase.from('consulta').update({ status: 'cancelada' }).eq('id', req.params.id).eq('status', 'agendada');
    if (error) throw error;
    return res.json({ message: 'Consulta cancelada.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { agendaDia, listarConsultas, detalharConsulta, agendarConsulta, reagendarConsulta, cancelarConsulta };