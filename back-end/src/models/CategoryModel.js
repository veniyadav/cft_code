import { getPool } from '../config/db.js';

async function createCategory(name) {
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO categories (name) VALUES (?)', [name]);
  const id = result.insertId;
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0];
}

async function getAllCategories() {
  const pool = getPool();
  const [rows] = await pool.query(`
    SELECT c.*, COUNT(s.id) as serviceCount
    FROM categories c
    LEFT JOIN services s ON s.category_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);
  return rows;
}

async function getCategoryById(id) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0];
}

async function updateCategory(id, name) {
  const pool = getPool();
  await pool.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
  const [rows] = await pool.query('SELECT * FROM categories WHERE id = ?', [id]);
  return rows[0];
}

async function deleteCategory(id) {
  const pool = getPool();
  const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export { createCategory, getAllCategories, getCategoryById, updateCategory, deleteCategory };
