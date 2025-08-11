// middleware/dbDebugMiddleware.ts
import { Request, Response, NextFunction } from 'express';

interface QueryInfo {
  sql: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  route?: string;
  method?: string;
}

const activeQueries = new Map<string, QueryInfo>();
let queryCounter = 0;

export const dbDebugMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const route = `${req.method} ${req.route?.path || req.path}`;
  console.log(`\n🔍 [${new Date().toISOString()}] Starting request: ${route}`);
  
  // Store route info in request for later use
  (req as any).debugInfo = {
    route,
    startTime: Date.now(),
    queryCount: 0
  };

  // Override res.json to log completion
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - (req as any).debugInfo.startTime;
    console.log(`✅ [${new Date().toISOString()}] Completed: ${route} in ${duration}ms (${(req as any).debugInfo.queryCount} queries)`);
    return originalJson.call(this, data);
  };

  next();
};

// Enhanced Sequelize logging function
export const createSequelizeLogger = () => {
  return (sql: string, timing?: number) => {
    const queryId = `query_${++queryCounter}`;
    const cleanSql = sql.replace(/\s+/g, ' ').trim();
    
    // Try to get current request context (this is a simplified approach)
    const startTime = Date.now();
    
    console.log(`\n📊 [${new Date().toISOString()}] Query ${queryId}:`);
    console.log(`   SQL: ${cleanSql.substring(0, 100)}${cleanSql.length > 100 ? '...' : ''}`);
    
    if (timing) {
      console.log(`   ⏱️  Duration: ${timing}ms`);
      if (timing > 1000) {
        console.log(`   🚨 SLOW QUERY ALERT: ${timing}ms`);
      }
    }
    
    // Track active queries
    activeQueries.set(queryId, {
      sql: cleanSql,
      startTime,
      endTime: timing ? startTime + timing : undefined,
      duration: timing
    });
    
    // Clean up old queries (keep last 50)
    if (activeQueries.size > 50) {
      const firstKey : string | undefined = activeQueries.keys().next().value;
      if (!firstKey) return;
      activeQueries.delete(firstKey);
    }
  };
};

// Middleware to track slow operations
export const slowOperationTracker = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const route = `${req.method} ${req.path}`;
  
  // Set a timeout to log if operation is taking too long
  const timeoutId = setTimeout(() => {
    const duration = Date.now() - startTime;
    console.log(`\n⚠️  [${new Date().toISOString()}] SLOW OPERATION WARNING:`);
    console.log(`   Route: ${route}`);
    console.log(`   Duration so far: ${duration}ms`);
    console.log(`   Active queries: ${activeQueries.size}`);
    
    // Log recent queries
    const recentQueries = Array.from(activeQueries.entries()).slice(-5);
    if (recentQueries.length > 0) {
      console.log(`   Recent queries:`);
      recentQueries.forEach(([id, query]) => {
        console.log(`     - ${id}: ${query.sql.substring(0, 80)}...`);
      });
    }
  }, 5000); // Alert after 5 seconds
  
  // Clear timeout when response finishes
  res.on('finish', () => {
    clearTimeout(timeoutId);
    const totalDuration = Date.now() - startTime;
    if (totalDuration > 3000) {
      console.log(`\n🐌 [${new Date().toISOString()}] COMPLETED SLOW OPERATION:`);
      console.log(`   Route: ${route}`);
      console.log(`   Total Duration: ${totalDuration}ms`);
    }
  });
  
  next();
};

// Function to log current database pool status
export const logPoolStatus = (sequelize: any) => {
  try {
    const pool = sequelize.connectionManager?.pool;
    if (pool) {
      console.log(`\n🏊 [${new Date().toISOString()}] Database Pool Status:`);
      console.log(`   Size: ${pool.size || 0}`);
      console.log(`   Available: ${pool.available || 0}`);
      console.log(`   Using: ${pool.using || 0}`);
      console.log(`   Waiting: ${pool.waiting || 0}`);
    }
  } catch (error: any) {
    console.log(`   ❌ Could not get pool status: ${error.message}`);
  }
};