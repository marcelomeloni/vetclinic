require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ SUPABASE_URL ou SUPABASE_SERVICE_KEY não definidos no .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

supabase.from('users').select('id').limit(1).then(({ error }) => {
  if (error) { console.error('❌ Erro ao conectar:', error.message); process.exit(1); }
  console.log('✅ Conectado ao Supabase via HTTPS');
});

module.exports = supabase;