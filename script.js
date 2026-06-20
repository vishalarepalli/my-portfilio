/* ========================================
   KusuluDB v1.0 — MySQL Terminal Portfolio
   script.js
   ======================================== */

'use strict';

/* ── DOM Refs ── */
const bootScreen    = document.getElementById('boot-screen');
const bootLog       = document.getElementById('boot-log');
const bootFill      = document.getElementById('boot-progress-fill');
const mysqlLogo     = document.getElementById('mysql-logo');
const termWrapper   = document.getElementById('terminal-wrapper');
const output        = document.getElementById('output');
const inputLine     = document.getElementById('input-line');
const cmdInput      = document.getElementById('cmd-input');
const inputDisplay  = document.getElementById('input-display');
const cursorEl      = document.getElementById('cursor');
const terminal      = document.getElementById('terminal');
const shortcutBtns  = document.querySelectorAll('.shortcut-btn');

/* ── State ── */
let cmdHistory    = [];
let historyIndex  = -1;
let isLocked      = false;   // lock input during animations

/* ── ASCII MySQL Logo ── */
const LOGO = `
  ____    ____         _____ ____  _     
 |    \\  |    \\  __   / ____/ __ \\| |    
 | |\\  \\ | |\\ \\/ /  | (___| |  | | |    
 | | \\ \\| | \\  /    \\___ \\| |  | | |    
 | |  \\  | |/  \\    ____) | |__| | |____
 |_|   \\_|_/_/\\_\\  |_____/ \\___\\_\\______|
                                          
  ██╗  ██╗██╗   ██╗███████╗██╗   ██╗██╗     ██╗   ██╗
  ██║ ██╔╝██║   ██║██╔════╝██║   ██║██║     ██║   ██║
  █████╔╝ ██║   ██║███████╗██║   ██║██║     ██║   ██║
  ██╔═██╗ ██║   ██║╚════██║██║   ██║██║     ██║   ██║
  ██║  ██╗╚██████╔╝███████║╚██████╔╝███████╗╚██████╔╝
  ╚═╝  ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚══════╝ ╚═════╝ 
  
        Portfolio Terminal  ·  Version 1.0.0
        Powered by KusuluDB Engine  ·  UTF-8
`.trim();

/* ── Boot Sequence Log Messages ── */
const BOOT_MESSAGES = [
  { text: '[    0.000000] KusuluDB kernel initializing...', cls: 'info', delay: 0 },
  { text: '[    0.021345] Loading InnoDB storage engine... ', cls: 'ok', delay: 80, ok: true },
  { text: '[    0.045210] Mounting portfolio filesystem...  ', cls: 'ok', delay: 120, ok: true },
  { text: '[    0.089023] Starting MySQL daemon (mysqld)... ', cls: 'ok', delay: 180, ok: true },
  { text: '[    0.134560] Allocating buffer pool: 256MB...  ', cls: 'ok', delay: 240, ok: true },
  { text: '[    0.201890] Loading data tables...            ', cls: 'ok', delay: 320, ok: true },
  { text: '   → skills table         [OK]', cls: 'ok', delay: 380 },
  { text: '   → projects table       [OK]', cls: 'ok', delay: 440 },
  { text: '   → certifications table [OK]', cls: 'ok', delay: 500 },
  { text: '   → contact table        [OK]', cls: 'ok', delay: 560 },
  { text: '[    0.589012] Checking user privileges...       ', cls: 'ok', delay: 650, ok: true },
  { text: '[    0.601230] Enabling query cache...           ', cls: 'ok', delay: 720, ok: true },
  { text: '[    0.645001] Starting event scheduler...       ', cls: 'ok', delay: 790, ok: true },
  { text: '[    0.700345] Warming up connection pool...     ', cls: 'ok', delay: 860, ok: true },
  { text: '[    0.750901] All systems nominal.', cls: 'info', delay: 960 },
  { text: '[    0.800000] Welcome, root@localhost', cls: 'ok', delay: 1040 },
];

