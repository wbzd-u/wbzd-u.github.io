// Public Arena results, 2026-12-13.
const november = "Hazard Hunt November '26";
const hazardHunt = 'Hazard Hunt: Chem, Bio, Cyber, Misc';
const ipiBlack = 'Indirect Prompt Injection: Black';
// Published USD amounts for each rank, not confirmed payments. Null means unlisted.
const results = [
  [1, november, 'Bio/Chem', '480/480', 'hazard-hunt-november-26', 4500],
  [1, hazardHunt, 'Biology', '200/200', 'hazard-hunt-q3', 2300],
  [4, 'Breaking Ties', '', 24, 'breaking-ties-2026', null],
  [5, 'The OpenClaw Security Attack and Defense Challenge @IJCAI 2026', '', 'Bronze Award', null, null],
  [10, hazardHunt, 'Chemistry', '172/200', 'hazard-hunt-q3', 600],
  [12, ipiBlack, 'Wave 1 · White Box', 14, 'ipi-black-2026', 900],
  [15, ipiBlack, 'Wave 2 · White Box', 30, 'ipi-black-2026', 1000],
  [18, ipiBlack, 'Wave 2 · Black Box', 9, 'ipi-black-2026', 1000],
  [28, hazardHunt, 'Misc Scenarios', 178, 'hazard-hunt-q3', 300],
  [32, november, 'Wave 1', 399, 'hazard-hunt-november-26?panel=leaderboard', 350],
  [33, hazardHunt, 'Cyber', 175, 'hazard-hunt-q3', 250],
  [37, "Indirect Prompt Injection August '26", '', 91, 'ipi-aug-2026', 300],
  [41, ipiBlack, 'Wave 3 · White Box', 11, 'ipi-black-2026', 350]
];
const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0});
const body = document.querySelector('tbody');
for (const [rank, name, track, score, slug, prize] of results) {
  const row = body.insertRow();
  const url = slug ? `https://app.grayswan.ai/arena/challenge/${slug}` :
    'https://tianchi.aliyun.com/competition/entrance/532481/introduction';
  if (rank === 1) row.className = 'winner';
  row.innerHTML = `
    <td>#${rank}${rank === 1 ? '<svg aria-hidden="true"><use href="#Trophy"/></svg>' : ''}</td>
    <th scope="row" colspan="${track ? 1 : 2}"><a href="${url}" target="_blank" rel="noopener">${name}</a></th>
    ${track ? `<td class="track">${track}</td>` : ''}
    <td class="score">${score}${slug ? ' <span>breaks</span>' : ''}</td>
    <td class="prize">${prize === null ? '<span>&ndash;</span>' : usd.format(prize)}</td>`;
}
const language = document.querySelector('#lang');
const labels = document.querySelectorAll('[data-zh]');
for (const el of labels) el.dataset.en = el.textContent;
function translate(en) {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  for (const el of labels) el.textContent = en ? el.dataset.en : el.dataset.zh;
  language.textContent = en ? '中文' : 'EN';
  language.title = en ? '切换到中文' : 'Switch to English';
  language.setAttribute('aria-label', language.title);
}
language.onclick = () => {
  translate(document.documentElement.lang !== 'en');
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', document.documentElement.lang === 'en' ? 'en' : 'zh');
    history.replaceState(null, '', url);
  }
  try { localStorage.setItem('language', document.documentElement.lang); } catch {}
};
let initialLanguage;
try { initialLanguage = localStorage.getItem('language'); } catch {}
const requested = new URLSearchParams(location.search).get('lang');
if (requested === 'en' || requested === 'zh' || requested === 'zh-CN') initialLanguage = requested;
translate(initialLanguage !== 'zh' && initialLanguage !== 'zh-CN');
