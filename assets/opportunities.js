(() => {
  // British racing ages advance on 1 January. Keep the dated fallback for non-JS readers.
  const year = Number(new Intl.DateTimeFormat('en-GB', {year:'numeric', timeZone:'Europe/London'}).format(new Date()));
  document.querySelectorAll('.horse [data-foaled]').forEach(label => {
    const age = year - Number(label.dataset.foaled);
    label.textContent = age + (age === 1 ? ' year old' : ' years old');
    const female = label.closest('.horse').querySelector('[data-female]');
    if (female) female.textContent = age < 5 ? 'filly' : 'mare';
  });

  // Direct horse links should work even when the trainer panel starts closed.
  function revealListing() {
    const target = document.getElementById(location.hash.slice(1));
    const yard = target?.closest('details.yard');
    if (yard && !yard.open) {
      yard.open = true;
      target.scrollIntoView({block: 'start'});
    }
  }
  window.addEventListener('hashchange', revealListing);
  revealListing();

  const form = document.getElementById('listing-form');
  const draft = document.getElementById('draft');
  const text = draft.querySelector('textarea');
  const status = draft.querySelector('[role=status]');
  const reset = () => { draft.hidden = true; status.textContent = ''; };
  form.addEventListener('input', reset);
  document.querySelectorAll('a[data-type]').forEach(link => {
    link.addEventListener('click', () => {
      form.elements.namedItem('type').value = link.dataset.type;
      reset();
    });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const lines = ['Please consider this horse for Syndication Opportunities.', ''];
    for (const [key, value] of fields) {
      const field = form.elements.namedItem(key);
      const label = field.labels[0].firstChild.textContent;
      lines.push(label + ': ' + value.trim());
    }
    text.value = lines.join('\n');
    const subject = 'Syndication opportunity – ' + fields.get('horse').trim();
    document.getElementById('open-draft').href = 'mailto:thesyndicatepostuk@gmail.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
    draft.hidden = false;
    draft.querySelector('h3').focus();
  });
  document.getElementById('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      status.textContent = 'Copied';
    } catch {
      text.focus();
      text.select();
      status.textContent = 'Text selected. Use Copy on your device.';
    }
  });
  form.hidden = false;
})();
