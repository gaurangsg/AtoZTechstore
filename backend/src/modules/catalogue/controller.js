const { HttpError } = require('../../errors/HttpError');
const service = require('./service');

async function getCategories(_req, res) {
  res.json({ data: await service.listCategories() });
}

async function getProducts(req, res) {
  const result = await service.listProducts(req.validatedQuery);
  res.json({
    data: result.products,
    meta: {
      limit: req.validatedQuery.limit,
      offset: req.validatedQuery.offset,
      total: result.total
    }
  });
}

async function getProduct(req, res) {
  const product = await service.findProductBySlug(req.params.slug);
  if (!product) {
    throw new HttpError(404, 'PRODUCT_NOT_FOUND', 'The requested product was not found.');
  }
  res.json({ data: product });
}

module.exports = { getCategories, getProducts, getProduct };
