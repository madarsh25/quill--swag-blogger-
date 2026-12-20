import pool from './config/db.js';
import app from './app.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
    try{
        await pool.query('SELECT 1');
        console.log('Database connection successful');
        
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch(error){
        console.error('server failed due to:', error);
        process.exit(1);
    }
}

startServer();