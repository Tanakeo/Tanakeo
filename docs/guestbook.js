const markLink = document.querySelector('#lever');
const counterArt = document.querySelector('#art');
const countText = document.querySelector('#count');
const statusText = document.querySelector('#status');
const issue = new URL(markLink.href);
const apiUrl = new URL(`/repos${issue.pathname}`, 'https://api.github.com');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let counter;
let lastCount;
let loading = false;

async function loadCounter() {
  const response = await fetch('counter.svg');
  if (!response.ok) return;
  const document = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
  if (document.documentElement.localName !== 'svg') return;
  counter = document.documentElement;
  counter.removeAttribute('role');
  counterArt.replaceChildren(counter);
}

function showCount(count, animate) {
  const number = new Intl.NumberFormat('en').format(count);
  countText.textContent = `${number} ${count === 1 ? 'mark' : 'marks'} on GitHub`;
  if (!counter) return;
  const digits = String(Math.min(count, 999999)).padStart(6, '0');
  for (const [index, digit] of Array.from(digits).entries()) {
    const current = counter.querySelector(`#digit-${index}`);
    if (current.textContent === digit) continue;
    current.textContent = digit;
    if (animate && !reducedMotion.matches) {
      current.animate([{ transform: 'translateY(28px)' }, { transform: 'translateY(0)' }], { duration: 340, easing: 'ease-out' });
    }
  }
}

async function refreshCount() {
  if (loading) return;
  loading = true;
  try {
    const response = await fetch(apiUrl, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const issue = await response.json();
    const count = issue.reactions?.['+1'];
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Missing reaction count');
    showCount(count, lastCount !== undefined && lastCount !== count);
    lastCount = count;
    statusText.textContent = 'Add a 👍 reaction to the issue to leave your mark';
  } catch {
    statusText.textContent = 'The live total is temporarily unavailable. You can still leave your mark on GitHub';
  } finally {
    loading = false;
  }
}

markLink.addEventListener('click', () => {
  const arm = counter?.querySelector('#lever-arm');
  if (!arm || reducedMotion.matches) return;
  arm.style.transformOrigin = '217px 50px';
  arm.animate([
    { transform: 'rotate(13deg)' },
    { transform: 'rotate(76deg)', offset: 0.45 },
    { transform: 'rotate(13deg)' },
  ], { duration: 500, easing: 'ease-in-out' });
});
window.addEventListener('focus', refreshCount);
loadCounter().catch(() => {}).finally(refreshCount);