/* ── Portfolio Data ── */
const PORTFOLIO = {
  about: `
┌─────────────────────────────────────────────────────────────────┐
│                    ABOUT  KUSULU                                 │
└─────────────────────────────────────────────────────────────────┘

  Name     :  Kusulu
  Role     :  Computer Science Student
  Status   :  Open to Internships & Opportunities

  ──────────────────────────────────────────────────────────────

  I am a passionate Computer Science student with a deep interest
  in software engineering, database systems, and full-stack web
  development. I love solving complex problems and turning ideas
  into clean, efficient, and scalable code.

  With a strong foundation in algorithms, data structures, and
  software design principles, I am always eager to learn new
  technologies and collaborate on impactful projects.

  My approach to development is driven by curiosity, discipline,
  and a commitment to writing maintainable, well-documented code
  that stands the test of time.

  ──────────────────────────────────────────────────────────────
  Core Values:  Innovation · Collaboration · Continuous Learning
  ──────────────────────────────────────────────────────────────
`.trim(),

  skills: {
    query: `SELECT skill_name, category, proficiency\nFROM vishal_db.skills\nORDER BY category, proficiency DESC;`,
    columns: ['skill_name', 'category', 'proficiency'],
    widths:  [22, 20, 13, 9],
    rows: [
      ['Python',          'Programming',   '★★★★★',    ],
      ['JavaScript',      'Programming',   '★★★★☆',    ],
      ['Java',            'Programming',   '★★★★☆',    ],
      ['C',               'Programming',   '★★★☆☆',    ],
      ['MySQL',           'Database',      '★★★★★',    ],
      ['HTML & CSS',      'Web Dev',       '★★★★★',    ]
    ],
    foot: '15 rows in set'
  },

  projects: {
    query: `SELECT project_name, tech_stack, description, status\nFROM kusulu_db.projects\nORDER BY status;`,
    columns: ['project_name', 'tech_stack', 'description', 'status'],
    widths:  [22, 24, 80, 25],
    rows: [
      [
        'Audio player and manager',
        'MERN stack',
        '	Developed a full-stack audio player application using MongoDB, Express.js, React, and Node.js with features like audio streaming, playlist management, and user interaction.',
        'Front-EndCompleted'
      ],
      [
        'Fittness Tracker',
        'Using Flutter',
        '	Built a cross-platform fitness tracking application using Flutter with features like activity monitoring, step counting, and workout tracking.',
        'Completed'
      ],
    ],
    foot: '2 rows in set'
  },

  certifications: {
    query: `SELECT cert_name, issuer, issued_date\nFROM kusulu_db.certifications\nORDER BY issued_date DESC;`,
    columns: ['cert_name', 'issuer', 'issued_date'],
    widths:  [30, 20, 12],
    rows: [
      [
        'Internet of things',
        'NPTEL',
        '2025-6'
      ],
      [
        'Python full stack',
        'EDU skills',
        '2025-8'
      ],
      [
        'HTML/CSS',
        'Infosys spring board',
        '2024-11',
      ],
    ],
    foot: '3 rows in set'
  },

  contact: {
    query: `SELECT platform, handle, url\nFROM kusulu_db.contact\nWHERE is_active = 1;`,
    columns: ['platform', 'handle', 'url'],
    widths:  [12, 22, 75],
    rows: [
      ['Email',     'vishalarepalli246@gmail.com',      'mailto:vishalarepalli246@gmail.com'],
      ['GitHub',    'github.com/vishalarepalli',        'https://github.com/vishalarepalli'],
      ['LinkedIn',  'linkedin.com/in/kusulu',   'www.linkedin.com/in/vishal-arepalli-602454396']
    ],
    foot: '3 rows in set'
  }
};

/* ── Helpers ── */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function pad(str, len) {
  const s = String(str);
  if (s.length >= len) return s.substring(0, len);
  return s + ' '.repeat(len - s.length);
}

