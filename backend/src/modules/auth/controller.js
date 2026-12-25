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

async function requestPasswordReset(req, res) {
  await service.requestPasswordReset(req.validatedBody);
  res.json({ data: { message: 'If an account exists for that email, a password reset link will be sent.' } });
}

async function updatePassword(req, res) {
  const result = await service.updatePassword({
    userId: req.authUser.id,
    password: req.validatedBody.password
  });
  res.json({ data: result });
}

function getCurrentUser(req, res) {
  res.json({ data: req.authUser });
}

module.exports = { register, login, refresh, requestPasswordReset, updatePassword, getCurrentUser };
