import pool from './db.js';

export async function initDb() {
  try {
    console.log('Initializing database tables...');
    
    // Create sites table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sites (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100) DEFAULT 'custom',
        style VARCHAR(100) DEFAULT 'Modern',
        color_theme VARCHAR(100) DEFAULT 'Blue',
        color_hex VARCHAR(20) DEFAULT '#3b82f6',
        font VARCHAR(100) DEFAULT 'Professional',
        features JSON,
        sections JSON,
        content JSON,
        status ENUM('draft', 'published') DEFAULT 'draft',
        slug VARCHAR(255) UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('Database tables initialized successfully.');
  } catch (err) {
    console.error('Error initializing database tables:', err);
  }
}
