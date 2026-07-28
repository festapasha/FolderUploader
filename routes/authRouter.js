const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');

router.get('/signup', authController.signupForm);
router.post('/signup', authController.signup);

router.get('/login', authController.loginForm);
router.post('/login', passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/login?error=1',
}));

router.get('/logout', authController.logout);

module.exports = router;