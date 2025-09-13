import { getCategoryById } from '../models/CategoryModel.js';
import { deleteService, getServiceById, getServicesByCategory } from '../models/ServiceModel.js';
import { getPriceOptionsByService } from '../models/PriceOptionModel.js';
import { getPool } from '../config/db.js';

const SERVICE_TYPES = ['Normal', 'VIP'];
const PRICE_TYPES = ['Hourly', 'Weekly', 'Monthly'];

function validatePriceOption(o) {
  if (!o.duration) return 'duration required';
  if (o.price === undefined || isNaN(Number(o.price))) return 'price required and must be a number';
  if (!o.type || !PRICE_TYPES.includes(o.type)) return `price option type must be one of ${PRICE_TYPES.join(', ')}`;
  return null;
}

async function addService(req, res) {
  const pool = getPool();
  const { categoryId } = req.params;
  const { name, type = 'Normal', priceOptions = [] } = req.body;

  try {
    if (!name) return res.status(400).json({ error: 'name required' });
    if (!SERVICE_TYPES.includes(type)) return res.status(400).json({ error: `type must be one of ${SERVICE_TYPES.join(', ')}` });

    const category = await getCategoryById(categoryId);
    if (!category) return res.status(404).json({ error: 'Category not found' });

    // transaction
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [r] = await conn.query('INSERT INTO services (category_id, name, type) VALUES (?, ?, ?)', [categoryId, name, type]);
      const serviceId = r.insertId;

      if (priceOptions && priceOptions.length) {
        for (const o of priceOptions) {
          const err = validatePriceOption(o);
          if (err) {
            await conn.rollback();
            conn.release();
            return res.status(400).json({ error: `Invalid price option: ${err}` });
          }
        }
        const values = priceOptions.map(po => [serviceId, po.duration, po.price, po.type]);
        const placeholders = priceOptions.map(() => '(?, ?, ?, ?)').join(', ');
        await conn.query(`INSERT INTO price_options (service_id, duration, price, type) VALUES ${placeholders}`, values.flat());
      }

      await conn.commit();
      conn.release();

      const service = await getServiceById(serviceId);
      service.priceOptions = await getPriceOptionsByService(serviceId);
      res.status(201).json({ service });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function listServices(req, res) {
  try {
    const { categoryId } = req.params;
    const cat = await getCategoryById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });

    const services = await getServicesByCategory(categoryId);
    const results = [];
    for (const s of services) {
      const options = await getPriceOptionsByService(s.id);
      results.push({ ...s, priceOptions: options });
    }
    res.json({ services: results });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function updateService(req, res) {
  const pool = getPool();
  const { categoryId, serviceId } = req.params;
  const { name, type, priceOptions = [] } = req.body;

  try {
    const cat = await getCategoryById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });

    const service = await getServiceById(serviceId);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    if (String(service.category_id) !== String(categoryId)) {
      return res.status(400).json({ error: 'Service does not belong to category' });
    }

    if (type && !SERVICE_TYPES.includes(type)) {
      return res.status(400).json({ error: 'Invalid service type' });
    }

    for (const po of priceOptions) {
      if (po.id && isNaN(Number(po.id))) {
        return res.status(400).json({ error: 'price option id must be numeric' });
      }
      const err = validatePriceOption(po);
      if (err) return res.status(400).json({ error: `Invalid price option: ${err}` });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      if (name || type) {
        const updates = [];
        const params = [];
        if (name) {
          updates.push('name = ?');
          params.push(name);
        }
        if (type) {
          updates.push('type = ?');
          params.push(type);
        }
        params.push(serviceId);
        await conn.query(`UPDATE services SET ${updates.join(', ')} WHERE id = ?`, params);
      }

      const incomingIds = [];

      for (const po of priceOptions) {
        if (po.id) {
          await conn.query(
            'UPDATE price_options SET duration = ?, price = ?, type = ? WHERE id = ? AND service_id = ?',
            [po.duration, po.price, po.type, po.id, serviceId]
          );
          incomingIds.push(Number(po.id));
        } else {
          const [result] = await conn.query(
            'INSERT INTO price_options (service_id, duration, price, type) VALUES (?, ?, ?, ?)',
            [serviceId, po.duration, po.price, po.type]
          );
          incomingIds.push(result.insertId);
        }
      }

      if (incomingIds.length) {
        const placeholders = incomingIds.map(() => '?').join(', ');
        await conn.query(
          `DELETE FROM price_options WHERE service_id = ? AND id NOT IN (${placeholders})`,
          [serviceId, ...incomingIds]
        );
      } else {
        await conn.query('DELETE FROM price_options WHERE service_id = ?', [serviceId]);
      }

      await conn.commit();
      conn.release();

      const updatedService = await getServiceById(serviceId);
      updatedService.priceOptions = await getPriceOptionsByService(serviceId);
      res.json({ service: updatedService });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteServiceCont(req, res) {
  try {
    const { categoryId, serviceId } = req.params;
    const cat = await getCategoryById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });

    const service = await getServiceById(serviceId);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    if (String(service.category_id) !== String(categoryId)) return res.status(400).json({ error: 'Service does not belong to category' });

    const ok = await deleteService(serviceId);
    if (!ok) return res.status(500).json({ error: 'Failed to delete service' });
    res.json({ message: 'Service deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export { addService, listServices, updateService };
