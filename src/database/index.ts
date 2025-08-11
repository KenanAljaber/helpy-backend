import { DataTypes, Sequelize } from "sequelize";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

// Load environment variables once
dotenv.config({ path: ".env" });

interface DatabaseInterface {
  [key: string]: any;
  sequelize: Sequelize;
  Sequelize: typeof Sequelize;
}

let sequelizeInstance: Sequelize | null = null;
let database: DatabaseInterface | null = null;
let modelsLoaded = false;

export default async function initializeModels(connect = true): Promise<DatabaseInterface> {
  
  // Create Sequelize instance only once
  if (!sequelizeInstance) {
    console.log("Initializing database models...");
    sequelizeInstance = new Sequelize({
      host: process.env.DATABASE_HOST || "localhost",
      port: parseInt(process.env.DATABASE_PORT || "5432"),
      database: process.env.DATABASE_NAME || "",
      username: process.env.DATABASE_USERNAME || "",
      password: process.env.DATABASE_PASSWORD || "",
      dialect: (process.env.DATABASE_DIALECT as any) || "postgres",
      logging: process.env.NODE_ENV === "development" ? console.log : false,
      
      // Connection pool configuration - THIS IS CRUCIAL
      pool: {
        max: 10,        // Maximum number of connections
        min: 0,         // Minimum number of connections
        acquire: 30000, // Maximum time (ms) to get connection before throwing error
        idle: 10000,    // Maximum time (ms) connection can be idle before being released
        evict: 1000,    // Time interval (ms) to run eviction to free idle connections
      },
      
      // Additional configuration for stability
      retry: {
        max: 3,         // Maximum retry attempts
      },
      
      // Connection timeout
      dialectOptions: {
        connectTimeout: 20000, // 20 seconds
        acquireConnectionTimeout: 20000,
        timeout: 20000,
      },
    });

    // Test connection if requested
    if (connect) {
      try {
        await sequelizeInstance.authenticate();
        console.log("✅ Database connection established successfully");
      } catch (error) {
        console.error("❌ Unable to connect to the database:", error);
        sequelizeInstance = null; // Reset instance on failure
        throw error;
      }
    }
  } 

  // Load models only once
  if (!modelsLoaded && sequelizeInstance) {
    database = await loadModels(sequelizeInstance);
    modelsLoaded = true;
  }else{
    // console.log("✅ Database models already loaded");
  }

  return database!;
}

async function loadModels(sequelize: Sequelize): Promise<DatabaseInterface> {
  const db: DatabaseInterface = {
    sequelize,
    Sequelize,
  };

  const modelsPath = path.join(__dirname, "models");
  
  // Check if models directory exists
  if (!fs.existsSync(modelsPath)) {
    console.warn(`⚠️  Models directory not found: ${modelsPath}`);
    return db;
  }

  try {
    // Load all model files
    const files = fs.readdirSync(modelsPath);
    const modelFiles = files.filter(file => 
      (file.endsWith(".ts") || file.endsWith(".js")) && 
      !file.startsWith("index")
    );

    console.log(`📁 Loading ${modelFiles.length} model files...`);

    for (const file of modelFiles) {
      try {
        const modelPath = path.join(modelsPath, file);
        const modelModule = require(modelPath);
        const modelDefinition = modelModule.default || modelModule;

        if (typeof modelDefinition === "function") {
          const model = modelDefinition(sequelize, DataTypes);
          if (model && model.name) {
            db[model.name] = model;
            // console.log(`✅ Loaded model: ${model.name}`);
          }
        } else {
          console.warn(`⚠️  Invalid model in file: ${file}`);
        }
      } catch (error) {
        console.error(`❌ Error loading model from ${file}:`, error);
      }
    }

    // Set up associations
    // console.log("🔗 Setting up model associations...");
    const modelNames = Object.keys(db).filter(key => 
      key !== "sequelize" && key !== "Sequelize"
    );

    for (const modelName of modelNames) {
      if (typeof db[modelName].associate === "function") {
        try {
          db[modelName].associate(db);
          // console.log(`✅ Associated model: ${modelName}`);
        } catch (error) {
          console.error(`❌ Error associating model ${modelName}:`, error);
        }
      }
    }

    console.log(`Successfully loaded ${modelNames.length} models`);
    
  } catch (error) {
    console.error("❌ Error during model loading:", error);
    throw error;
  }

  return db;
}

// Utility function to close database connection
export async function closeDatabaseConnection(): Promise<void> {
  if (sequelizeInstance) {
    try {
      await sequelizeInstance.close();
      console.log("🔌 Database connection closed");
      sequelizeInstance = null;
      database = null;
      modelsLoaded = false;
    } catch (error) {
      console.error("❌ Error closing database connection:", error);
      throw error;
    }
  }
}

// Utility function to get current connection status
// export function getDatabaseStatus(): {
//   isConnected: boolean;
//   modelsLoaded: boolean;
//   poolStatus?: any;
// } {
//   return {
//     isConnected: !!sequelizeInstance,
//     modelsLoaded,
//     poolStatus: sequelizeInstance?.connectionManager?.pool?.options || null,
//   };
// }

// Health check function
export async function healthCheck(): Promise<boolean> {
  if (!sequelizeInstance) return false;
  
  try {
    await sequelizeInstance.authenticate();
    return true;
  } catch (error) {
    console.error("Database health check failed:", error);
    return false;
  }
}