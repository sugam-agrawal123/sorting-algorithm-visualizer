// ---------- 1. Grab the HTML elements we need ----------
const barsEl     = document.getElementById('bars');
const algoSelect = document.getElementById('algorithm');
const sizeInput  = document.getElementById('size');
const speedInput = document.getElementById('speed');
const newBtn     = document.getElementById('newArray');
const sortBtn    = document.getElementById('sort');
const stopBtn    = document.getElementById('stop');
const cmpEl      = document.getElementById('comparisons');
const writesEl   = document.getElementById('writes');

// ---------- 2. Program state ----------
let array = [];          // the numbers being sorted
let bars = [];           // the matching <div> bars on screen
let running = false;     // is a sort in progress?
let stopFlag = false;    // set to true when the user clicks Stop
let comparisons = 0;
let writes = 0;

// Complexity details shown in the stats panel
const INFO = {
  bubble:    { best: 'O(n)',       average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  selection: { best: 'O(n²)',      average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  insertion: { best: 'O(n)',       average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  merge:     { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  quick:     { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)',      space: 'O(log n)' }
};

// ---------- 3. Helper functions ----------
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Higher "speed" slider value = shorter delay between steps
const getDelay = () => 2 + (101 - Number(speedInput.value)) * 3;

function updateStats() {
  cmpEl.textContent = comparisons;
  writesEl.textContent = writes;
}

function showInfo() {
  const info = INFO[algoSelect.value];
  document.getElementById('best').textContent = info.best;
  document.getElementById('average').textContent = info.average;
  document.getElementById('worst').textContent = info.worst;
  document.getElementById('space').textContent = info.space;
}

function renderBars() {
  barsEl.innerHTML = '';
  array.forEach((value) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = value + '%';
    barsEl.appendChild(bar);
  });
  bars = Array.from(barsEl.children);
}

function generateArray() {
  const size = Number(sizeInput.value);
  array = Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
  comparisons = 0;
  writes = 0;
  updateStats();
  renderBars();
}

function setRunning(state) {
  running = state;
  sortBtn.disabled = state;
  newBtn.disabled = state;
  algoSelect.disabled = state;
  sizeInput.disabled = state;
  stopBtn.disabled = !state;
}

// Highlight bars for one animation frame, then remove the highlight.
// If the user pressed Stop, throw an error to abort the running algorithm.
async function mark(indices, cls) {
  if (stopFlag) throw new Error('stopped');
  indices.forEach((i) => bars[i].classList.add(cls));
  updateStats();
  await sleep(getDelay());
  indices.forEach((i) => bars[i].classList.remove(cls));
}

function markSorted(i) {
  bars[i].classList.add('sorted');
}

async function swap(i, j) {
  if (i === j) return;
  [array[i], array[j]] = [array[j], array[i]];
  bars[i].style.height = array[i] + '%';
  bars[j].style.height = array[j] + '%';
  writes += 2;
  await mark([i, j], 'swap');
}

async function write(index, value) {
  array[index] = value;
  bars[index].style.height = value + '%';
  writes++;
  await mark([index], 'swap');
}

// ---------- 4. The sorting algorithms ----------
async function bubbleSort() {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      await mark([j, j + 1], 'compare');
      if (array[j] > array[j + 1]) {
        await swap(j, j + 1);
        swapped = true;
      }
    }
    markSorted(n - i - 1);
    if (!swapped) break;            // already sorted, stop early
  }
}

async function selectionSort() {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      await mark([j, min], 'compare');
      if (array[j] < array[min]) min = j;
    }
    await swap(i, min);
    markSorted(i);
  }
}

async function insertionSort() {
  for (let i = 1; i < array.length; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      await mark([j - 1, j], 'compare');
      if (array[j - 1] > array[j]) {
        await swap(j - 1, j);
        j--;
      } else {
        break;
      }
    }
  }
}

async function mergeSort(left, right) {
  if (left >= right) return;
  const mid = Math.floor((left + right) / 2);
  await mergeSort(left, mid);
  await mergeSort(mid + 1, right);
  await merge(left, mid, right);
}

async function merge(left, mid, right) {
  const leftPart = array.slice(left, mid + 1);
  const rightPart = array.slice(mid + 1, right + 1);
  let i = 0, j = 0, k = left;
  while (i < leftPart.length && j < rightPart.length) {
    comparisons++;
    if (leftPart[i] <= rightPart[j]) await write(k++, leftPart[i++]);
    else await write(k++, rightPart[j++]);
  }
  while (i < leftPart.length) await write(k++, leftPart[i++]);
  while (j < rightPart.length) await write(k++, rightPart[j++]);
}

async function quickSort(low, high) {
  if (low > high) return;
  if (low === high) { markSorted(low); return; }
  const p = await partition(low, high);
  markSorted(p);
  await quickSort(low, p - 1);
  await quickSort(p + 1, high);
}

async function partition(low, high) {
  const pivot = array[high];
  let i = low;
  for (let j = low; j < high; j++) {
    comparisons++;
    await mark([j, high], 'compare');
    if (array[j] < pivot) {
      await swap(i, j);
      i++;
    }
  }
  await swap(i, high);
  return i;
}

// ---------- 5. Running a sort ----------
async function finishAnimation() {
  for (let i = 0; i < bars.length; i++) {
    if (stopFlag) throw new Error('stopped');
    markSorted(i);
    await sleep(8);
  }
}

async function startSort() {
  if (running) return;
  setRunning(true);
  stopFlag = false;
  comparisons = 0;
  writes = 0;
  updateStats();
  bars.forEach((b) => (b.className = 'bar'));   // clear old colours

  try {
    switch (algoSelect.value) {
      case 'bubble':    await bubbleSort(); break;
      case 'selection': await selectionSort(); break;
      case 'insertion': await insertionSort(); break;
      case 'merge':     await mergeSort(0, array.length - 1); break;
      case 'quick':     await quickSort(0, array.length - 1); break;
    }
    await finishAnimation();
  } catch (err) {
    if (err.message !== 'stopped') throw err;   // ignore our own "stop" signal only
    renderBars();                               // clear leftover highlights
  } finally {
    setRunning(false);
  }
}

// ---------- 6. Wire up the buttons ----------
newBtn.addEventListener('click', generateArray);
sortBtn.addEventListener('click', startSort);
stopBtn.addEventListener('click', () => { stopFlag = true; });
sizeInput.addEventListener('input', () => { if (!running) generateArray(); });
algoSelect.addEventListener('change', showInfo);

// ---------- 7. Start-up ----------
showInfo();
generateArray();
