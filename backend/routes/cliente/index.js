const express = require('express');
const router  = express.Router();

const { autenticar, autorizar }      = require('../../middlewares/authMiddleware');
const { verPerfil, atualizarPerfil } = require('../../controllers/cliente/perfilController');
const { listarPets, detalharPet, historicoPet, cadastrarPet, atualizarPet, inativarPet } = require('../../controllers/cliente/petController');
const { listarConsultas, detalharConsulta, agendarConsulta, cancelarConsulta, veterinariosDisponiveis } = require('../../controllers/cliente/consultaController');

router.use(autenticar);
router.use(autorizar('cliente'));

// ── Perfil ────────────────────────────────────────────────────
router.get   ('/perfil',  verPerfil);
router.patch ('/perfil',  atualizarPerfil);

// ── Pets ──────────────────────────────────────────────────────
router.get    ('/pets',                   listarPets);
router.post   ('/pets',                   cadastrarPet);       // ← novo
router.get    ('/pets/:id',               detalharPet);
router.put    ('/pets/:id',               atualizarPet);       // ← novo
router.delete ('/pets/:id',               inativarPet);        // ← novo
router.get    ('/pets/:id/historico',     historicoPet);

// ── Consultas ─────────────────────────────────────────────────
router.get   ('/consultas/veterinarios-disponiveis', veterinariosDisponiveis);
router.get   ('/consultas',              listarConsultas);
router.get   ('/consultas/:id',          detalharConsulta);
router.post  ('/consultas',              agendarConsulta);
router.patch ('/consultas/:id/cancelar', cancelarConsulta);

module.exports = router;