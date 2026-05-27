import { Request, Response, NextFunction } from 'express';

export const globalErrorHandler = (
  err: any, 
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  console.error(`[Production Error Log] ${new Date().toISOString()}:`, err.stack || err);

  // Avoid leaking internal database/system errors to the client
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'An unexpected internal server error occurred.' : err.message;

  return res.status(statusCode).json({
    success: false,
    error: message
  });
};