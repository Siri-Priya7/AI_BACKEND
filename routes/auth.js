import express from 'express';
import admin from '../firebaseAdmin.js';
import { BrevoClient } from '@getbrevo/brevo';
import { buildSignInEmailHtml } from '../emailTemplates/signInEmail.js';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

const brevo = new BrevoClient({ apiKey: process.env.BREVO_API_KEY });

router.post('/send-signin-link', async (req, res) => {
  const { email } = req.body;

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  try {
    const actionCodeSettings = {
      url: `${process.env.FRONTEND_URL}/login`,
      handleCodeInApp: true,
    };

    const link = await admin.auth().generateSignInWithEmailLink(email, actionCodeSettings);

    await brevo.transactionalEmails.sendTransacEmail({
      subject: 'Sign in to Templyt',
      htmlContent: buildSignInEmailHtml({ link, email }),
      sender: {
        name: process.env.EMAIL_FROM_NAME || 'Templyt',
        email: process.env.EMAIL_FROM,
      },
      to: [{ email }],
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('send-signin-link error:', err.message || err);
    return res.status(500).json({ error: 'Could not send sign-in link. Please try again.' });
  }
});

export default router;