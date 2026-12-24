const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { authenticateUser } = require('../../middleware/authenticateUser');
const { requireAdmin } = require('../../middleware/requireAdmin');
const { validateQuery } = require('../../middleware/validateQuery');
const { validateParams } = require('../../middleware/validateParams');
const { validateBody } = require('../../middleware/validateBody');

const router = express.Router();
const adminQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50)
}).strict();
const orderStatuses = [
  'pending_payment', 'placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'
];
const paymentStatuses = ['pending', 'paid', 'failed', 'partially_refunded', 'refunded'];
const adminOrdersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
  status: z.enum(orderStatuses).optional()
}).strict();
const adminCustomersQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(10000).default(0)
}).strict();
const orderParamsSchema = z.object({ orderId: z.string().uuid() }).strict();
const updateOrderSchema = z.object({
  status: z.enum(orderStatuses),
  paymentStatus: z.enum(paymentStatuses)
}).strict();

router.use(authenticateUser);
router.get('/me', requireAdmin('super_admin', 'admin', 'staff'), controller.getCurrentAdmin);
router.get('/orders', requireAdmin('super_admin', 'admin', 'staff'), validateQuery(adminOrdersQuerySchema), controller.getOrders);
router.get('/customers', requireAdmin('super_admin', 'admin', 'staff'), validateQuery(adminCustomersQuerySchema), controller.getCustomers);
router.patch(
  '/orders/:orderId',
  requireAdmin('super_admin', 'admin', 'staff'),
  validateParams(orderParamsSchema),
  validateBody(updateOrderSchema),
  controller.updateOrder
);
router.get(
  '/users',
  requireAdmin('super_admin'),
  validateQuery(adminQuerySchema),
  controller.getAdministrators
);

module.exports = router;
