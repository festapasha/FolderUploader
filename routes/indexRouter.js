const express = require('express');
const router = express.Router();
const folderController = require('../controllers/folderController');
const { isLoggedIn } = require('../middleware/auth');

router.get('/', isLoggedIn, folderController.dashboard);

module.exports = router;