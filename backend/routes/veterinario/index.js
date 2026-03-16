const express = require('express');
const router  = express.Router();

const { autenticar, autorizar }        = require('../../middlewares/authMiddleware');
const { verPerfil, atualizarPerfil }   = require('../../controllers/veterinario/perfilController');
const { agendaDia, proximasConsultas } = require('../../controllers/veterinario/agendaController');
const { listarConsultas, detalharConsulta, realizarConsulta } = require('../../controllers/veterinario/consultaController');
const { listarExames, solicitarExame, registrarResultado, removerExame } = require('../../controllers/veterinario/exameController');

router.use(autenticar);
router.use(autorizar('veterinario', 'admin'));

router.get   ('/perfil',  verPerfil);
router.patch ('/perfil',  atualizarPerfil);

router.get   ('/agenda/proximas',        proximasConsultas);
router.get   ('/agenda',                 agendaDia);

router.get   ('/consultas',              listarConsultas);
router.get   ('/consultas/:id',          detalharConsulta);
router.patch ('/consultas/:id/realizar', realizarConsulta);

router.get    ('/consultas/:consultaId/exames', listarExames);
router.post   ('/consultas/:consultaId/exames', solicitarExame);
router.patch  ('/exames/:id/resultado',         registrarResultado);
router.delete ('/exames/:id',                   removerExame);

module.exports = router;