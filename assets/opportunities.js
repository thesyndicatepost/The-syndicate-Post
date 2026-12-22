(() => {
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
