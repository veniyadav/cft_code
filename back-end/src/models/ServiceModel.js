import { getPool } from '../config/db.js';

async function createService(categoryId, name, type = 'Normal') {
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO services (category_id, name, type) VALUES (?, ?, ?)', [categoryId, name, type]);
  const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function getServicesByCategory(categoryId) {
  const pool = getPool();
  const [services] = await pool.query('SELECT * FROM services WHERE category_id = ?', [categoryId]);
  return services;
}

async function getServiceById(serviceId) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM services WHERE id = ?', [serviceId]);
  return rows[0];
}

async function updateService(serviceId, fields) {
  const pool = getPool();
  const updates = [];
  const params = [];
  if (fields.name) { updates.push('name = ?'); params.push(fields.name); }
  if (fields.type) { updates.push('type = ?'); params.push(fields.type); }
  if (updates.length === 0) {
    return await getServiceById(serviceId);
  }
  params.push(serviceId);
  await pool.query(`UPDATE services SET ${updates.join(', ')} WHERE id = ?`, params);
  return await getServiceById(serviceId);
}

async function deleteService(serviceId) {
  const pool = getPool();
  const [result] = await pool.query('DELETE FROM services WHERE id = ?', [serviceId]);
  return result.affectedRows > 0;
}

export { createService, getServicesByCategory, getServiceById, updateService, deleteService };
