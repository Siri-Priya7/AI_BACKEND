import express from 'express';
import pool from '../db.js';

const router = express.Router();

/**
 * GET /api/profile?email=user@example.com
 * Used by ProfileSetupModal (on first login) and Profile.jsx (on load).
 */
router.get('/', async (req, res) => {
  const { email } = req.query;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM profiles WHERE email = ? LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      return res.json({ exists: false });
    }

    return res.json({ exists: true, profile: rows[0] });
  } catch (err) {
    console.error('GET /api/profile failed:', err);
    return res.status(500).json({ error: 'Could not load profile.' });
  }
});

/**
 * POST /api/profile
 * First-time creation, called once by ProfileSetupModal.
 * Fails with 409 if a profile already exists for that email.
 */
router.post('/', async (req, res) => {
  const { email, name, gender, qualification, date_of_birth, phone, occupation } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required.' });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id FROM profiles WHERE email = ? LIMIT 1',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({ error: 'Profile already exists for this email.' });
    }

    await pool.query(
      `INSERT INTO profiles (email, name, gender, qualification, date_of_birth, phone, occupation)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        email,
        name,
        gender || null,
        qualification || null,
        date_of_birth || null,
        phone || null,
        occupation || null,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM profiles WHERE email = ? LIMIT 1', [email]);

    return res.status(201).json({ profile: rows[0] });
  } catch (err) {
    console.error('POST /api/profile failed:', err);
    return res.status(500).json({ error: 'Could not save profile.' });
  }
});

/**
 * PUT /api/profile
 * Edits from the Profile page. 404s if no row exists yet for that email
 * (shouldn't happen in practice since ProfileSetupModal runs first).
 */
router.put('/', async (req, res) => {
  const { email, name, gender, qualification, date_of_birth, phone, occupation } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Email and name are required.' });
  }

  try {
    const [result] = await pool.query(
      `UPDATE profiles
       SET name = ?, gender = ?, qualification = ?, date_of_birth = ?, phone = ?, occupation = ?
       WHERE email = ?`,
      [
        name,
        gender || null,
        qualification || null,
        date_of_birth || null,
        phone || null,
        occupation || null,
        email,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'No profile found for this email.' });
    }

    const [rows] = await pool.query('SELECT * FROM profiles WHERE email = ? LIMIT 1', [email]);

    return res.json({ profile: rows[0] });
  } catch (err) {
    console.error('PUT /api/profile failed:', err);
    return res.status(500).json({ error: 'Could not update profile.' });
  }
});

export default router;