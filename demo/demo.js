import { resolve, relationIds, relationLabels, sideLabels } from '../src/index.js';

const chainEl = document.getElementById('chain');
const resultEl = document.getElementById('result');
const addButton = document.getElementById('add-relation');
const selfGenderEl = document.getElementById('self-gender');
const copyButton = document.getElementById('copy-result');
const resetButton = document.getElementById('reset');
const examplesEl = document.getElementById('examples');

let path = [];
let lastResult = null;

const SOURCE_LABELS = {
  golden: '검증됨 (golden)',
  'fallback-table': '표준 용어 (Tier-2)',
  generic: '계산값 (generic)',
  self: '본인',
};

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function render() {
  chainEl.innerHTML = '';
  path.forEach((id, index) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = relationLabels[id];
    chip.title = '클릭하면 여기까지만 남깁니다';
    chip.addEventListener('click', () => {
      path = path.slice(0, index + 1);
      render();
    });
    chainEl.appendChild(chip);
  });

  if (path.length === 0) {
    lastResult = null;
    resultEl.textContent = '관계를 추가해 보세요.';
    return;
  }

  try {
    const result = resolve(path, { selfGender: selfGenderEl.value });
    lastResult = result;
    const rows = [
      ['부를 때', result.addressLabel],
      ['남에게 말할 때', result.referenceLabel],
      ['상대는 나를', result.reverseLabel ?? '—'],
      ['촌수', result.chon === 0 ? '무촌 (숫자 없음)' : `${result.chon}촌`],
      ['구분', result.relationClass === 'blood' ? '혈족' : '인척'],
      ['집안', result.side ? sideLabels[result.side] : '—'],
      ['격식체', result.formal ?? '—'],
    ];
    resultEl.innerHTML =
      `<div class="label">${escapeHtml(result.label)}</div>` +
      `<div><span class="badge">${escapeHtml(SOURCE_LABELS[result.source] ?? result.source)}</span></div>` +
      '<dl>' +
      rows.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('') +
      '</dl>' +
      (result.note ? `<p class="hint">${escapeHtml(result.note)}</p>` : '');
  } catch (err) {
    lastResult = null;
    resultEl.textContent = `오류: ${err.message}`;
  }
}

addButton.addEventListener('change', (event) => {
  const id = event.target.value;
  if (id) {
    path.push(id);
    event.target.value = '';
    render();
  }
});

selfGenderEl.addEventListener('change', render);

resetButton.addEventListener('click', () => {
  path = [];
  render();
});

copyButton.addEventListener('click', async () => {
  if (!lastResult) return;
  const text = `${lastResult.label} (부를 때: ${lastResult.addressLabel}, 지칭: ${lastResult.referenceLabel}, 촌수: ${lastResult.chon})`;
  try {
    await navigator.clipboard.writeText(text);
    copyButton.textContent = '복사됨!';
  } catch {
    // Clipboard API가 막힌 환경에서는 선택해서 복사할 수 있게 표시한다.
    window.prompt('복사할 결과', text);
    copyButton.textContent = '결과 복사';
    return;
  }
  setTimeout(() => { copyButton.textContent = '결과 복사'; }, 1500);
});

examplesEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-path]');
  if (!button) return;
  path = button.dataset.path.split(',');
  render();
});

for (const id of relationIds) {
  const option = document.createElement('option');
  option.value = id;
  option.textContent = relationLabels[id];
  addButton.appendChild(option);
}

render();
