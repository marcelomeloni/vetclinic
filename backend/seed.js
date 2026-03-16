require('dotenv').config();
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { auth: { persistSession: false } }
);

async function seed() {
  console.log('🌱 Iniciando seed...');

  // ── Usuários ──────────────────────────────────────────────
  const usuarios = [

    { username: 'secretaria',  senha: 'sec123',    role: 'secretaria'  },

  ];

  const userIds = {};

  for (const u of usuarios) {
    // Remove se já existir
    await supabase.from('users').delete().eq('username', u.username);

    const hash = await bcrypt.hash(u.senha, 10);
    const { data, error } = await supabase
      .from('users')
      .insert({ username: u.username, password: hash, role: u.role })
      .select('id')
      .single();

    if (error) { console.error(`❌ Erro ao criar ${u.username}:`, error.message); continue; }
    userIds[u.username] = data.id;
    console.log(`✅ User criado: ${u.username} (${u.role})`);
  }



 

  console.log('\n🎉 Seed concluído!');
  console.log('─────────────────────────────────');
  console.log('Logins disponíveis:');
  console.log('  admin       / admin123');
  console.log('  secretaria  / sec123');
  console.log('  dr.joao     / vet123');
  console.log('  maria.silva / cli123');
  console.log('─────────────────────────────────');
  process.exit(0);
}

seed().catch(err => { console.error('❌ Erro no seed:', err); process.exit(1); });