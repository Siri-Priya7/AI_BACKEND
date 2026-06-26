import express from 'express';
import pool from '../db.js';

const router = express.Router();

function safeJson(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === 'object') return value;
  try { return JSON.parse(value); } catch { return fallback; }
}

function formatSite(row) {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    description: row.description,
    category: row.category,
    style: row.style,
    colorTheme: row.color_theme,
    colorHex: row.color_hex,
    font: row.font,
    features: safeJson(row.features, []),
    sections: safeJson(row.sections, []),
    content: safeJson(row.content, null),
    status: row.status,
    slug: row.slug,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Basic Admin Login Route
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'admin') {
    // In a real application, issue a JWT token here.
    // For this simple manual implementation, we just return a success payload.
    return res.json({ success: true, token: 'admin-manual-token-12345' });
  }
  
  return res.status(401).json({ error: 'Invalid credentials.' });
});

// Middleware to protect admin routes
const requireAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== 'Bearer admin-manual-token-12345') {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  next();
};

// Fetch all sites for the admin dashboard
router.get('/sites', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sites ORDER BY created_at DESC');
    return res.json({ sites: rows.map(formatSite) });
  } catch (err) {
    console.error('GET /api/admin/sites failed:', err);
    return res.status(500).json({ error: 'Could not load websites.' });
  }
});

// Delete a site (Admin)
router.delete('/sites/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM sites WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Website not found.' });
    return res.json({ success: true, message: 'Website deleted successfully.' });
  } catch (err) {
    console.error('DELETE /api/admin/sites/:id failed:', err);
    return res.status(500).json({ error: 'Could not delete website.' });
  }
});

// Toggle publish status (Admin)
router.patch('/sites/:id/status', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['draft', 'published'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  
  try {
    const [result] = await pool.query('UPDATE sites SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Website not found.' });
    return res.json({ success: true, message: 'Status updated.' });
  } catch (err) {
    console.error('PATCH /api/admin/sites/:id/status failed:', err);
    return res.status(500).json({ error: 'Could not update status.' });
  }
});

export default router;
