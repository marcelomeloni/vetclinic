const express = require('express');
const router  = express.Router();
const { autenticar, autorizar } = require('../../middlewares/authMiddleware');

const { listarClientes, detalharCliente, cadastrarCliente, atualizarCliente, inativarCliente } = require('../../controllers/secretario/clienteController');
const { listarAnimais, detalharAnimal, cadastrarAnimal, atualizarAnimal, inativarAnimal }       = require('../../controllers/secretario/animalController');
const { listarVeterinarios, detalharVeterinario, cadastrarVeterinario, atualizarVeterinario, inativarVeterinario } = require('../../controllers/secretario/veterinarioController');
const { listarEspecies, cadastrarEspecie, atualizarEspecie, removerEspecie }                   = require('../../controllers/secretario/especieController');
const { agendaDia, listarConsultas, detalharConsulta, agendarConsulta, reagendarConsulta, cancelarConsulta } = require('../../controllers/secretario/consultaController');
const { listarTratamentos, abrirTratamento, encerrarTratamento }                               = require('../../controllers/secretario/tratamentoController');

// ── Espécies — liberado para cliente também (somente leitura) ─
router.get('/especies',        autenticar, autorizar('secretaria', 'admin', 'cliente', 'veterinario'), listarEspecies);
router.post('/especies',       autenticar, autorizar('secretaria', 'admin'), cadastrarEspecie);
router.put('/especies/:id',    autenticar, autorizar('secretaria', 'admin'), atualizarEspecie);
router.delete('/especies/:id', autenticar, autorizar('secretaria', 'admin'), removerEspecie);

// ── Demais rotas — secretaria e admin apenas ──────────────────
router.use(autenticar);
router.use(autorizar('secretaria', 'admin'));

router.get('/clientes',         listarClientes);
router.get('/clientes/:id',     detalharCliente);
router.post('/clientes',        cadastrarCliente);
router.put('/clientes/:id',     atualizarCliente);
router.delete('/clientes/:id',  inativarCliente);

router.get('/animais',          listarAnimais);
router.get('/animais/:id',      detalharAnimal);
router.post('/animais',         cadastrarAnimal);
router.put('/animais/:id',      atualizarAnimal);
router.delete('/animais/:id',   inativarAnimal);

router.get('/veterinarios',         listarVeterinarios);
router.get('/veterinarios/:id',     detalharVeterinario);
router.post('/veterinarios',        cadastrarVeterinario);
router.put('/veterinarios/:id',     atualizarVeterinario);
router.delete('/veterinarios/:id',  inativarVeterinario);

router.get('/consultas/agenda',          agendaDia);
router.get('/consultas',                 listarConsultas);
router.get('/consultas/:id',             detalharConsulta);
router.post('/consultas',                agendarConsulta);
router.patch('/consultas/:id',           reagendarConsulta);
router.patch('/consultas/:id/cancelar',  cancelarConsulta);

router.get('/tratamentos/:animal_id',    listarTratamentos);
router.post('/tratamentos',              abrirTratamento);
router.patch('/tratamentos/:id/encerrar', encerrarTratamento);

module.exports = router;