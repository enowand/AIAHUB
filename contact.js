(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;

  const feedback = document.getElementById('contact-form-note');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const values = new FormData(form);
    const subject = '[AIA Hub] ' + String(values.get('topic') || 'General enquiry');
    const body = [
      'Name: ' + String(values.get('name') || '').trim(),
      'Reply email: ' + String(values.get('email') || '').trim(),
      'Topic: ' + String(values.get('topic') || '').trim(),
      '',
      String(values.get('message') || '').trim()
    ].join('\n');
    feedback.textContent = 'Opening your email app with this message ready to review and send.';
    window.location.href = 'mailto:info@aiacademy.ac.ug?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}());
