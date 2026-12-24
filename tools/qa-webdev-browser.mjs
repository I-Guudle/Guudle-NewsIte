import { spawn } from 'child_process';
import { WebSocket } from 'undici';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const files = [
  'website-development.html',
  'business-website.html',
  'ecommerce.html',
  'cms.html',
  'frontend-development.html',
  'backend-development.html',
  'full-stack-development.html',
  'marketplace-development.html',
  'web-portal-development.html',
  'cloud-solutions.html',
  'seo-digital-optimization.html',
  'maintenance-support.html',
  'ui-ux-design.html',
  'website-security.html',
  'legacy-modernization.html',
  'emerging-web-technologies.html',
];

const edge = spawn(edgePath, [
  '--headless=new',
  '--disable-gpu',
  '--remote-debugging-port=9223',
  '--user-data-dir=C:\\Users\\Guudle IT Solutions\\AppData\\Local\\Temp\\guudle-edge-qa',
  'about:blank',
], { stdio: 'ignore' });

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function jsonVersion() {
  for (let i = 0; i < 30; i += 1) {
    try {
      const res = await fetch('http://127.0.0.1:9223/json/version');
      if (res.ok) return res.json();
    } catch { /* retry */ }
    await sleep(300);
  }
  throw new Error('Edge debugging port did not open');
}

const expr = `(() => {
  const heads = [...document.querySelectorAll('main h1, main h2')].map(h => {
    const s = h.closest('section');
    const band = !s ? 'none' : s.classList.contains('gv-band--image') ? 'image' : s.classList.contains('gv-band--solid') ? 'solid' : 'hero';
    return { t: h.textContent.trim().slice(0, 70), c: getComputedStyle(h).color, band };
  });
  const bad = heads.filter(h => (h.band !== 'image' && h.c === 'rgb(255, 255, 255)') || (h.band === 'image' && (h.c === 'rgb(0, 32, 128)' || h.c === 'rgb(255, 255, 255)' && false)));
  const whiteOnSolid = heads.filter(h => h.band !== 'image' && h.c === 'rgb(255, 255, 255)');
  const navyOnImage = heads.filter(h => h.band === 'image' && h.c === 'rgb(0, 32, 128)');
  const btn = document.querySelector('.slp-faq-trigger');
  if (btn) btn.click();
  return {
    title: document.title,
    h1: document.querySelectorAll('h1').length,
    header: !!document.querySelector('#site-header'),
    footer: !!document.querySelector('#site-footer, footer'),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    whiteOnSolid,
    navyOnImage,
    faq: btn ? btn.getAttribute('aria-expanded') : 'none',
  };
})()`;

async function run() {
  const version = await jsonVersion();
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  browser.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  await new Promise((resolve, reject) => {
    browser.addEventListener('open', resolve);
    browser.addEventListener('error', reject);
  });
  function send(method, params = {}) {
    const msgId = ++id;
    return new Promise((resolve) => {
      pending.set(msgId, resolve);
      browser.send(JSON.stringify({ id: msgId, method, params }));
    });
  }
  const { result } = await send('Target.createTarget', { url: 'about:blank' });
  const list = await (await fetch('http://127.0.0.1:9223/json/list')).json();
  const page = list.find((item) => item.id === result.targetId);
  const pageWs = new WebSocket(page.webSocketDebuggerUrl);
  const pagePending = new Map();
  pageWs.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pagePending.has(msg.id)) {
      pagePending.get(msg.id)(msg);
      pagePending.delete(msg.id);
    }
  });
  await new Promise((resolve) => pageWs.addEventListener('open', resolve));
  let pid = 0;
  function pageSend(method, params = {}) {
    const msgId = ++pid;
    return new Promise((resolve) => {
      pagePending.set(msgId, resolve);
      pageWs.send(JSON.stringify({ id: msgId, method, params }));
    });
  }
  await pageSend('Page.enable');
  await pageSend('Runtime.enable');
  const issues = [];
  for (const file of files) {
    const url = `http://127.0.0.1:8877/pages/services/${file}`;
    await pageSend('Page.navigate', { url });
    await sleep(1600);
    const evalRes = await pageSend('Runtime.evaluate', { expression: expr, returnByValue: true });
    const value = evalRes.result?.result?.value;
    if (!value) {
      issues.push(`${file} no result ${JSON.stringify(evalRes.result?.exceptionDetails || evalRes)}`);
      continue;
    }
    const flags = [];
    if (value.h1 !== 1) flags.push(`h1 ${value.h1}`);
    if (!value.header) flags.push('no header');
    if (!value.footer) flags.push('no footer');
    if (value.overflow > 2) flags.push(`overflow ${value.overflow}`);
    if (value.whiteOnSolid.length) flags.push(`white-on-solid ${value.whiteOnSolid.map((h) => h.t).join(' | ')}`);
    if (value.navyOnImage.length) flags.push(`navy-on-image ${value.navyOnImage.map((h) => h.t).join(' | ')}`);
    if (value.faq === 'false') flags.push('faq did not open');
    console.log(`${file} | faq ${value.faq} | overflow ${value.overflow} | ${flags.length ? 'ISSUE ' + flags.join('; ') : 'ok'}`);
    if (flags.length) issues.push(`${file}: ${flags.join('; ')}`);
  }
  browser.close();
  pageWs.close();
  edge.kill();
  if (issues.length) {
    console.log('\nISSUES');
    issues.forEach((item) => console.log('- ' + item));
    process.exit(1);
  }
}

run().catch((error) => {
  console.error(error);
  edge.kill();
  process.exit(1);
});
