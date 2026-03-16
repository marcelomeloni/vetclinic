const supabase = require('../../config/db');
const { getVeterinarioByUserId } = require('./_helpers');

async function agendaDia(req, res) {
  try {
    const vet  = await getVeterinarioByUserId(req.user.id);
    const data = req.query.data || new Date().toISOString().split('T')[0];

    const { data: rows, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli)))')
      .eq('veterinario_id', vet.id)
      .gte('dat_con', `${data}T00:00:00`)
      .lte('dat_con', `${data}T23:59:59`)
      .order('dat_con');

    if (error) throw error;
    return res.json({ data, consultas: rows });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function proximasConsultas(req, res) {
  try {
    const vet = await getVeterinarioByUserId(req.user.id);

    const { data, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli)))')
      .eq('veterinario_id', vet.id)
      .eq('status', 'agendada')
      .gte('dat_con', new Date().toISOString())
      .order('dat_con')
      .limit(20);

    if (error) throw error;
    return res.json({ consultas: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

module.exports = { agendaDia, proximasConsultas };