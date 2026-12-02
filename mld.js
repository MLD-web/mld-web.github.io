const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navegacion');
const compact = window.matchMedia('(max-width: 42rem)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = compact.matches && !open;
}

function updateNavigation() {
  menu.hidden = !compact.matches;
  setMenu(false);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (compact.matches && event.target.closest('a')) setMenu(false);
});
document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
compact.addEventListener('change', updateNavigation);
updateNavigation();

const form = document.querySelector('#solicitud');
form.hidden = false;
const area = form.elements.namedItem('area');

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    area.value = link.dataset.service;
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const name = values.get('nombre').trim();
  const company = values.get('empresa').trim();
  const goal = values.get('mensaje').trim();
  const text = [
    'Hola MLD, quisiera coordinar una reunión estratégica.',
    'Nombre: ' + name,
    company && 'Empresa: ' + company,
    'Área de interés: ' + values.get('area'),
    goal && 'Objetivo: ' + goal
  ].filter(Boolean).join('\n');
  window.location.assign('https://wa.me/51963198424?text=' + encodeURIComponent(text));
});
