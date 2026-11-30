import 'dotenv/config';

export const showLogin = (req, res) => {
  res.render('admin/login', {
    title: 'Acceso administrador',
    error: null,
    email: '',
  });
};

export const login = (req, res, next) => {
  const { email, password } = req.body;
  const emailAdmin = process.env.EMAIL_ADMIN;
  const passwordAdmin = process.env.PASSWORD_ADMIN;

  if (email === emailAdmin && password === passwordAdmin) {
    return req.session.regenerate((error) => {
      if (error) return next(error);
      req.session.admin = { email, role: 'admin' };
      return res.redirect('/dashboard');
    });
  }

  return res.status(401).render('admin/login', {
    title: 'Acceso administrador',
    error: 'El correo o la contraseña no son correctos.',
    email: email || '',
  });
};

export const logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('connect.sid', { path: '/' });
    return res.redirect('/');
  });
};
