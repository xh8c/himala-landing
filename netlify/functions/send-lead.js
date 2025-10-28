// Netlify Function: send-lead
// Sends form submissions to your email using Resend API without exposing the key.

export default async (req, res) => {
  try {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Allow', 'POST');
      return res.end('Method Not Allowed');
    }

    // Read JSON body safely
    const body = await new Promise((resolve, reject) => {
      let data = '';
      req.on('data', chunk => (data += chunk));
      req.on('end', () => {
        try { resolve(JSON.parse(data || '{}')); }
        catch (e) { reject(e); }
      });
    });

    const { name, phone, treatment, preferredTime } = body;

    if (!name || !phone) {
      res.statusCode = 400;
      return res.end('Missing required fields');
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      res.statusCode = 500;
      return res.end('Missing RESEND_API_KEY');
    }

    // Configure these two in Netlify env or hardcode if you like pain
    const FROM = process.env.RESEND_FROM || 'Himala BCN <noreply@YOURDOMAIN.com>'; // must be a verified sender in Resend
    const TO = process.env.LEADS_TO   || 'owner@example.com';

    const html = `
      <h2>New Himala BCN Lead</h2>
      <p><b>Name:</b> ${escapeHtml(name)}</p>
      <p><b>Phone:</b> ${escapeHtml(phone)}</p>
      <p><b>Treatment:</b> ${escapeHtml(treatment || 'Not specified')}</p>
      <p><b>Preferred time:</b> ${escapeHtml(preferredTime || 'Not specified')}</p>
    `;

    const payload = {
      from: FROM,
      to: [TO],
      subject: 'New Booking Lead — Himala BCN',
      html
    };

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const text = await r.text();
      console.error('Resend error:', r.status, text);
      res.statusCode = 502;
      return res.end('Email provider error');
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    return res.end('Server error');
  }
};

// tiny sanitizer
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
