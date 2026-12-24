const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { authenticateUser } = require('../../middleware/authenticateUser');
const { validateQuery } = require('../../middleware/validateQuery');

const router = express.Router();
const orderQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).max(10000).default(0)
}).strict();

router.use(authenticateUser);
router.get('/', validateQuery(orderQuerySchema), controller.getOrders);

module.exports = router;
