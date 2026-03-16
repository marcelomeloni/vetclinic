const supabase = require('../../config/db');

/**
 * Verifica se um registro existe e está ativo em qualquer tabela.
 * Lança erro 404 padronizado se não encontrar.
 */
async function assertExists(table, id, label) {
  const { data, error } = await supabase
    .from(table)
    .select('id')
    .eq('id', id)
    .eq('ativo', true)
    .single();

  if (error || !data) {
    throw { status: 404, message: `${label} com id ${id} não encontrado(a).` };
  }

  return data;
}

/**
 * Verifica se um valor único já existe em uma tabela (ex: username, crmv, cpf).
 * Lança erro 409 padronizado se já existir.
 */
async function assertUnique(table, field, value, label) {
  const { data } = await supabase
    .from(table)
    .select('id')
    .eq(field, value)
    .single();

  if (data) {
    throw { status: 409, message: `${label} já está em uso.` };
  }
}

module.exports = { assertExists, assertUnique };