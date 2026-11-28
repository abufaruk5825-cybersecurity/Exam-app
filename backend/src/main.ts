import 'dotenv/config';
import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/database';
import { logger } from './common/logger';

const PORT = env.PORT;

async function bootstrap() {
  try {
    // Test DB connection
    try {
      await prisma.$connect();
      logger.info('✅ Database connected successfully');
    } catch (dbError: any) {
      logger.warn(`⚠️ Database connection warning: ${dbError.message || dbError}`);
      logger.warn('⚠️ Server will continue running. Ensure PostgreSQL is active on localhost:5432.');
    }

    const server = app.listen(PORT, () => {
      logger.info(`🚀 OEMS Backend running on http://localhost:${PORT}`);
      logger.info(`📄 Environment: ${env.NODE_ENV}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received. Shutting down gracefully...');
      server.close(async () => {
        await prisma.$disconnect();
        logger.info('Server closed. Database disconnected.');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT received. Shutting down gracefully...');
      await prisma.$disconnect();
      process.exit(0);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

bootstrap();

