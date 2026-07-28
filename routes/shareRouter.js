const express = require('express');
const router = express.Router();
const shareController = require('../controllers/shareController');

router.get('/:token', shareController.viewShared);

module.exports = router;