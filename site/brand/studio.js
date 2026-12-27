const feedback = document.querySelector('.feedback');
document.querySelectorAll('[data-hex]').forEach(button => {
  button.addEventListener('click', async () => {
    const hex = button.dataset.hex.toUpperCase();
    try {
      await navigator.clipboard.writeText(hex);
      feedback.textContent = 'Copied ' + hex;
    } catch {
      feedback.textContent = 'Select and copy ' + hex;
    }
  });
});
const sample = document.querySelector('#sample');
const text = sample.textContent;
document.querySelector('input').oninput = event => {
  sample.textContent = event.target.value || text;
};
