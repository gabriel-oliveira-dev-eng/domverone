const themeSwitch = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');

function setPreviewTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeLabel.textContent = dark ? 'Modo claro' : 'Modo escuro';
  themeSwitch.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro');
  themeSwitch.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#171614' : '#ffffff');
  localStorage.setItem('domverone-preview-theme', dark ? 'dark' : 'light');
}

if (localStorage.getItem('domverone-preview-theme') === 'dark') setPreviewTheme('dark');
themeSwitch?.addEventListener('click', () => setPreviewTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
