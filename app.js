import 'dotenv/config';
import createError from 'http-errors';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cookieParser from 'cookie-parser';
import logger from 'morgan';
import session from 'express-session';

import indexRouter from './routes/index.js';
import usersRouter from './routes/users.js';
import dashboardRouter from './routes/dashboardRoutes.js';
import productoRouter from './routes/productoRoutes.js';
import materialRouter from './routes/materialRoutes.js';
import ventaRouter from './routes/ventaRoutes.js';
import reporteRouter from './routes/reporteRoutes.js';
import recetaRouter from './routes/recetaRoutes.js';
import distribuidorRouter from './routes/distribuidorRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import { requireAdmin } from './middlewares/authMiddleware.js';
import { mountAssistant } from './services/assistantEngine.js';
import { loadAssistantContext } from './services/assistantContext.js';

// __dirname no existe en ES Modules → se reconstruye así:
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'pequena-gatita-session-temporal',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 4,
  },
}));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', requireAdmin, usersRouter);
app.use('/dashboard', dashboardRouter);
app.use('/productos', productoRouter);
app.use('/materiales', materialRouter);
app.use('/ventas', ventaRouter);
app.use('/reportes', reporteRouter);
app.use('/recetas', recetaRouter);
app.use('/distribuidores', distribuidorRouter);
app.use('/admin', adminRouter);
mountAssistant(app, { loadContext: loadAssistantContext });

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

export default app;
