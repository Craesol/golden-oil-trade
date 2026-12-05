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
  // Contact form (Web3Forms): send via fetch, then go to the thank-you page
  var form = document.getElementById('inquiry');
  if (form) {
    var status = document.getElementById('form-status');
    var showStatus = function (msg) { status.textContent = msg; status.classList.remove('hidden'); };
    var key = form.querySelector('[name="access_key"]').value;
    var configured = key && key.indexOf('YOUR_') !== 0;
    if (!configured) {
      showStatus('The online form is being set up and cannot send messages yet. Please check back shortly.');
      form.querySelector('button[type="submit"]').disabled = true;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!configured) return;
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = 'Sending…';
      var data = Object.fromEntries(new FormData(form));
      var topic = form.querySelector('#topic');
      data.subject = 'Website inquiry: ' + (topic.options[topic.selectedIndex].text || 'General');
      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res.success) { location.href = 'thanks.html'; }
        else { throw new Error(res.message); }
      }).catch(function () {
        showStatus('Sorry, your message could not be sent. Please try again in a few minutes.');
        btn.disabled = false; btn.textContent = 'Send inquiry';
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
