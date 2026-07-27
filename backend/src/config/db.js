import { prisma } from './prisma.js';

export const checkDbConnection = async () => {
  try {
    // Test the Prisma connection by running a simple query
    await prisma.$queryRaw`SELECT 1`;
    console.log('\x1b[32m%s\x1b[0m', '[Database] Successfully connected to MySQL database via Prisma.');
    return true;
  } catch (error) {
    console.error('\x1b[31m%s\x1b[0m', `[Database Error] Prisma connection failed: ${error.message}`);
    return false;
  }
};

// Backwards-compatible MySQL query helper routing through Prisma $queryRawUnsafe
export const query = async (sql, params = []) => {
  try {
    if (Array.isArray(params) && params.length > 0) {
      return await prisma.$queryRawUnsafe(sql, ...params);
    }
    return await prisma.$queryRawUnsafe(sql);
  } catch (error) {
    console.error(`[Database Query Error] SQL: ${sql}, Params: ${JSON.stringify(params)} - Error: ${error.message}`);
    throw error;
  }
};

export default prisma;
