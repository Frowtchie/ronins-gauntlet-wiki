/* The pages work without this. It adds the search, the menu on phones, and rarity and level on technique cards. */

const $ = (selector) => document.querySelector(selector);

/* ----- menu on small screens ----- */

const button = $('.menu-button');
button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
});
document.body.classList.add('scripted');

/* ----- search ----- */

const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ’']/g, '');
const entries = (window.WIKI ?? []).map((e) => ({ ...e, key: plain(e.name), all: plain(`${e.name} ${e.kind} ${e.text}`) }));
const input = $('#search');
const results = $('#results');
$('.search').hidden = false;

/** Names that begin with it first, then names that hold it, then everything else that mentions it. */
function find(query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const rank = (e) => (e.key.startsWith(words[0]) ? 0 : e.key.includes(words[0]) ? 1 : 2);
  return entries.filter((e) => words.every((w) => e.all.includes(w))).sort((a, b) => rank(a) - rank(b)).slice(0, 12);
}

function show() {
  const query = input.value.trim();
  const found = find(query);
  results.hidden = !query;
  results.replaceChildren(
    ...found.map((e) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      const kind = document.createElement('small');
      link.href = e.url;
      kind.textContent = e.kind;
      link.append(e.name, kind);
      item.append(link);
      return item;
    })
  );
  if (query && !found.length) results.append(Object.assign(document.createElement('li'), { className: 'nothing', textContent: 'Nothing found. Try a shorter word.' }));
}
input.addEventListener('input', show);
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') results.querySelector('a')?.click();
  if (e.key === 'Escape') {
    input.value = '';
    show();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input[type=search]')) return;
  e.preventDefault();
  input.focus();
});
// A result on this very page only moves the page: put the search away.
results.addEventListener('click', () => {
  input.value = '';
  show();
  if (button.getAttribute('aria-expanded') === 'true') button.click();
});

/* ----- techniques ----- */

const picker = $('.picker');
if (picker) {
  picker.hidden = false;
  const effects = [...document.querySelectorAll('[data-texts]')].map((el) => ({ el, texts: JSON.parse(el.dataset.texts) }));
  const NUMBER = /(\d+(?:\.\d+)?%?)/;
  const update = () => {
    const chosen = new FormData(picker);
    const rarity = Number(chosen.get('rarity') ?? 0);
    const level = Number(chosen.get('level'));
    for (const { el, texts } of effects) {
      const row = texts[Math.min(rarity, texts.length - 1)];
      const before = texts[0][0].split(NUMBER);
      // Numbers that grew stand out.
      el.replaceChildren(
        ...row[level].split(NUMBER).map((part, i) => {
          if (i % 2 === 0) return part;
          return Object.assign(document.createElement('b'), { textContent: part, className: part === before[i] ? '' : 'grown' });
        })
      );
    }
  };
  picker.addEventListener('change', update);
  update();
}
