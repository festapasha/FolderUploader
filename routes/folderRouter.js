const express = require('express');
const router = express.Router();
const folderController = require('../controllers/folderController');
const shareController = require('../controllers/shareController');
const { isLoggedIn } = require('../middleware/auth');

router.post('/', isLoggedIn, folderController.createFolder);
router.get('/:id', isLoggedIn, folderController.viewFolder);
router.put('/:id', isLoggedIn, folderController.renameFolder);
router.delete('/:id', isLoggedIn, folderController.deleteFolder);

router.get('/:id/share', isLoggedIn, shareController.shareForm);
router.post('/:id/share', isLoggedIn, shareController.createShare);

module.exports = router;