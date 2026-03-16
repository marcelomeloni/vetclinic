const bcrypt    = require('bcryptjs');
const jwt       = require('jsonwebtoken');
const supabase  = require('../config/db');

// POST /auth/login
async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: 'username e password são obrigatórios.' });

    const { data: users, error } = await supabase
      .from('users')
      .select('id, username, password, role')
      .eq('username', username)
      .eq('ativo', true)
      .limit(1);

    if (error) throw error;
    if (!users || users.length === 0)
      return res.status(401).json({ error: 'Usuário ou senha inválidos.' });

    const user = users[0];
    const senhaOk = await bcrypt.compare(password, user.password);
    if (!senhaOk)
      return res.status(401).json({ error: 'Usuário ou senha inválidos.' });

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = { login };