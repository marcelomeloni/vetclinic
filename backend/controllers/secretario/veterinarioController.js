const bcrypt   = require('bcryptjs');
const supabase = require('../../config/db');

async function listarVeterinarios(req, res) {
  try {
    let query = supabase.from('veterinario').select('id, nom_vet, tel_vet, crmv, end_vet, users(username)').eq('ativo', true).order('nom_vet');
    if (req.query.nome) query = query.ilike('nom_vet', `%${req.query.nome}%`);
    const { data, error } = await query;
    if (error) throw error;
    return res.json({ veterinarios: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function detalharVeterinario(req, res) {
  try {
    const { data, error } = await supabase.from('veterinario').select('id, nom_vet, end_vet, tel_vet, crmv, users(username)').eq('id', req.params.id).eq('ativo', true).single();
    if (error || !data) return res.status(404).json({ error: 'Veterinário não encontrado.' });
    const { data: agenda } = await supabase.from('consulta').select('id, dat_con, status, tratamento(animal(nome_animal, especie(nom_esp), cliente(nom_cli, tel_cli)))').eq('veterinario_id', req.params.id).eq('status', 'agendada').order('dat_con').limit(10);
    return res.json({ veterinario: data, proximas_consultas: agenda });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function cadastrarVeterinario(req, res) {
  try {
    const { nom_vet, end_vet, tel_vet, crmv, username, senha } = req.body;
    if (!nom_vet || !username || !senha)
      return res.status(400).json({ error: 'Campos obrigatórios: nom_vet, username, senha.' });

    const { data: existe } = await supabase.from('users').select('id').eq('username', username).single();
    if (existe) return res.status(409).json({ error: 'Username já em uso.' });

    if (crmv) {
      const { data: crmvExiste } = await supabase.from('veterinario').select('id').eq('crmv', crmv).single();
      if (crmvExiste) return res.status(409).json({ error: 'CRMV já cadastrado.' });
    }

    const hash = await bcrypt.hash(senha, 10);
    const { data: user, error: uErr } = await supabase.from('users').insert({ username, password: hash, role: 'veterinario' }).select('id').single();
    if (uErr) throw uErr;

    const { data: vet, error: vErr } = await supabase.from('veterinario').insert({ nom_vet, end_vet, tel_vet, crmv, user_id: user.id }).select('id, nom_vet, crmv').single();
    if (vErr) throw vErr;

    return res.status(201).json({ message: 'Veterinário cadastrado.', veterinario: vet });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function atualizarVeterinario(req, res) {
  try {
    const { nom_vet, end_vet, tel_vet, crmv } = req.body;
    const { data, error } = await supabase.from('veterinario').update({ nom_vet, end_vet, tel_vet, crmv }).eq('id', req.params.id).eq('ativo', true).select('id, nom_vet, crmv, tel_vet').single();
    if (error || !data) return res.status(404).json({ error: 'Veterinário não encontrado.' });
    return res.json({ message: 'Veterinário atualizado.', veterinario: data });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

async function inativarVeterinario(req, res) {
  try {
    const { data: agendadas } = await supabase.from('consulta').select('id').eq('veterinario_id', req.params.id).eq('status', 'agendada');
    if (agendadas?.length > 0)
      return res.status(409).json({ error: `Veterinário possui ${agendadas.length} consulta(s) agendada(s).` });
    await supabase.from('veterinario').update({ ativo: false }).eq('id', req.params.id);
    return res.json({ message: 'Veterinário inativado.' });
  } catch (err) { return res.status(500).json({ error: err.message }); }
}

module.exports = { listarVeterinarios, detalharVeterinario, cadastrarVeterinario, atualizarVeterinario, inativarVeterinario };