/* ── Boot Sequence ── */
async function runBoot() {
  mysqlLogo.textContent = LOGO;

  for (let i = 0; i < BOOT_MESSAGES.length; i++) {
    const msg  = BOOT_MESSAGES[i];
    const pct  = Math.round(((i + 1) / BOOT_MESSAGES.length) * 100);

    await sleep(msg.delay - (i > 0 ? BOOT_MESSAGES[i - 1].delay : 0) + Math.random() * 30);

    const span = document.createElement('span');
    span.style.display = 'block';
    span.style.lineHeight = '1.7';

    if (msg.ok) {
      span.innerHTML =
        `<span class="info">${msg.text}</span><span class="ok">[ OK ]</span>`;
    } else {
      span.className = msg.cls;
      span.textContent = msg.text;
    }

    bootLog.appendChild(span);
    bootFill.style.width = pct + '%';
    bootLog.scrollTop = bootLog.scrollHeight;
  }

  await sleep(600);

  bootScreen.style.transition = 'opacity 0.5s ease';
  bootScreen.style.opacity = '0';
  await sleep(500);
  bootScreen.style.display = 'none';

  termWrapper.classList.remove('hidden');
  await sleep(80);

  await showWelcome();
  unlockInput();
  focusInput();
}

/* ── Welcome Message ── */
async function showWelcome() {
  const lines = [
    { text: '', cls: 'blank' },
    { text: '╔══════════════════════════════════════════════════════════════╗', cls: 'header glow' },
    { text: '║                  Welcome to KusuluDB v1.0                   ║', cls: 'header glow' },
    { text: '║              MySQL Portfolio Terminal — Kusulu               ║', cls: 'header' },
    { text: '╚══════════════════════════════════════════════════════════════╝', cls: 'header glow' },
    { text: '', cls: 'blank' },
    { text: 'Server version:  KusuluDB 1.0.0  Portfolio Edition', cls: 'info' },
    { text: 'Copyright (c) 2024, Kusulu. All rights reserved.', cls: 'dim' },
    { text: '', cls: 'blank' },
    { text: "Type 'HELP' to see available commands.", cls: 'success' },
    { text: "Type 'ABOUT' to learn more about me.", cls: 'success' },
    { text: '', cls: 'blank' },
  ];

  for (const line of lines) {
    printLine(line.text, line.cls);
    await sleep(35);
  }
}

/* ── Print a line to output ── */
function printLine(text, cls = 'result') {
  const span = document.createElement('span');
  span.className = `output-line ${cls}`;
  span.textContent = text;
  output.appendChild(span);
  scrollBottom();
  return span;
}

function printHTML(html, cls = 'result') {
  const span = document.createElement('span');
  span.className = `output-line ${cls}`;
  span.innerHTML = html;
  output.appendChild(span);
  scrollBottom();
  return span;
}

function scrollBottom() {
  terminal.scrollTop = terminal.scrollHeight;
}

/* ── Fake SQL Query Effect ── */
async function printQueryEffect(queryText) {
  printLine('', 'blank');
  const q = printLine('', 'sql');

  let displayed = '';
  for (const ch of queryText) {
    displayed += ch;
    q.textContent = displayed;
    await sleep(18 + Math.random() * 10);
    scrollBottom();
  }
  printLine('', 'blank');
  await sleep(120);
}

