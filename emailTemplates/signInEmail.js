export function buildSignInEmailHtml({ link, email }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Sign in to Templyt</title>
</head>
<body style="margin:0; padding:0; background-color:#f9fafb; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb; padding: 48px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 440px; background-color:#ffffff; border-radius: 24px; border: 1px solid rgba(148,163,184,0.3); box-shadow: 0 12px 40px -12px rgba(0,0,0,0.08); overflow: hidden;">

          <tr>
            <td style="padding: 44px 40px 24px; text-align: center;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto 24px;">
                <tr>
                  <td style="width:48px; height:48px; border-radius: 16px; text-align:center; vertical-align:middle; background-color:#0a1b33;">
                    <span style="font-size:20px; color:#ffffff; line-height:48px;">&#9998;</span>
                  </td>
                </tr>
              </table>
              <h1 style="margin:0; color:#0a1b33; font-size:22px; font-weight:600; letter-spacing:-0.01em;">
                Sign in to Templyt
              </h1>
              <p style="margin:10px 0 0; color:#64748b; font-size:14px; line-height:1.5;">
                Pick up where you left off, or start a new draft.<br/>
                Use the button below to sign in as<br/>
                <span style="color:#0a1b33; font-weight:600;">${escapeHtml(email)}</span>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 8px 40px 32px; text-align: center;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 auto; width: 100%;">
                <tr>
                  <td style="border-radius: 9999px; background-color:#0a1b33;">
                    <a href="${link}" target="_blank"
                       style="display:block; padding: 14px 36px; font-size:14px; font-weight:600; color:#ffffff; text-decoration:none; border-radius:9999px; text-align:center;">
                      Send sign-in link &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
          
          </tr>

          <tr>
            <td style="padding: 0 40px;">
              <div style="border-top: 1px solid #f1f5f9;"></div>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 40px 40px; text-align: center;">
              <p style="margin:0; color:#94a3b8; font-size:12px; line-height:1.6;">
                This link expires in 1 hour and can only be used once.<br/>
                If you didn't request this, you can safely ignore this email.
              </p>
              <p style="margin:16px 0 0; color:#cbd5e1; font-size:11px; font-weight:600; letter-spacing:0.04em; text-transform:uppercase;">
                &mdash; The Templyt Team
              </p>
            </td>
          </tr>

        </table>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 440px; margin-top: 20px;">
          <tr>
            <td style="text-align:center;">
              <p style="margin:0; color:#cbd5e1; font-size:11px;">
                Templyt &middot; Sent because someone requested a sign-in link for this email.
              </p>
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}