import { getPool } from '../config/db.js';

async function createPriceOption(serviceId, duration, price, type) {
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO price_options (service_id, duration, price, type) VALUES (?, ?, ?, ?)', [serviceId, duration, price, type]);
  const [rows] = await pool.query('SELECT * FROM price_options WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function createPriceOptionsBulk(serviceId, options = []) {
  if (!options.length) return [];
  const pool = getPool();
  const values = options.map(o => [serviceId, o.duration, o.price, o.type]);
  const placeholders = options.map(() => '(?, ?, ?, ?)').join(', ');
  const flat = values.flat();
  const sql = `INSERT INTO price_options (service_id, duration, price, type) VALUES ${placeholders}`;
  const [result] = await pool.query(sql, flat);
  const insertId = result.insertId;
  const [rows] = await pool.query('SELECT * FROM price_options WHERE service_id = ?', [serviceId]);
  return rows;
}

async function getPriceOptionsByService(serviceId) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT * FROM price_options WHERE service_id = ?', [serviceId]);
  return rows;
}

async function updatePriceOption(id, { duration, price, type }) {
  const pool = getPool();
  await pool.query('UPDATE price_options SET duration = ?, price = ?, type = ? WHERE id = ?', [duration, price, type, id]);
  const [rows] = await pool.query('SELECT * FROM price_options WHERE id = ?', [id]);
  return rows[0];
}

async function deletePriceOptionsNotIn(serviceId, ids = []) {
  const pool = getPool();
  if (!ids.length) {
    await pool.query('DELETE FROM price_options WHERE service_id = ?', [serviceId]);
    return;
  }
  const placeholders = ids.map(() => '?').join(', ');
  await pool.query(`DELETE FROM price_options WHERE service_id = ? AND id NOT IN (${placeholders})`, [serviceId, ...ids]);
}

async function deletePriceOptionsByService(serviceId) {
  const pool = getPool();
  await pool.query('DELETE FROM price_options WHERE service_id = ?', [serviceId]);
}

export {
  createPriceOption,
  createPriceOptionsBulk,
  getPriceOptionsByService,
  updatePriceOption,
  deletePriceOptionsNotIn,
  deletePriceOptionsByService
};
