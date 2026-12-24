const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { validateQuery } = require('../../middleware/validateQuery');
const { validateParams } = require('../../middleware/validateParams');

const router = express.Router();
const productQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
  category: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  featured: z.enum(['true', 'false']).transform(value => value === 'true').default('false'),
  sort: z.enum(['newest', 'name']).default('newest')
}).strict();

router.get('/categories', controller.getCategories);
router.get('/products', validateQuery(productQuerySchema), controller.getProducts);
router.get(
  '/products/:slug',
  validateParams(z.object({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) })),
  controller.getProduct
);

module.exports = router;
