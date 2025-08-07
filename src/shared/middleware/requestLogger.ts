import { Request, Response, NextFunction } from 'express';
import logger from '@/shared/utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  // Log the incoming request
  logger.http(`📥 ${req.method} ${req.originalUrl} - ${req.ip}`);
  
  // Log request details in debug mode
  if (process.env.NODE_ENV === 'development') {
    logger.debug(`Request Headers: ${JSON.stringify(req.headers, null, 2)}`);
    if (req.body && Object.keys(req.body).length > 0) {
      logger.debug(`Request Body: ${JSON.stringify(req.body, null, 2)}`);
    }
    if (req.query && Object.keys(req.query).length > 0) {
      logger.debug(`Request Query: ${JSON.stringify(req.query, null, 2)}`);
    }
  }

  // Override res.end to log the response
  const originalEnd = res.end;
  res.end = function(chunk?: any, encoding?: any) {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    
    // Determine log level based on status code
    let logLevel: 'info' | 'warn' | 'error' = 'info';
    if (statusCode >= 400 && statusCode < 500) {
      logLevel = 'warn';
    } else if (statusCode >= 500) {
      logLevel = 'error';
    }
    
    // Log the response
    logger[logLevel](
      `📤 ${req.method} ${req.originalUrl} - ${statusCode} - ${duration}ms`
    );
    
    // Log response details in debug mode
    if (process.env.NODE_ENV === 'development') {
      logger.debug(`Response Headers: ${JSON.stringify(res.getHeaders(), null, 2)}`);
      if (chunk) {
        try {
          const responseBody = JSON.parse(chunk.toString());
          logger.debug(`Response Body: ${JSON.stringify(responseBody, null, 2)}`);
        } catch (e) {
          logger.debug(`Response Body: ${chunk.toString()}`);
        }
      }
    }
    
    // Call the original end method
    return originalEnd.call(this, chunk, encoding);
  };

  next();
}; 