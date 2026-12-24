const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getWishlist(req, res) {
  const wishlist = await service.findWishlist(req.authUser.id);
  if (!wishlist) {
    throw new HttpError(404, 'WISHLIST_NOT_FOUND', 'No wishlist was found for this customer.');
  }
  res.json({ data: wishlist });
}

module.exports = { getWishlist };
