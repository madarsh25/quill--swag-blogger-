import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const getSslConfig = () => {
    if (process.env.DB_CA_CERT) {
        return {
            ca: process.env.DB_CA_CERT.replace(/\\n/g, "\n"),
            rejectUnauthorized: true,
        };
    }

    const certPath = process.env.DB_CA_CERT_PATH || path.resolve(process.cwd(), "ca.pem");
    if (fs.existsSync(certPath)) {
        return {
            ca: fs.readFileSync(certPath, "utf8"),
            rejectUnauthorized: true,
        };
    }

    if (process.env.DB_SSL === "true" || process.env.DB_HOST?.includes("aivencloud.com")) {
        throw new Error(
            "Aiven SSL requires a CA certificate. Set DB_CA_CERT, DB_CA_CERT_PATH, or place ca.pem in the project root."
        );
    }

    return undefined;
};

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    ssl: getSslConfig(),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

export default pool;