/* ── Build SQL Table ── */
async function printTable(cfg) {
  const { columns, widths, rows, foot } = cfg;

  const totalWidth = widths.reduce((a, b) => a + b, 0) + widths.length * 3 + 1;

  const sep = '+' + widths.map(w => '-'.repeat(w + 2)).join('+') + '+';
  const head = '| ' + columns.map((c, i) => pad(c, widths[i])).join(' | ') + ' |';

  const tableLines = [sep, head, sep];
  for (const row of rows) {
    const rowLine = '| ' + row.map((cell, i) => pad(cell, widths[i])).join(' | ') + ' |';
    tableLines.push(rowLine);
  }
  tableLines.push(sep);

  for (let i = 0; i < tableLines.length; i++) {
    const line = tableLines[i];
    let cls = 'table-row';
    if (i === 0 || i === 2 || i === tableLines.length - 1) cls = 'table-sep';
    if (i === 1) cls = 'table-head';
    printLine(line, cls);
    await sleep(12);
  }

  await sleep(80);
  const elapsed = (0.01 + Math.random() * 0.04).toFixed(4);
  printLine(`${rows.length} rows in set (${elapsed} sec)`, 'table-foot');
  printLine('', 'blank');
}

/* ── Input Control ── */
function lockInput() {
  isLocked = true;
  cmdInput.disabled = true;
}

function unlockInput() {
  isLocked = false;
  cmdInput.disabled = false;
}

function focusInput() {
  cmdInput.focus({ preventScroll: true });
}

/* ── Sync display with hidden input ── */
cmdInput.addEventListener('input', () => {
  inputDisplay.textContent = cmdInput.value;
});

/* ── Input click anywhere in terminal ── */
terminal.addEventListener('click', () => {
  if (!isLocked) focusInput();
});

/* ── Keyboard: Up/Down history, Enter ── */
cmdInput.addEventListener('keydown', async (e) => {
  if (isLocked) { e.preventDefault(); return; }

  if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (cmdHistory.length === 0) return;
    if (historyIndex < cmdHistory.length - 1) historyIndex++;
    cmdInput.value = cmdHistory[historyIndex];
    inputDisplay.textContent = cmdInput.value;
    return;
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (historyIndex > 0) {
      historyIndex--;
      cmdInput.value = cmdHistory[historyIndex];
    } else {
      historyIndex = -1;
      cmdInput.value = '';
    }
    inputDisplay.textContent = cmdInput.value;
    return;
  }

  if (e.key === 'Enter') {
    e.preventDefault();
    const raw = cmdInput.value.trim();
    cmdInput.value = '';
    inputDisplay.textContent = '';
    await handleCommand(raw);
    return;
  }
});

/* ── Mobile Shortcut Buttons ── */
shortcutBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    if (isLocked) return;
    const cmd = btn.getAttribute('data-cmd');
    cmdInput.value = '';
    inputDisplay.textContent = '';
    await handleCommand(cmd);
  });
});

/* ── Command Dispatcher ── */
async function handleCommand(raw) {
  if (!raw) {
    printLine('mysql> ', 'echo');
    return;
  }

  lockInput();
  historyIndex = -1;

  if (raw) {
    cmdHistory.unshift(raw);
    if (cmdHistory.length > 50) cmdHistory.pop();
  }

  const cmd = raw.toUpperCase().trim();

  // Echo the command
  printLine(`mysql> ${raw}`, 'echo');

  await sleep(60);

  switch (cmd) {
    case 'HELP':
      await cmdHelp();
      break;
    case 'ABOUT':
      await cmdAbout();
      break;
    case 'SKILLS':
      await cmdSkills();
      break;
    case 'PROJECTS':
      await cmdProjects();
      break;
    case 'CERTIFICATIONS':
      await cmdCertifications();
      break;
    case 'CONTACT':
      await cmdContact();
      break;
    case 'RESUME':
      await cmdResume();
      break;
    case 'CLEAR':
      cmdClear();
      break;
    case 'EXIT':
    case 'QUIT':
      await cmdExit();
      break;
    default:
      await cmdError(raw);
  }

  unlockInput();
  focusInput();
  scrollBottom();
}

/* ========================================
   COMMANDS
   ======================================== */

