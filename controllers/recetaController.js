import Receta, { RecetaConflictError, RecetaValidationError } from '../models/Receta.js';

function getSubmittedIngredients(body) {
  const materialIds = Array.isArray(body.materialIds)
    ? body.materialIds
    : body.materialIds ? [body.materialIds] : [];
  const cantidades = Array.isArray(body.cantidades)
    ? body.cantidades
    : body.cantidades ? [body.cantidades] : [];
  const count = Math.max(materialIds.length, cantidades.length, 1);

  return Array.from({ length: count }, (_, index) => ({
    materialId: materialIds[index] || '',
    cantidad: cantidades[index] || '',
  }));
}

function getRecipeFromRows(rows) {
  if (!rows.length) return null;
  const first = rows[0];
  return {
    id: first.receta_id,
    productoId: first.producto_id,
    producto: first.producto,
    nombre: first.receta,
    descripcion: first.descripcion || '',
    ingredientes: rows
      .filter((row) => row.detalle_id !== null)
      .map((row) => ({
        detalleId: row.detalle_id,
        materialId: row.material_id,
        material: row.material,
        cantidad: row.cantidad_necesaria,
        unidad: row.unidad_medida,
      })),
  };
}

function getFormValues(body) {
  return {
    nombre: body.nombre || '',
    descripcion: body.descripcion || '',
    productoId: body.productoId || '',
    ingredientes: getSubmittedIngredients(body),
  };
}

async function renderRecipeForm(res, { recipe = null, formValues, error, status = 200 }) {
  const catalogos = await Receta.getCatalogos({
    onlyWithoutRecipe: !recipe,
    productoId: recipe?.productoId,
  });
  return res.status(status).render('recetas/create', {
    title: recipe ? 'Editar receta' : 'Nueva receta',
    receta: recipe,
    productos: catalogos.productos,
    materiales: catalogos.materiales,
    formValues,
    error,
  });
}

function handleRecipeInputError(error) {
  return error instanceof RecetaValidationError || error instanceof RecetaConflictError;
}

export const listRecetas = async (req, res, next) => {
  try {
    const relaciones = await Receta.getAll();
    const recetasMap = new Map();
    relaciones.forEach((relacion) => {
      if (!recetasMap.has(relacion.receta_id)) {
        recetasMap.set(relacion.receta_id, {
          id: relacion.receta_id,
          producto: relacion.producto,
          nombre: relacion.receta,
          descripcion: relacion.descripcion || 'Receta artesanal sin descripción.',
          materiales: [],
        });
      }
      if (relacion.detalle_id !== null) {
        recetasMap.get(relacion.receta_id).materiales.push(relacion);
      }
    });
    res.render('recetas/index', { title: 'Recetas', recetas: [...recetasMap.values()] });
  } catch (error) {
    next(error);
  }
};

export const showCreateReceta = async (req, res, next) => {
  try {
    return await renderRecipeForm(res, {
      formValues: { nombre: '', descripcion: '', productoId: '', ingredientes: [{ materialId: '', cantidad: '' }] },
      error: null,
    });
  } catch (error) {
    next(error);
  }
};

export const createReceta = async (req, res, next) => {
  try {
    await Receta.create(req.body);
    return res.redirect('/recetas');
  } catch (error) {
    if (!handleRecipeInputError(error)) return next(error);
    try {
      return await renderRecipeForm(res, {
        formValues: getFormValues(req.body),
        error: error.message,
        status: error instanceof RecetaConflictError ? 409 : 400,
      });
    } catch (renderError) {
      return next(renderError);
    }
  }
};

export const showEditReceta = async (req, res, next) => {
  try {
    const recipe = getRecipeFromRows(await Receta.getById(req.params.id));
    if (!recipe) {
      return res.status(404).render('error', { message: 'Receta no encontrada', error: { status: 404 } });
    }
    const formValues = {
      nombre: recipe.nombre,
      descripcion: recipe.descripcion,
      ingredientes: recipe.ingredientes.length
        ? recipe.ingredientes.map(({ materialId, cantidad }) => ({ materialId, cantidad }))
        : [{ materialId: '', cantidad: '' }],
    };
    return await renderRecipeForm(res, { recipe, formValues, error: null });
  } catch (error) {
    return next(error);
  }
};

export const updateReceta = async (req, res, next) => {
  try {
    await Receta.update(req.params.id, req.body);
    return res.redirect('/recetas');
  } catch (error) {
    if (!handleRecipeInputError(error)) return next(error);
    try {
      const recipe = getRecipeFromRows(await Receta.getById(req.params.id));
      if (!recipe) {
        return res.status(404).render('error', { message: 'Receta no encontrada', error: { status: 404 } });
      }
      return await renderRecipeForm(res, {
        recipe,
        formValues: getFormValues(req.body),
        error: error.message,
        status: error instanceof RecetaConflictError ? 409 : 400,
      });
    } catch (renderError) {
      return next(renderError);
    }
  }
};

export const deleteReceta = async (req, res, next) => {
  try {
    await Receta.delete(req.params.id);
    res.redirect('/recetas');
  } catch (error) {
    next(error);
  }
};
