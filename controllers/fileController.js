const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

function streamUpload(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'auto', folder: 'file-vault' },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

async function uploadFile(req, res, next) {
  try {
    if (!req.file) return res.status(400).send('No file uploaded, or file type/size rejected.');

    const result = await streamUpload(req.file.buffer);
    const { folderId } = req.body;

    await prisma.file.create({
      data: {
        name: req.file.originalname,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        url: result.secure_url,
        folderId: folderId ? parseInt(folderId) : null,
        ownerId: req.user.id,
      },
    });

    res.redirect(folderId ? `/folders/${folderId}` : '/');
  } catch (err) {
    next(err);
  }
}

async function viewFile(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: { id: parseInt(req.params.id), ownerId: req.user.id },
    });
    if (!file) return res.status(404).send('File not found');
    res.render('file-detail', { title: file.name, file });
  } catch (err) {
    next(err);
  }
}

async function downloadFile(req, res, next) {
  try {
    const file = await prisma.file.findFirst({
      where: { id: parseInt(req.params.id), ownerId: req.user.id },
    });
    if (!file) return res.status(404).send('File not found');

    // force download via Cloudinary's fl_attachment flag
    const downloadUrl = file.url.replace('/upload/', '/upload/fl_attachment/');
    res.redirect(downloadUrl);
  } catch (err) {
    next(err);
  }
}

async function deleteFile(req, res, next) {
  try {
    const file = await prisma.file.findUnique({ where: { id: parseInt(req.params.id) } });
    await prisma.file.delete({ where: { id: parseInt(req.params.id) } });
    res.redirect(file.folderId ? `/folders/${file.folderId}` : '/');
  } catch (err) {
    next(err);
  }
}

module.exports = { uploadFile, viewFile, downloadFile, deleteFile };