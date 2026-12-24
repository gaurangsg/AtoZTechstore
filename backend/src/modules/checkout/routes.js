const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { optionalAuthenticateUser } = require('../../middleware/authenticateUser');
const { validateBody } = require('../../middleware/validateBody');

const router = express.Router();
const checkoutSchema = z.object({
  customer: z.object({
    fullName: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254).optional(),
    phone: z.string().trim()
      .regex(/^\+?[0-9\s().-]+$/)
      .refine(value => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      }, 'Enter a valid phone number.'),
    address: z.string().trim().min(8).max(800)
  }).strict(),
  items: z.array(z.object({
    productId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
    variantId: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
    quantity: z.number().int().min(1).max(25)
  }).strict()).min(1).max(25),
  paymentMethod: z.enum(['cod', 'upi']),
  customerNote: z.string().trim().max(500).optional()
}).strict();

router.post('/orders', optionalAuthenticateUser, validateBody(checkoutSchema), controller.createOrder);

module.exports = router;
