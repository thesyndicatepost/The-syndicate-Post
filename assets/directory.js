(() => {
  const form = document.getElementById('directory-search');
  const input = document.getElementById('syndicate-search');
  const sections = [...document.querySelectorAll('[data-directory-section]')];
  const normalise = value => value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const entries = sections.map(section => [...section.querySelectorAll('article, li')].map(item => ({
    item, name: normalise(item.dataset.name || item.textContent)
  })));
  function draw() {
    const words = input.value.split(/\s+/).map(normalise).filter(Boolean);
    let found = false;
    sections.forEach((section,index) => {
      let count = 0;
      for (const {item,name} of entries[index]) {
        item.hidden = !words.every(word => name.includes(word)) || (words.length && item.hasAttribute('data-profile-duplicate'));
        if (!item.hidden) count++;
      }
      section.hidden = !count;
      if (count) found = true;
    });
    document.getElementById('directory-empty').hidden = found;
  }
  form.hidden = false;
  form.addEventListener('submit', event => {event.preventDefault(); draw();});
  input.addEventListener('input', draw);
  input.addEventListener('search', draw);
  window.addEventListener('pageshow', draw);
  for (const link of document.querySelectorAll('.sp-tools nav a')) {
    link.addEventListener('click', () => { input.value=''; draw(); });
  }
  draw();
})();
