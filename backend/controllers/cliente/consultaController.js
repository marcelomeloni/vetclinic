const supabase = require('../../config/db');
const { getClienteByUserId } = require('../_helpers');

async function listarConsultas(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    let query = supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, tratamento(animal(nome_animal, especie(nom_esp), cliente_id)), veterinario(nom_vet)')
      .order('dat_con', { ascending: false });
    if (req.query.status) query = query.eq('status', req.query.status);
    const { data, error } = await query;
    if (error) throw error;
    const filtrado = data.filter(c => c.tratamento?.animal?.cliente_id === cliente.id);
    return res.json({ consultas: filtrado });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

async function detalharConsulta(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { data, error } = await supabase
      .from('consulta')
      .select('id, dat_con, status, sintomas, historico, receituario, tratamento(id, animal(id, nome_animal, especie(nom_esp), cliente_id)), veterinario(nom_vet, tel_vet), exame(id, des_exame, resultado)')
      .eq('id', req.params.id)
      .single();
    if (error || !data) return res.status(404).json({ error: 'Consulta não encontrada.' });
    if (data.tratamento?.animal?.cliente_id !== cliente.id)
      return res.status(403).json({ error: 'Acesso negado.' });
    return res.json({ consulta: data });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

async function agendarConsulta(req, res) {
  try {
    const clientePerfil = await getClienteByUserId(req.user.id);
    const { animal_id, dat_con, sintomas, veterinario_id } = req.body;
    if (!animal_id || !dat_con || !veterinario_id)
      return res.status(400).json({ error: 'Campos obrigatórios: animal_id, dat_con, veterinario_id.' });

    const { data: pet } = await supabase.from('animal').select('id').eq('id', animal_id).eq('cliente_id', clientePerfil.id).eq('ativo', true).single();
    if (!pet) return res.status(404).json({ error: 'Pet não encontrado ou não pertence a você.' });

    const { data: vet } = await supabase.from('veterinario').select('id').eq('id', veterinario_id).eq('ativo', true).single();
    if (!vet) return res.status(404).json({ error: 'Veterinário não encontrado.' });

    // Busca ou cria tratamento ativo
    let tratamentoId;
    const { data: tratAtivo } = await supabase.from('tratamento').select('id').eq('animal_id', animal_id).eq('ativo', true).order('dat_ini', { ascending: false }).limit(1);
    if (tratAtivo?.length > 0) {
      tratamentoId = tratAtivo[0].id;
    } else {
      const { data: novoTrat } = await supabase.from('tratamento').insert({ animal_id }).select('id').single();
      tratamentoId = novoTrat.id;
    }

    const { data: consulta, error } = await supabase
      .from('consulta')
      .insert({ dat_con, sintomas: sintomas || null, tratamento_id: tratamentoId, veterinario_id })
      .select('id, dat_con, status')
      .single();
    if (error) throw error;

    return res.status(201).json({ message: 'Consulta agendada!', consulta });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

async function cancelarConsulta(req, res) {
  try {
    const clientePerfil = await getClienteByUserId(req.user.id);
    const { data: consulta } = await supabase
      .from('consulta')
      .select('id, status, tratamento(animal(cliente_id))')
      .eq('id', req.params.id)
      .single();
    if (!consulta) return res.status(404).json({ error: 'Consulta não encontrada.' });
    if (consulta.tratamento?.animal?.cliente_id !== clientePerfil.id)
      return res.status(403).json({ error: 'Acesso negado.' });
    if (consulta.status !== 'agendada')
      return res.status(400).json({ error: `Não é possível cancelar status "${consulta.status}".` });

    await supabase.from('consulta').update({ status: 'cancelada' }).eq('id', req.params.id);
    return res.json({ message: 'Consulta cancelada.' });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message });
  }
}

async function veterinariosDisponiveis(req, res) {
  try {
    const { data, error } = await supabase.from('veterinario').select('id, nom_vet, crmv').eq('ativo', true).order('nom_vet');
    if (error) throw error;
    return res.json({ veterinarios: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { listarConsultas, detalharConsulta, agendarConsulta, cancelarConsulta, veterinariosDisponiveis };