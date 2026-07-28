const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function shareForm(req, res, next) {
  res.render('share-form', { title: 'Share Folder', folderId: req.params.id, link: null });
}

async function createShare(req, res, next) {
  try {
    const folderId = parseInt(req.params.id);
    const { durationDays } = req.body;
    const expiresAt = new Date(Date.now() + parseInt(durationDays) * 24 * 60 * 60 * 1000);

    const share = await prisma.share.create({
      data: { folderId, expiresAt },
    });

    const link = `${req.protocol}://${req.get('host')}/share/${share.id}`;
    res.render('share-form', { title: 'Share Folder', folderId, link });
  } catch (err) {
    next(err);
  }
}

async function viewShared(req, res, next) {
  try {
    const share = await prisma.share.findUnique({ where: { id: req.params.token } });

    if (!share || share.expiresAt < new Date()) {
      return res.status(410).send('This share link has expired or does not exist.');
    }

    const folder = await prisma.folder.findUnique({ where: { id: share.folderId } });
    const subfolders = await prisma.folder.findMany({ where: { parentId: share.folderId } });
    const files = await prisma.file.findMany({ where: { folderId: share.folderId } });

    res.render('shared-view', { title: `Shared: ${folder.name}`, folder, subfolders, files, token: req.params.token });
  } catch (err) {
    next(err);
  }
}

module.exports = { shareForm, createShare, viewShared };