const express = require('express');
const controller = require('./controller');
const { authenticateUser } = require('../../middleware/authenticateUser');

const router = express.Router();

router.use(authenticateUser);
router.get('/', controller.getWishlist);

module.exports = router;
