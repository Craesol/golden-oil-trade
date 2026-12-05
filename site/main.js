(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
  // Contact form (FormSubmit): send via fetch, then go to the thank-you page
  var UK = document.documentElement.lang === 'uk';
  var T = UK
    ? { sending: 'Надсилання…', send: 'Надіслати запит', subject: 'Запит із сайту (UA): ', other: 'Загальне', error: 'На жаль, не вдалося надіслати повідомлення. Спробуйте ще раз за кілька хвилин.' }
    : { sending: 'Sending…', send: 'Send inquiry', subject: 'Website inquiry: ', other: 'General', error: 'Sorry, your message could not be sent. Please try again in a few minutes.' };
  var form = document.getElementById('inquiry');
  if (form) {
    var status = document.getElementById('form-status');
    var showStatus = function (msg) { status.textContent = msg; status.classList.remove('hidden'); };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = T.sending;
      var data = Object.fromEntries(new FormData(form));
      var topic = form.querySelector('#topic');
      data._subject = T.subject + (topic.options[topic.selectedIndex].text || T.other) + ' — ' + (data.company || '');
      data._replyto = data.email;
      fetch(form.getAttribute('data-endpoint'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (String(res.success) === 'true') { location.href = 'thanks.html'; }
        else { throw new Error(res.message || 'failed'); }
      }).catch(function (err) {
        console.warn('Form error:', err && err.message);
        showStatus(T.error);
        btn.disabled = false; btn.textContent = T.send;
      });
    });
  }
  // Preselect inquiry type from ?topic= on the contact page
  var sel = document.getElementById('topic');
  if (sel) {
    var t = new URLSearchParams(location.search).get('topic');
    if (t) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === t) { sel.selectedIndex = i; break; }
      }
    }
  }
})();
