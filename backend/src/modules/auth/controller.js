const service = require('./service');

async function register(req, res) {
  const result = await service.register(req.validatedBody);
  res.status(result.session ? 201 : 202).json({ data: result });
}

async function login(req, res) {
  res.json({ data: await service.login(req.validatedBody) });
}

async function refresh(req, res) {
  res.json({ data: await service.refresh(req.validatedBody) });
}

function getCurrentUser(req, res) {
  res.json({ data: req.authUser });
}

module.exports = { register, login, refresh, getCurrentUser };
