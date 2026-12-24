const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { authenticateUser } = require('../../middleware/authenticateUser');
const { requireAdmin } = require('../../middleware/requireAdmin');
const { validateQuery } = require('../../middleware/validateQuery');
const { validateParams } = require('../../middleware/validateParams');

const router = express.Router();
const movementQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict();

router.use(authenticateUser, requireAdmin('super_admin', 'admin', 'staff'));
router.get('/products/:productId', validateParams(z.object({ productId: z.string().uuid() })), controller.getProductInventory);
router.get(
  '/products/:productId/movements',
  validateParams(z.object({ productId: z.string().uuid() })),
  validateQuery(movementQuerySchema),
  controller.getMovements
);
router.get('/variants/:variantId', validateParams(z.object({ variantId: z.string().uuid() })), controller.getVariantInventory);

module.exports = router;
