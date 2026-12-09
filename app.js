const transactions = [
  { type: 'Withdrawal', label: 'app', amount: '-100,000.00', date: '2026-12-08' },
  { type: 'Interest', amount: '66.47', date: '2026-12-07' },
  { type: 'Interest', amount: '66.47', date: '2026-12-06' },
  { type: 'Interest', amount: '66.48', date: '2026-12-05' },
  { type: 'Interest', amount: '66.38', date: '2026-12-02' },
  { type: 'Interest', amount: '99.60', date: '2026-12-01' },
];

const balance = document.querySelector('#portfolio-balance');
const balanceToggle = document.querySelector('.balance-toggle');
const balanceIcon = balanceToggle.querySelector('use');
const visibleBalance = balance.textContent;
let balanceHidden = false;

balanceToggle.addEventListener('click', () => {
  balanceHidden = !balanceHidden;
  balance.textContent = balanceHidden ? 'UGX •••,•••.••' : visibleBalance;
  balanceToggle.setAttribute('aria-label', balanceHidden ? 'Show balance' : 'Hide balance');
  balanceIcon.setAttribute('href', balanceHidden ? '#i-eye-off' : '#i-eye');
});

const transactionTemplate = document.querySelector('#transaction');
document.querySelectorAll('[data-transactions]').forEach((list) => {
  const visibleTransactions = list.dataset.transactions === 'home'
    ? [transactions[0], ...transactions.slice(-2)]
    : transactions;
  visibleTransactions.forEach(({ type, label = type.toUpperCase(), amount, date }) => {
    const row = transactionTemplate.content.cloneNode(true);
    row.querySelector('p').textContent = type.toUpperCase();
    row.querySelector('strong').textContent = label;
    row.querySelector('.transaction-value strong').textContent = 'UGX ' + amount;
    row.querySelector('time').dateTime = date;
    row.querySelector('time').textContent = date;
    list.append(row);
  });
});

const pages = [...document.querySelectorAll('[data-page]')];
const navigation = document.querySelectorAll('.bottom-nav a');
const menu = document.querySelector('#menu');
const menuButton = document.querySelector('.menu-button');
const fundBack = document.querySelector('.fund-back');
const fundTitle = document.querySelector('.fund-title');
const bottomBar = document.querySelector('.bottom-bar');
const canvas = document.querySelector('#performance');
let currentPage;

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

function updatePage() {
  const requestedPage = location.hash.slice(1);
  const page = pages.find((section) => section.dataset.page === requestedPage) ?? pages[0];
  const name = page.dataset.page;
  const tab = name === 'fund' || name === 'transactions' ? 'home' : name;
  const isFund = name === 'fund';

  pages.forEach((section) => { section.hidden = section !== page; });
  document.body.dataset.view = name;
  menuButton.hidden = isFund;
  fundBack.hidden = !isFund;
  fundTitle.hidden = !isFund;
  bottomBar.hidden = isFund;
  navigation.forEach((link) => {
    if (link.hash === '#' + tab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  if (name !== currentPage) window.scrollTo(0, 0);
  currentPage = name;
  if (isFund) drawChart();
}

function drawChart() {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  context.scale(scale, scale);

  const left = 39;
  const right = width - 16;
  const top = 12;
  const bottom = height - 26;
  const plotY = (value) => bottom - ((value - 11.77) / 0.4) * (bottom - top);
  const plotX = (position) => left + position * (right - left);
  const coordinates = [
    [0, 11.97], [.1, 12.12], [.22, 12.12], [.30, 12.12],
    [.42, 12.11], [.53, 12.11], [.61, 12.07], [.71, 12.115],
    [.83, 12.10], [.93, 12.10], [1, 12.07],
  ].map(([position, value]) => [plotX(position), plotY(value)]);
  const gradient = context.createLinearGradient(0, plotY(12.13), 0, bottom);
  gradient.addColorStop(0, '#428f37');
  gradient.addColorStop(1, '#f7fbf6');

  context.beginPath();
  context.moveTo(...coordinates[0]);
  for (let index = 1; index < coordinates.length; index += 1) {
    const [x, y] = coordinates[index];
    const [previousX, previousY] = coordinates[index - 1];
    const midpoint = (previousX + x) / 2;
    context.bezierCurveTo(midpoint, previousY, midpoint, y, x, y);
  }
  context.lineTo(right, bottom);
  context.lineTo(left, bottom);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();

  context.beginPath();
  context.moveTo(left, bottom);
  context.lineTo(right, bottom);
  context.strokeStyle = '#d5d5d5';
  context.stroke();

  context.fillStyle = '#101310';
  context.font = '12px Arial';
  [12.17, 11.97, 11.77].forEach((value) => context.fillText(value.toFixed(2), 0, plotY(value) + 4));
  ['11/25', '11/30', '12/05'].forEach((label, index) => {
    context.fillText(label, plotX([0, .33, .71][index]), height - 7);
  });
}

window.addEventListener('hashchange', updatePage);
new ResizeObserver(drawChart).observe(canvas);
updatePage();
