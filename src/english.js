import './english.css';
import './meta-pixel.js';

const form = document.querySelector('[data-en-lead-form]');
if (form) {
  const status = form.querySelector('[role="status"]');
  const submit = form.querySelector('button[type="submit"]');
  let submitting = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;
    const fields = new FormData(form);
    const payload = {
      nombre: String(fields.get('name') || '').trim(),
      email: String(fields.get('email') || '').trim(),
      telefono: String(fields.get('phone') || '').trim(),
      web: String(fields.get('website') || '').trim(),
      fecha: String(fields.get('date') || ''),
      hora: String(fields.get('time') || ''),
      preguntas: `[English enquiry: ${location.pathname}]\n${String(fields.get('message') || '').trim()}`,
      company: String(fields.get('company') || ''),
    };
    submitting = true;
    submit.disabled = true;
    submit.textContent = 'Sending your request…';
    status.dataset.state = 'pending';
    status.textContent = 'Please wait while we save your request.';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw new Error('Request not saved');
      status.dataset.state = 'success';
      status.textContent = 'Thank you. Your request has been saved. We will email you to discuss your product and confirm a suitable call time.';
      form.reset();
      // Conversion only follows a confirmed successful save and respects existing consent.
      if (!payload.company) window.sevenaiTrackLead?.();
    } catch {
      status.dataset.state = 'error';
      status.textContent = 'We could not confirm that your request was saved. Your details are still here. Please try again or email contact@sevenaii.com.';
    } finally {
      clearTimeout(timeout);
      submitting = false;
      submit.disabled = false;
      submit.textContent = 'Discuss my product';
    }
  });
}
