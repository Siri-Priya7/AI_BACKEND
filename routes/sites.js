import express from 'express';
import pool from '../db.js';

const router = express.Router();

const DEFAULT_SECTIONS = ['hero', 'about', 'projects', 'contact'];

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
    sections: safeJson(row.sections, DEFAULT_SECTIONS),
    content: safeJson(row.content, null),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.get('/', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email is required.' });
  try {
    const [rows] = await pool.query('SELECT * FROM sites WHERE email = ? ORDER BY created_at DESC', [email]);
    return res.json({ sites: rows.map(formatSite) });
  } catch (err) {
    console.error('GET /api/sites failed:', err);
    return res.status(500).json({ error: 'Could not load websites.' });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM sites WHERE id = ? LIMIT 1', [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Website not found.' });
    return res.json({ site: formatSite(rows[0]) });
  } catch (err) {
    console.error('GET /api/sites/:id failed:', err);
    return res.status(500).json({ error: 'Could not load website.' });
  }
});

router.post('/', async (req, res) => {
  const { email, name, description, category, style, colorTheme, colorHex, font, features, sections, content } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'Email and name are required.' });
  try {
    const [result] = await pool.query(
      `INSERT INTO sites (email, name, description, category, style, color_theme, color_hex, font, features, sections, content, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft')`,
      [
        email, name, description || null, category || 'custom',
        style || 'Modern', colorTheme || 'Blue', colorHex || '#3b82f6',
        font || 'Professional',
        JSON.stringify(features || []),
        JSON.stringify(Array.isArray(sections) && sections.length ? sections : DEFAULT_SECTIONS),
        content ? JSON.stringify(content) : null,
      ]
    );
    const [rows] = await pool.query('SELECT * FROM sites WHERE id = ? LIMIT 1', [result.insertId]);
    return res.status(201).json({ site: formatSite(rows[0]) });
  } catch (err) {
    console.error('POST /api/sites failed:', err);
    return res.status(500).json({ error: 'Could not create website.' });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, description, category, style, colorTheme, colorHex, font, features, sections, content } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Website name is required.' });
  if (!Array.isArray(sections) || sections.length === 0) return res.status(400).json({ error: 'At least one section is required.' });
  try {
    const [result] = await pool.query(
      `UPDATE sites SET name=?, description=?, category=?, style=?, color_theme=?, color_hex=?, font=?, features=?, sections=?, content=? WHERE id=?`,
      [
        name, description || null, category || 'custom',
        style || 'Modern', colorTheme || 'Blue', colorHex || '#3b82f6',
        font || 'Professional',
        JSON.stringify(features || []),
        JSON.stringify(sections),
        content ? JSON.stringify(content) : null,
        id,
      ]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Website not found.' });
    const [rows] = await pool.query('SELECT * FROM sites WHERE id = ? LIMIT 1', [id]);
    return res.json({ site: formatSite(rows[0]) });
  } catch (err) {
    console.error('PUT /api/sites/:id failed:', err);
    return res.status(500).json({ error: 'Could not update website.' });
  }
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { status, slug } = req.body;
  if (!['draft', 'published'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  try {
    // If setting to published with a slug, update slug. Otherwise just update status.
    let query, params;
    if (slug) {
      query = 'UPDATE sites SET status=?, slug=? WHERE id=?';
      params = [status, slug, id];
    } else {
      query = 'UPDATE sites SET status=? WHERE id=?';
      params = [status, id];
    }
    
    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Website not found.' });
    const [rows] = await pool.query('SELECT * FROM sites WHERE id = ? LIMIT 1', [id]);
    return res.json({ site: formatSite(rows[0]) });
  } catch (err) {
    console.error('PATCH /api/sites/:id failed:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'That custom URL (slug) is already taken. Please choose another.' });
    }
    return res.status(500).json({ error: 'Could not update website.' });
  }
});

router.get('/public/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM sites WHERE slug = ? AND status = "published" LIMIT 1', [slug]);
    if (rows.length === 0) return res.status(404).json({ error: 'Published website not found.' });
    return res.json({ site: formatSite(rows[0]) });
  } catch (err) {
    console.error('GET /api/sites/public/:slug failed:', err);
    return res.status(500).json({ error: 'Could not load published website.' });
  }
});

export default router;