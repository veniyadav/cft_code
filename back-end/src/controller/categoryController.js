import { getAllCategories, getCategoryById, updateCategory, deleteCategory, createCategory } from '../models/CategoryModel.js';
import { getServicesByCategory } from '../models/ServiceModel.js';

export async function createCategoryCont(req, res) {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const existing = await getAllCategories();
    const created = await createCategory(name);
    res.status(201).json({ category: created });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Category already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listCategories(req, res) {
  try {
    const cats = await getAllCategories();
    res.json({ categories: cats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function updateCategoryCont(req, res) {
  try {
    const { categoryId } = req.params;
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const cat = await getCategoryById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    const updated = await updateCategory(categoryId, name);
    res.json({ category: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function deleteCategoryCont(req, res) {
  try {
    const { categoryId } = req.params;
    const cat = await getCategoryById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    const services = await getServicesByCategory(categoryId);
    if (services.length > 0) return res.status(400).json({ error: 'Category not empty. Remove services first.' });

    const ok = await deleteCategory(categoryId);
    if (!ok) return res.status(500).json({ error: 'Failed to delete' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

