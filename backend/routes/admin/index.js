const express = require('express');
const router  = express.Router();

const { autenticar, autorizar } = require('../../middlewares/authMiddleware');
const {
  listarUsers, criarUser, atualizarUser, deletarUser,
  stats, auditoria,
} = require('../../controllers/admin/adminController');

// Todas as rotas admin — só admin
router.use(autenticar);
router.use(autorizar('admin'));

// ── Usuários ──────────────────────────────────
router.get    ('/users',       listarUsers);
router.post   ('/users',       criarUser);
router.patch  ('/users/:id',   atualizarUser);   // role, ativo, senha
router.delete ('/users/:id',   deletarUser);     // soft delete

// ── Dashboard ─────────────────────────────────
router.get    ('/stats',       stats);
router.get    ('/auditoria',   auditoria);

module.exports = router;