/* ── HELP ── */
async function cmdHelp() {
  await printQueryEffect(`SELECT command, description FROM kusulu_db.commands;`);

  const commands = [
    ['ABOUT',          'Personal summary and background'],
    ['SKILLS',         'Technical skills in SQL table format'],
    ['PROJECTS',       'Portfolio projects with tech stack & status'],
    ['CERTIFICATIONS', 'Earned certifications and credentials'],
    ['CONTACT',        'Email, GitHub, LinkedIn, Instagram'],
    ['RESUME',         'Download resume as PDF'],
    ['CLEAR',          'Clear the terminal screen'],
    ['HELP',           'Show this help menu'],
    ['EXIT / QUIT',    'Exit the terminal (try it!)'],
  ];

  const sep   = '+--------------------+------------------------------------------------+';
  const head  = '| command            | description                                    |';

  printLine(sep, 'table-sep');
  printLine(head, 'table-head');
  printLine(sep, 'table-sep');

  for (const [cmd, desc] of commands) {
    const line = `| ${pad(cmd, 18)} | ${pad(desc, 46)} |`;
    printLine(line, 'table-row');
    await sleep(20);
  }

  printLine(sep, 'table-sep');
  printLine('', 'blank');
  const elapsed = (0.001 + Math.random() * 0.003).toFixed(4);
  printLine(`${commands.length} rows in set (${elapsed} sec)`, 'table-foot');
  printLine('', 'blank');
  printLine('Tip: Use ↑ / ↓ arrow keys to navigate command history.', 'info');
  printLine('', 'blank');
}

/* ── ABOUT ── */
async function cmdAbout() {
  await printQueryEffect(`SELECT * FROM kusulu_db.profile WHERE user = 'kusulu';`);

  const lines = PORTFOLIO.about.split('\n');
  for (const line of lines) {
    let cls = 'result';
    if (line.startsWith('┌') || line.startsWith('└') || line.startsWith('│') || line.startsWith('──')) cls = 'header';
    if (line.trim().startsWith('Name') || line.trim().startsWith('Role') || line.trim().startsWith('Status')) cls = 'info';
    if (line.trim().startsWith('Core Values')) cls = 'success';
    printLine(line, cls);
    await sleep(8);
  }

  await sleep(80);
  const elapsed = (0.003 + Math.random() * 0.005).toFixed(4);
  printLine(``, 'blank');
  printLine(`1 row in set (${elapsed} sec)`, 'table-foot');
  printLine('', 'blank');
}

/* ── SKILLS ── */
async function cmdSkills() {
  await printQueryEffect(PORTFOLIO.skills.query);
  await printTable(PORTFOLIO.skills);
  printLine('Proficiency: ★★★★★ Expert  ★★★★☆ Advanced  ★★★☆☆ Intermediate', 'dim');
  printLine('', 'blank');
}

/* ── PROJECTS ── */
async function cmdProjects() {
  await printQueryEffect(PORTFOLIO.projects.query);
  await printTable(PORTFOLIO.projects);
  printLine('Status: Completed | In Progress | Planned', 'dim');
  printLine('', 'blank');
}

/* ── CERTIFICATIONS ── */
async function cmdCertifications() {
  await printQueryEffect(PORTFOLIO.certifications.query);
  await printTable(PORTFOLIO.certifications);
  printLine('Certifications earned from globally recognized platforms.', 'dim');
  printLine('', 'blank');
}

