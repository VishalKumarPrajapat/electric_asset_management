

import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

export const sequelize = new Sequelize(
    process.env.DB_NAME as string,
    process.env.DB_USER as string,
    process.env.DB_PASSWORD as string,
    {
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '3306'),
        dialect: "mysql",
        timezone: "+05:30",
        logging: false,
         
        pool: {
            max: 20,           // Max connections
            min: 0,            // Min connections
            acquire: 60000,    // Connection acquire timeout (60 sec) 
            idle: 10000        // Idle timeout (10 sec)
        },
        
        //   VALID DIALECT OPTIONS
        dialectOptions: {
            connectTimeout: 600000,  
            socketPath: undefined
        }, 
        retry: {
            match: [
                /SequelizeConnectionError/,
                /SequelizeConnectionRefusedError/,
                /ECONNRESET/,
                /ETIMEDOUT/
            ],
            max: 5
        }
    }
);
