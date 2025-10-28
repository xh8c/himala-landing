const form = document.getElementById('leadForm');
const statusEl = document.getElementById('formStatus');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = 'Sending...';

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const r = await fetch('/.netlify/functions/send-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      throw new Error('Network or provider error');
    }

    statusEl.textContent = "Thanks! We'll WhatsApp you within 10 minutes.";
    form.reset();
  } catch (err) {
    console.error(err);
    statusEl.textContent = 'Submission failed. Try again or message us on WhatsApp.';
  }
});
