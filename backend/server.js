require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/auth',        require('./routes/authRoutes'));
app.use('/admin',       require('./routes/admin/index'));       // ← novo
app.use('/cliente',     require('./routes/cliente/index'));
app.use('/secretaria',  require('./routes/secretario/index'));
app.use('/veterinario', require('./routes/veterinario/index'));

app.get('/', (req, res) => res.json({ status: 'ok', message: 'API Clínica Veterinária' }));

app.use((req, res) => res.status(404).json({ error: `Rota ${req.method} ${req.originalUrl} não encontrada.` }));

app.use((err, req, res, next) => {
  console.error('[ERRO]', err);
  res.status(err.status || 500).json({ error: err.message || 'Erro interno.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅  Servidor rodando na porta ${PORT}`));