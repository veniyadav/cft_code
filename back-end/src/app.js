import express from 'express';
import dotenv from "dotenv";
import cors from 'cors';
import { initDB } from './config/db.js';
import authRoutes from './router/authRoutes.js';
import categoryRoutes from './router/categoryRoutes.js';
dotenv.config();

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.get('/', (req, res) => res.json({ ok: true, message: 'CFT API running' }));

app.use('/auth', authRoutes);
app.use('/', categoryRoutes);

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to initialize DB:', err);
    process.exit(1);
  });
