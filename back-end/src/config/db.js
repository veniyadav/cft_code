import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
dotenv.config();

let pool = null;

async function initDB() {
  const {
    DB_HOST, DB_USER, DB_PASSWORD, DB_NAME,
    ADMIN_EMAIL, ADMIN_PASSWORD
  } = process.env;

  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error('Missing DB env vars. See .env.example');
  }

  const tmpConn = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD
  });

  await tmpConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
  await tmpConn.end();

  // Main pool
  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id INT AUTO_INCREMENT PRIMARY KEY,
      category_id INT NOT NULL,
      name VARCHAR(255) NOT NULL,
      type ENUM('Normal','VIP') NOT NULL DEFAULT 'Normal',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS price_options (
      id INT AUTO_INCREMENT PRIMARY KEY,
      service_id INT NOT NULL,
      duration VARCHAR(50) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      type ENUM('Hourly','Weekly','Monthly') NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
    )
  `);

  // Seed admin user
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    
    console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set in .env ');
  } else {
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);
    if (rows.length === 0) {
        console.log("password : ", ADMIN_PASSWORD);
      const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await pool.query('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [ADMIN_EMAIL, hashed, 'admin']);
      console.log('Seeded admin user:', ADMIN_EMAIL);
    } else {
      console.log('Admin user already exists:', ADMIN_EMAIL);
    }
  }

  return pool;
}

function getPool() {
  if (!pool) throw new Error('DB not initialized. Call initDB() first.');
  return pool;
}

export { initDB, getPool };
