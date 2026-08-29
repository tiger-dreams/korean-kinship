import { resolve, relationIds } from '../src/index.js';

const LABELS = {
  father: '아버지', mother: '어머니',
  olderBro: '형/오빠', olderSis: '누나/언니',
  youngerBro: '남동생', youngerSis: '여동생',
  son: '아들', daughter: '딸', spouse: '배우자',
};

const chainEl = document.getElementById('chain');
const resultEl = document.getElementById('result');
const addButton = document.getElementById('add-relation');
const selfGenderEl = document.getElementById('self-gender');

let path = [];

function render() {
  chainEl.innerHTML = '';
  path.forEach((id, index) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = LABELS[id];
    chip.title = '클릭해서 제거';
    chip.addEventListener('click', () => {
      path = path.slice(0, index);
      render();
    });
    chainEl.appendChild(chip);
  });

  if (path.length === 0) {
    resultEl.textContent = '관계를 추가해 보세요.';
    return;
  }

  try {
    const result = resolve(path, { selfGender: selfGenderEl.value });
    resultEl.textContent = `${result.label} (촌수: ${result.chon}${result.reverseLabel ? `, 상대는 나를 "${result.reverseLabel}"라고 부름` : ''})`;
  } catch (err) {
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

for (const id of relationIds) {
  const option = document.createElement('option');
  option.value = id;
  option.textContent = LABELS[id];
  addButton.appendChild(option);
}

render();
