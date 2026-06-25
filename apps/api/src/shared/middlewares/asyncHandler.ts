import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Envuelve un handler async para que los rechazos de la promesa
 * lleguen al middleware de errores de Express (Express 4 no lo hace solo).
 */
export const asyncHandler =
  (fn: (request: Request, response: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (request, response, next) => {
    Promise.resolve(fn(request, response, next)).catch(next);
  };
