const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function dashboard(req, res, next) {
  try {
    const folders = await prisma.folder.findMany({
      where: { ownerId: req.user.id, parentId: null },
      orderBy: { name: 'asc' },
    });
    const files = await prisma.file.findMany({
      where: { ownerId: req.user.id, folderId: null },
      orderBy: { name: 'asc' },
    });
    res.render('dashboard', { title: 'My Files', folders, files, currentFolder: null, breadcrumb: [] });
  } catch (err) {
    next(err);
  }
}

async function viewFolder(req, res, next) {
  try {
    const folderId = parseInt(req.params.id);
    const currentFolder = await prisma.folder.findFirst({
      where: { id: folderId, ownerId: req.user.id },
    });
    if (!currentFolder) return res.status(404).send('Folder not found');

    const folders = await prisma.folder.findMany({
      where: { ownerId: req.user.id, parentId: folderId },
      orderBy: { name: 'asc' },
    });
    const files = await prisma.file.findMany({
      where: { ownerId: req.user.id, folderId },
      orderBy: { name: 'asc' },
    });

    // build breadcrumb
    const breadcrumb = [];
    let node = currentFolder;
    while (node) {
      breadcrumb.unshift(node);
      node = node.parentId
        ? await prisma.folder.findUnique({ where: { id: node.parentId } })
        : null;
    }

    res.render('dashboard', { title: currentFolder.name, folders, files, currentFolder, breadcrumb });
  } catch (err) {
    next(err);
  }
}

async function createFolder(req, res, next) {
  try {
    const { name, parentId } = req.body;
    await prisma.folder.create({
      data: {
        name,
        ownerId: req.user.id,
        parentId: parentId ? parseInt(parentId) : null,
      },
    });
    res.redirect(parentId ? `/folders/${parentId}` : '/');
  } catch (err) {
    next(err);
  }
}

async function renameFolder(req, res, next) {
  try {
    const { name } = req.body;
    const folder = await prisma.folder.update({
      where: { id: parseInt(req.params.id) },
      data: { name },
    });
    res.redirect(folder.parentId ? `/folders/${folder.parentId}` : '/');
  } catch (err) {
    next(err);
  }
}

async function deleteFolder(req, res, next) {
  try {
    const folder = await prisma.folder.findUnique({ where: { id: parseInt(req.params.id) } });
    await prisma.folder.delete({ where: { id: parseInt(req.params.id) } });
    res.redirect(folder.parentId ? `/folders/${folder.parentId}` : '/');
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboard, viewFolder, createFolder, renameFolder, deleteFolder };