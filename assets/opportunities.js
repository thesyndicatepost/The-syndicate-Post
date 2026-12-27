(() => {
  // British racing ages advance on 1 January. Keep the dated fallback for non-JS readers.
  const year = Number(new Intl.DateTimeFormat('en-GB', {year:'numeric', timeZone:'Europe/London'}).format(new Date()));
  document.querySelectorAll('.horse [data-foaled]').forEach(label => {
    const age = year - Number(label.dataset.foaled);
    label.textContent = age + (age === 1 ? ' year old' : ' years old');
    const female = label.closest('.horse').querySelector('[data-female]');
    if (female) female.textContent = age < 5 ? 'filly' : 'mare';
  });

  const form = document.getElementById('listing-form');
  const draft = document.getElementById('draft');
  if (!form || !draft) return;

  // Preserve existing links to the yard and individual horses on the original page.
  function openLegacyLink() {
    const yard = document.getElementById('ender-racing');
    if (!yard) return;
    const hash = location.hash;
    if (hash === '#ender-racing') location.replace(yard.href);
    else if (['#nanny-park', '#its-only-fun', '#inspiring-speeches'].includes(hash)) {
      location.replace(yard.href + hash);
    }
  }
  window.addEventListener('hashchange', openLegacyLink);
  openLegacyLink();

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
