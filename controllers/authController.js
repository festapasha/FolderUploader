const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function signupForm(req, res) {
  res.render('signup', { title: 'Sign Up', error: null });
}

async function signup(req, res, next) {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.render('signup', { title: 'Sign Up', error: 'Passwords do not match' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.render('signup', { title: 'Sign Up', error: 'Email already in use' });
    }

    const hash = await bcrypt.hash(password, 10);
    await prisma.user.create({ data: { name, email, password: hash } });

    res.redirect('/login');
  } catch (err) {
    next(err);
  }
}

function loginForm(req, res) {
  res.render('login', { title: 'Login', error: req.query.error });
}

function logout(req, res, next) {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/login');
  });
}

module.exports = { signupForm, signup, loginForm, logout };