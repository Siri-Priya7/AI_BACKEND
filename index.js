import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDb } from './initDb.js';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profile.js';
import sitesRouter from './routes/sites.js';
import uploadRouter from './routes/upload.js';
import aiRouter from './routes/ai.js';
import adminRouter from './routes/admin.js';

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Database
initDb();

app.get('/', (req, res) => {
  res.json({ status: 'Backend is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/sites', sitesRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/ai', aiRouter);
app.use('/api/admin', adminRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});