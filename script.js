const state = {
  current: '0',
  previous: null,
  operator: null,
  overwrite: true
};

const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');

function render(){
  resultEl.textContent = state.current;
  expressionEl.textContent = state.previous !== null && state.operator
    ? `${state.previous} ${state.operator}`
    : '';
}

function inputDigit(d){
  if(state.overwrite){
    state.current = d;
    state.overwrite = false;
  } else {
    state.current = state.current === '0' ? d : state.current + d;
  }
  render();
}

function inputDecimal(){
  if(state.overwrite){
    state.current = '0.';
    state.overwrite = false;
    render();
    return;
  }
  if(!state.current.includes('.')) state.current += '.';
  render();
}

function deleteDigit(){
  if(state.overwrite) return;
  state.current = state.current.length > 1 ? state.current.slice(0, -1) : '0';
  render();
}

function compute(a, b, op){
  a = parseFloat(a);
  b = parseFloat(b);
  switch(op){
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? 'Error' : a / b;
    default: return b;
  }
}

function chooseOperator(op){
  if(state.operator && !state.overwrite){
    state.current = String(compute(state.previous, state.current, state.operator));
  }
  state.previous = state.current;
  state.operator = op;
  state.overwrite = true;
  render();
}

function equals(){
  if(state.operator === null) return;
  state.current = String(compute(state.previous, state.current, state.operator));
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

function clearAll(){
  state.current = '0';
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  render();
}

document.getElementById('standardKeypad').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if(!btn) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if(action === 'digit') inputDigit(value);
  else if(action === 'decimal') inputDecimal();
  else if(action === 'del') deleteDigit();
  else if(action === 'op') chooseOperator(value);
  else if(action === 'equals') equals();
  else if(action === 'clear') clearAll();
});
render();

const modeButtons = document.querySelectorAll('.mode-btn');
const standardKeypad = document.getElementById('standardKeypad');
const programmerKeypad = document.getElementById('programmerKeypad');
const baseTabs = document.getElementById('baseTabs');

modeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    modeButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const mode = btn.dataset.mode;
    standardKeypad.classList.toggle('hidden', mode !== 'standard');
    programmerKeypad.classList.toggle('hidden', mode !== 'programmer');
    baseTabs.style.display = mode === 'programmer' ? 'grid' : 'none';

    if(mode === 'programmer') {
      updateDigitAvailability();
      renderProgrammer();  
    }
    else{render();}
  });
});

const prog = { base: 'DEC', value: 0, previous: null, operator: null, overwrite: true };
function baseRadix(b){ return b === 'HEX' ? 16 : b === 'BIN' ? 2 : 10; }
function toBaseString(n, base){
  return Math.trunc(n).toString(baseRadix(base)).toUpperCase();
}

function renderProgrammer(){
  resultEl.textContent = toBaseString(prog.value, prog.base);
}

function pInputDigit(d){
  const radix = baseRadix(prog.base);
  const digitVal = parseInt(d, 16);
  if(digitVal >= radix) return;

  const currentStr = prog.overwrite ? '' : toBaseString(prog.value, prog.base);
  const nextStr = (currentStr === '0' ? '' : currentStr) + d;
  prog.value = parseInt(nextStr, radix);
  prog.overwrite = false;
  renderProgrammer();
}

function updateDigitAvailability(){
  const radix = baseRadix(prog.base);
  document.querySelectorAll('[data-action="p-digit"]').forEach(btn => {
    const digitVal = parseInt(btn.dataset.value, 16);
    const disabled = digitVal >= radix;
    btn.disabled = disabled;
    btn.classList.toggle('disabled', disabled);
  });
}

document.querySelectorAll('.base-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.base-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    prog.base = tab.dataset.base;
    updateDigitAvailability();
    renderProgrammer();
  });
});

updateDigitAvailability();

function pCompute(a, b, op){
  a = Math.trunc(a);
  b = Math.trunc(b);
  switch(op){
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : Math.trunc(a / b);
    case 'AND': return a & b;
    case 'OR': return a | b;
    case 'XOR': return a ^ b;
    default: return b;
  }
}

function pChooseOperator(op){
  if(prog.operator && !prog.overwrite){
    prog.value = pCompute(prog.previous, prog.value, prog.operator);
  }
  prog.previous = prog.value;
  prog.operator = op;
  prog.overwrite = true;
  renderProgrammer();
}

function pEquals(){
  if(prog.operator === null) return;
  prog.value = pCompute(prog.previous, prog.value, prog.operator);
  prog.previous = null;
  prog.operator = null;
  prog.overwrite = true;
  renderProgrammer();
}

function pNot(){
  prog.value = ~Math.trunc(prog.value);
  prog.overwrite = true;
  renderProgrammer();
}

function pClear(){
  prog.value = 0;
  prog.previous = null;
  prog.operator = null;
  prog.overwrite = true;
  renderProgrammer();
}

function pDelete(){
  if(prog.overwrite) return;
  const radix = baseRadix(prog.base);
  let s = toBaseString(prog.value, prog.base);
  s = s.length > 1 ? s.slice(0, -1) : '0';
  prog.value = parseInt(s, radix);
  renderProgrammer();
}

document.getElementById('programmerKeypad').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if(!btn) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if(action === 'p-digit') pInputDigit(value);
  else if(action === 'p-op') pChooseOperator(value);
  else if(action === 'p-equals') pEquals();
  else if(action === 'p-not') pNot();
  else if(action === 'p-clear') pClear();
  else if(action === 'p-del') pDelete();
});

const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  const isDark = document.body.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  document.body.setAttribute('data-theme', newTheme);
  themeToggle.textContent = newTheme === 'dark' ? '🌙' : '☀️';
});