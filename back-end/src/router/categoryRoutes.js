import express from 'express';
import { authenticate, authorizeAdmin } from '../middlware/auth.js';
import {  createCategoryCont, deleteCategoryCont, listCategories, updateCategoryCont } from '../controller/categoryController.js';
import { addService, deleteServiceCont, listServices, updateService } from '../controller/serviceController.js';
const router = express.Router();

router.post('/category', authenticate, authorizeAdmin, createCategoryCont);
router.get('/categories', authenticate, listCategories);
router.put('/category/:categoryId', authenticate, authorizeAdmin, updateCategoryCont);
router.delete('/category/:categoryId', authenticate, authorizeAdmin, deleteCategoryCont);

router.post('/category/:categoryId/service', authenticate, authorizeAdmin, addService);
router.get('/category/:categoryId/services', authenticate, listServices);
router.put('/category/:categoryId/service/:serviceId', authenticate, authorizeAdmin, updateService);
router.delete('/category/:categoryId/service/:serviceId', authenticate, authorizeAdmin, deleteServiceCont);

export default router;
