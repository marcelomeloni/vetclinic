const supabase = require('../../config/db');
const { getClienteByUserId } = require('../_helpers');

async function listarPets(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { data, error } = await supabase
      .from('animal')
      .select('id, nome_animal, idade_animal, sexo_animal, especie(id, nom_esp)')
      .eq('cliente_id', cliente.id)
      .eq('ativo', true)
      .order('nome_animal');
    if (error) throw error;
    return res.json({ pets: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function detalharPet(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { data: pet, error } = await supabase
      .from('animal')
      .select('id, nome_animal, idade_animal, sexo_animal, especie(nom_esp)')
      .eq('id', req.params.id)
      .eq('cliente_id', cliente.id)
      .eq('ativo', true)
      .single();
    if (error || !pet) return res.status(404).json({ error: 'Pet não encontrado.' });

    const { data: tratamentos } = await supabase
      .from('tratamento')
      .select('id, dat_ini, dat_fin, ativo')
      .eq('animal_id', req.params.id)
      .order('dat_ini', { ascending: false });

    return res.json({ pet, tratamentos });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

async function historicoPet(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { data: pet, error: petErr } = await supabase
      .from('animal')
      .select('id, nome_animal')
      .eq('id', req.params.id)
      .eq('cliente_id', cliente.id)
      .eq('ativo', true)
      .single();
    if (petErr || !pet) return res.status(404).json({ error: 'Pet não encontrado.' });

    const { data: tratamentos } = await supabase
      .from('tratamento')
      .select('id, dat_ini, dat_fin, consulta(id, dat_con, status, sintomas, historico, receituario, veterinario(nom_vet), exame(id, des_exame, resultado))')
      .eq('animal_id', req.params.id)
      .order('dat_ini', { ascending: false });

    return res.json({ pet, historico: tratamentos });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

// ----------------------------------------------------------------
// POST /cliente/pets
// Cliente cadastra novo pet para si mesmo
// ----------------------------------------------------------------
async function cadastrarPet(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { nome_animal, especie_id, idade_animal, sexo_animal } = req.body;

    if (!nome_animal) return res.status(400).json({ error: 'Campo obrigatório: nome_animal.' });
    if (!especie_id)  return res.status(400).json({ error: 'Campo obrigatório: especie_id.' });
    if (sexo_animal && !['M', 'F'].includes(sexo_animal))
      return res.status(400).json({ error: 'sexo_animal deve ser M ou F.' });

    const { data, error } = await supabase
      .from('animal')
      .insert({
        nome_animal,
        especie_id:   Number(especie_id),
        idade_animal: idade_animal ? Number(idade_animal) : null,
        sexo_animal:  sexo_animal || null,
        cliente_id:   cliente.id,
      })
      .select('id, nome_animal, especie(nom_esp)')
      .single();

    if (error) throw error;
    return res.status(201).json({ message: 'Animal cadastrado.', animal: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

// ----------------------------------------------------------------
// PUT /cliente/pets/:id
// Cliente atualiza seu próprio pet
// ----------------------------------------------------------------
async function atualizarPet(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { nome_animal, especie_id, idade_animal, sexo_animal } = req.body;

    if (sexo_animal && !['M', 'F'].includes(sexo_animal))
      return res.status(400).json({ error: 'sexo_animal deve ser M ou F.' });

    // Garante que o pet pertence ao cliente
    const { data: pet } = await supabase
      .from('animal').select('id').eq('id', req.params.id).eq('cliente_id', cliente.id).eq('ativo', true).single();
    if (!pet) return res.status(404).json({ error: 'Pet não encontrado.' });

    const { data, error } = await supabase
      .from('animal')
      .update({ nome_animal, especie_id: especie_id ? Number(especie_id) : undefined, idade_animal, sexo_animal })
      .eq('id', req.params.id)
      .select('id, nome_animal, especie(nom_esp)')
      .single();

    if (error) throw error;
    return res.json({ message: 'Animal atualizado.', animal: data });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

// ----------------------------------------------------------------
// DELETE /cliente/pets/:id
// Cliente inativa seu próprio pet
// ----------------------------------------------------------------
async function inativarPet(req, res) {
  try {
    const cliente = await getClienteByUserId(req.user.id);
    const { data: pet } = await supabase
      .from('animal').select('id').eq('id', req.params.id).eq('cliente_id', cliente.id).eq('ativo', true).single();
    if (!pet) return res.status(404).json({ error: 'Pet não encontrado.' });

    await supabase.from('animal').update({ ativo: false }).eq('id', req.params.id);
    return res.json({ message: 'Animal removido.' });
  } catch (err) { return res.status(err.status || 500).json({ error: err.message }); }
}

module.exports = { listarPets, detalharPet, historicoPet, cadastrarPet, atualizarPet, inativarPet };