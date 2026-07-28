const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { isLoggedIn } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/upload', isLoggedIn, upload.single('file'), fileController.uploadFile);
router.get('/:id', isLoggedIn, fileController.viewFile);
router.get('/:id/download', isLoggedIn, fileController.downloadFile);
router.delete('/:id', isLoggedIn, fileController.deleteFile);

module.exports = router;