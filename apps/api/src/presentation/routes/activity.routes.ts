import { Router } from 'express';
import { ActivityController } from '../controllers/ActivityController.js';
import { asyncHandler } from '../../shared/middlewares/asyncHandler.js';

export const activityRoutes = Router();
const controller = new ActivityController();

// `.bind(controller)` fija `this` para los métodos de la clase.
// `asyncHandler` envuelve la promesa para que los rechazos lleguen al
// middleware de errores de Express (Express 4 no lo hace solo).
activityRoutes.post('/', asyncHandler(controller.create.bind(controller)));
activityRoutes.get('/', asyncHandler(controller.list.bind(controller)));
activityRoutes.get('/:id', asyncHandler(controller.findById.bind(controller)));
activityRoutes.put('/:id', asyncHandler(controller.update.bind(controller)));
activityRoutes.patch('/:id/status', asyncHandler(controller.updateStatus.bind(controller)));
activityRoutes.delete('/:id', asyncHandler(controller.delete.bind(controller)));
