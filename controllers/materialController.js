import { Material } from '../models/index.js';

const materiales = [
  { id: 1, nombre: 'Fresa fresca', unidad: 'kg', stock: 8, minimo: 3, distribuidor: 'Frutas La Huerta', vencimiento: '2026-08-22' },
  { id: 2, nombre: 'Harina de trigo', unidad: 'kg', stock: 24, minimo: 8, distribuidor: 'Abarrotes Dulce', vencimiento: '2027-01-10' },
  { id: 3, nombre: 'Chocolate semiamargo', unidad: 'kg', stock: 3, minimo: 5, distribuidor: 'Cacao Selecto', vencimiento: '2026-12-18' },
  { id: 4, nombre: 'Crema para batir', unidad: 'l', stock: 12, minimo: 4, distribuidor: 'Lacteos del Valle', vencimiento: '2026-08-28' },
];

export const listMateriales = async (req, res, next) => {
  try {
    const data = process.env.DB_ENABLED === 'true' ? await Material.getAll() : materiales;
    res.render('materiales/index', { title: 'Materiales', materiales: data });
  } catch (error) {
    next(error);
  }
};

export const showCreateMaterial = async (req, res, next) => {
  try {
    const distribuidores = process.env.DB_ENABLED === 'true' ? await Material.getDistribuidores() : [];
    res.render('materiales/create', { title: 'Nuevo material', material: null, distribuidores });
  } catch (error) {
    next(error);
  }
};

export const createMaterial = async (req, res, next) => {
  try {
    await Material.create(req.body);
    res.redirect('/materiales');
  } catch (error) {
    next(error);
  }
};

export const showEditMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).render('error', { message: 'Material no encontrado', error: { status: 404 } });
    const distribuidores = await Material.getDistribuidores();
    res.render('materiales/create', { title: 'Editar material', material, distribuidores });
  } catch (error) {
    next(error);
  }
};

export const updateMaterial = async (req, res, next) => {
  try {
    await Material.update(req.params.id, req.body);
    res.redirect('/materiales');
  } catch (error) {
    next(error);
  }
};

export const deleteMaterial = async (req, res, next) => {
  try {
    await Material.delete(req.params.id);
    res.redirect('/materiales');
  } catch (error) {
    next(error);
  }
};
