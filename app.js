require('dotenv').config();
const express = require('express');
const path = require('path');
const morgan = require('morgan');
const session = require('express-session');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const { PrismaClient } = require('@prisma/client');
const methodOverride = require('method-override');
const passport = require('./config/passport');

const prisma = new PrismaClient();

const indexRouter = require('./routes/indexRouter');
const authRouter = require('./routes/authRouter');
const folderRouter = require('./routes/folderRouter');
const fileRouter = require('./routes/fileRouter');
const shareRouter = require('./routes/shareRouter');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: new PrismaSessionStore(prisma, {
    checkPeriod: 2 * 60 * 1000,
    dbRecordIdIsSessionId: true,
  }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
}));

app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  next();
});

app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/folders', folderRouter);
app.use('/files', fileRouter);
app.use('/share', shareRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send(err.message || 'Something went wrong');
});

app.use((req, res) => res.status(404).send('Page not found'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));