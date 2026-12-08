const form = document.getElementById('modes');

const show = (mode) => {
  form.elements.mode.value = mode;
  document.documentElement.dataset.mode = mode;
};

ext.storage.sync.get({ mode: DEFAULT_MODE }).then(({ mode }) => show(asMode(mode)));

form.addEventListener('change', () => {
  const mode = asMode(form.elements.mode.value);
  show(mode);
  ext.storage.sync.set({ mode });
});