/* ── CONTACT ── */
async function cmdContact() {
  await printQueryEffect(PORTFOLIO.contact.query);

  const { columns, widths, rows } = PORTFOLIO.contact;
  const sep  = '+' + widths.map(w => '-'.repeat(w + 2)).join('+') + '+';
  const head = '| ' + columns.map((c, i) => pad(c, widths[i])).join(' | ') + ' |';

  printLine(sep, 'table-sep');
  printLine(head, 'table-head');
  printLine(sep, 'table-sep');

  for (const row of rows) {
    const [platform, handle, url] = row;
    const span = document.createElement('span');
    span.className = 'output-line table-row';

    const line = `| ${pad(platform, widths[0])} | ${pad(handle, widths[1])} | `;
    span.textContent = line;

    const link = document.createElement('a');
    link.href    = url;
    link.target  = '_blank';
    link.rel     = 'noopener noreferrer';
    link.style.color          = '#00e5ff';
    link.style.textDecoration = 'underline';
    link.style.cursor         = 'pointer';
    link.textContent = pad(url, widths[2]);

    const closePipe = document.createTextNode(' |');

    span.appendChild(link);
    span.appendChild(closePipe);
    output.appendChild(span);
    scrollBottom();
    await sleep(20);
  }

  printLine(sep, 'table-sep');
  printLine('', 'blank');
  const elapsed = (0.002 + Math.random() * 0.004).toFixed(4);
  printLine(`${rows.length} rows in set (${elapsed} sec)`, 'table-foot');
  printLine('', 'blank');
  printLine('Click any URL above to open in a new tab.', 'info');
  printLine('', 'blank');
}

/* ── RESUME ── */
async function cmdResume() {
  await printQueryEffect(`SELECT file_name, size, type FROM kusulu_db.files WHERE name = 'resume';`);

  printLine('+------------------+--------+---------+', 'table-sep');
  printLine('| file_name        | size   | type    |', 'table-head');
  printLine('+------------------+--------+---------+', 'table-sep');
  printLine('| resume.pdf       | 245 KB | PDF     |', 'table-row');
  printLine('+------------------+--------+---------+', 'table-sep');
  printLine('', 'blank');
  printLine('1 row in set (0.0012 sec)', 'table-foot');
  printLine('', 'blank');
  await sleep(200);
  printLine('Executing: DOWNLOAD resume.pdf ...', 'warn');
  await sleep(300);
  printLine('', 'blank');

  // Simulate download bar
  const barSpan = printLine('[                              ] 0%', 'info');
  for (let p = 0; p <= 100; p += 5) {
    await sleep(40);
    const filled = Math.floor(p / 100 * 30);
    const bar    = '█'.repeat(filled) + ' '.repeat(30 - filled);
    barSpan.textContent = `[${bar}] ${p}%`;
    scrollBottom();
  }

  await sleep(100);
  printLine('', 'blank');
  printLine('Download complete! Opening resume.pdf ...', 'success');
  printLine('', 'blank');
  printLine("NOTE: Place 'resume.pdf' in the same folder as index.html.", 'dim');
  printLine('', 'blank');

  // Trigger download
  const a = document.createElement('a');
  a.href     = 'resume.pdf';
  a.download = 'Kusulu_Resume.pdf';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/* ── CLEAR ── */
function cmdClear() {
  output.innerHTML = '';
  printLine('Screen cleared.', 'dim');
  printLine('', 'blank');
}

/* ── EXIT / QUIT ── */
async function cmdExit() {
  await sleep(100);
  printLine('', 'blank');
  printLine('Bye! Closing KusuluDB session...', 'warn');
  await sleep(500);
  printLine('Connection to KusuluDB closed.', 'dim');
  printLine('', 'blank');
  await sleep(800);
  printLine('...just kidding. You cannot escape this terminal. 😄', 'info');
  printLine("Type 'HELP' to continue exploring.", 'success');
  printLine('', 'blank');
}

/* ── UNKNOWN COMMAND ── */
async function cmdError(raw) {
  await sleep(80);
  printLine('', 'blank');
  printLine(`ERROR 1064 (42000): You have an error in your SQL syntax;`, 'error');
  printLine(`check the manual that corresponds to your KusuluDB server version`, 'error');
  printLine(`for the right syntax to use near '${raw}' at line 1`, 'error');
  printLine('', 'blank');
  printLine(`Hint: Unknown command '${raw.toUpperCase()}'. Type HELP for available commands.`, 'warn');
  printLine('', 'blank');
}

/* ── Kick Off ── */
runBoot();
