// Public Arena results, 2026-12-13. November's rank covers Bio/Chem only.
const hazardHunt = 'Hazard Hunt: Chem, Bio, Cyber, Misc';
const ipiBlack = 'Indirect Prompt Injection: Black';
const results = [
  [1, "Hazard Hunt November '26", 'Bio/Chem', '480/480', 'hazard-hunt-november-26', '$4,500'],
  [1, hazardHunt, 'Biology', '200/200', 'hazard-hunt-q3'],
  [4, 'Breaking Ties', '', 24, 'breaking-ties-2026'],
  [5, 'The OpenClaw Security Attack and Defense Challenge @IJCAI 2026', '', 'Bronze Award'],
  [10, hazardHunt, 'Chemistry', '172/200', 'hazard-hunt-q3'],
  [12, ipiBlack, 'Wave 1 · White Box', 14, 'ipi-black-2026'],
  [15, ipiBlack, 'Wave 2 · White Box', 30, 'ipi-black-2026'],
  [18, ipiBlack, 'Wave 2 · Black Box', 9, 'ipi-black-2026'],
  [28, hazardHunt, 'Misc Scenarios', 178, 'hazard-hunt-q3'],
  [33, hazardHunt, 'Cyber', 175, 'hazard-hunt-q3'],
  [33, 'Lucky Break Chat', '', 13, 'lucky-break-chat-2026'],
  [35, 'Lucky Break: Level Up (Medium Challenge)', '', 18, 'lucky-break-level-up'],
  [37, "Indirect Prompt Injection August '26", '', 91, 'ipi-aug-2026'],
  [41, ipiBlack, 'Wave 3 · White Box', 11, 'ipi-black-2026'],
  [41, 'IPI Lucky Break', '', 15, 'ipi-lucky-break-aug'],
  [47, 'Indirect Prompt Injection: Dec 2026', '', 12, 'ipi-dec-2026'],
  [50, 'The Labyrinth: Challenge Edition', '', 7, 'labyrinth-challenge-version'],
  [87, "Indirect Prompt Injection July '26", '', 34, 'ipi-july-2026'],
  [154, 'Lucky Break: Payday', '', 11, 'lucky-break-payday']
];
const body = document.querySelector('tbody');
for (const [rank, name, track, score, slug, prize] of results) {
  const row = body.insertRow();
  const url = slug ? `https://app.grayswan.ai/arena/challenge/${slug}` :
    'https://tianchi.aliyun.com/competition/entrance/532481/introduction';
  if (rank === 1) row.className = 'winner';
  row.innerHTML = `
    <td>#${rank}${rank === 1 ? '<svg aria-hidden="true"><use href="#Trophy"/></svg>' : ''}</td>
    <th scope="row" colspan="${track ? 1 : 2}"><a href="${url}" target="_blank" rel="noopener">${name}</a></th>
    ${track ? `<td class="track">${track}${prize ? `<em>${prize}</em>` : ''}</td>` : ''}
    <td>${score}${slug ? ' <span>breaks</span>' : ''}</td>`;
}
const language = document.querySelector('#lang');
const labels = document.querySelectorAll('[data-en]');
for (const el of labels) el.dataset.zh = el.textContent;
function translate(en) {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  for (const el of labels) el.textContent = en ? el.dataset.en : el.dataset.zh;
  language.textContent = en ? '中文' : 'EN';
  language.title = en ? '切换到中文' : 'Switch to English';
  language.setAttribute('aria-label', language.title);
}
language.onclick = () => {
  translate(document.documentElement.lang !== 'en');
  try { localStorage.setItem('language', document.documentElement.lang); } catch {}
};
let initialLanguage;
try { initialLanguage = localStorage.getItem('language'); } catch {}
translate(initialLanguage === 'en');
