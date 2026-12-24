const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getProfile(req, res) {
  const profile = await service.findProfile(req.authUser.id);
  if (!profile) {
    throw new HttpError(404, 'PROFILE_NOT_FOUND', 'The customer profile was not found.');
  }
  res.json({ data: profile });
}

async function getAddresses(req, res) {
  res.json({ data: await service.listAddresses(req.authUser.id) });
}

module.exports = { getProfile, getAddresses };
