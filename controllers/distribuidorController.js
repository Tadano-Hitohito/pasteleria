import Distribuidor from '../models/Distribuidor.js';

export const listDistribuidores = async (req, res, next) => {
  try {
    const distribuidores = await Distribuidor.getAllWithMaterials();
    res.render('distribuidores/index', { title: 'Proveedores', distribuidores });
  } catch (error) {
    next(error);
  }
};

export const showCreateDistribuidor = (req, res) => {
  res.render('distribuidores/create', { title: 'Nuevo proveedor', distribuidor: null });
};

export const createDistribuidor = async (req, res, next) => {
  try {
    await Distribuidor.create(req.body);
    res.redirect('/distribuidores');
  } catch (error) {
    next(error);
  }
};

export const showEditDistribuidor = async (req, res, next) => {
  try {
    const distribuidor = await Distribuidor.findById(req.params.id);
    if (!distribuidor) return res.status(404).render('error', { message: 'Proveedor no encontrado', error: { status: 404 } });
    res.render('distribuidores/create', { title: 'Editar proveedor', distribuidor });
  } catch (error) {
    next(error);
  }
};

export const updateDistribuidor = async (req, res, next) => {
  try {
    await Distribuidor.update(req.params.id, req.body);
    res.redirect('/distribuidores');
  } catch (error) {
    next(error);
  }
};

export const deleteDistribuidor = async (req, res, next) => {
  try {
    await Distribuidor.delete(req.params.id);
    res.redirect('/distribuidores');
  } catch (error) {
    next(error);
  }
};
