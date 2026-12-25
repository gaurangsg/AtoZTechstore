const express = require('express');
const { z } = require('zod');
const controller = require('./controller');
const { authenticateUser } = require('../../middleware/authenticateUser');
const { validateBody } = require('../../middleware/validateBody');

const router = express.Router();
const emailSchema = z.string().trim().email().max(254).transform(value => value.toLowerCase());
const passwordSchema = z.string().min(8).max(128);
const registerSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: emailSchema,
  password: passwordSchema
}).strict();
const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128)
}).strict();
const refreshSchema = z.object({
  refreshToken: z.string().min(1).max(2048)
}).strict();

router.post('/register', validateBody(registerSchema), controller.register);
router.post('/login', validateBody(signInSchema), controller.login);
router.post('/refresh', validateBody(refreshSchema), controller.refresh);
router.post('/password-reset', validateBody(z.object({ email: emailSchema }).strict()), controller.requestPasswordReset);
router.post('/password-reset/confirm', authenticateUser, validateBody(z.object({ password: passwordSchema }).strict()), controller.updatePassword);
router.get('/me', authenticateUser, controller.getCurrentUser);

module.exports = router;
