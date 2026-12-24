const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getCart(req, res) {
  const cart = await service.findActiveCart(req.authUser.id);
  if (!cart) {
    throw new HttpError(404, 'CART_NOT_FOUND', 'No active cart was found for this customer.');
  }
  res.json({ data: cart });
}

module.exports = { getCart };
