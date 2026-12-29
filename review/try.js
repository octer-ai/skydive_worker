const buttons = document.querySelectorAll('button');
const answer = document.getElementById('answer');
buttons.forEach(button => button.addEventListener('click', () => {
  for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
  answer.hidden = false;
  answer.textContent = button.dataset.explain;
}));
