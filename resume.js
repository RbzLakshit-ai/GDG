
// --- Data & professions ---
const professions = [
  'Software Engineer', 'Data Scientist', 'Product Manager', 'Designer', 'Finance Analyst', 'Teacher', 'Researcher', 'Doctor', 'Nurse', 'Lawyer', 'Sales', 'Marketing', 'HR', 'Student', 'Intern'
];

// action verb mapping simple
const verbMap = ['led', 'developed', 'designed', 'implemented', 'improved', 'optimized', 'reduced', 'increased', 'managed', 'built', 'automated', 'analyzed'];

// --- DOM refs ---
const profContainer = document.getElementById('professionFilters');
const templates = document.getElementById('templates');
const preview = document.getElementById('preview');
const themeToggle = document.getElementById('themeToggle');

// populate profession filters
professions.forEach(p => {
  const btn = document.createElement('button');
  btn.className = 'muted-btn';
  btn.textContent = p;
  btn.onclick = () => { document.querySelectorAll('#professionFilters button').forEach(b => b.classList.remove('selected')); btn.classList.add('selected'); document.getElementById('jobTitle').value = p; }
  profContainer.appendChild(btn);
});

// template selector
templates.addEventListener('click', (e) => {
  const t = e.target.closest('.tpl');
  if (!t) return;
  document.querySelectorAll('.tpl').forEach(x => x.classList.remove('selected'));
  t.classList.add('selected');
  renderPreview();
});

// theme
themeToggle.addEventListener('change', () => {
  if (themeToggle.checked) document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme');
});

// helpers to read inputs
function readFields() {
  return {
    name: document.getElementById('name').value || 'Full Name',
    jobTitle: document.getElementById('jobTitle').value || '',
    location: document.getElementById('location').value || '',
    email: document.getElementById('email').value || '',
    phone: document.getElementById('phone').value || '',
    links: document.getElementById('links').value || '',
    education: document.getElementById('education').value.trim(),
    experience: document.getElementById('experience').value.trim(),
    projects: document.getElementById('projects').value.trim(),
    skills: document.getElementById('skills').value,
    certs: document.getElementById('certs').value,
    langs: document.getElementById('langs').value,
    summary: document.getElementById('summary').value
  }
}

function makeBulletsFromExperience(expText) {
  if (!expText) return [];
  // each paragraph is one experience
  const blocks = expText.split('\n').map(s => s.trim()).filter(Boolean);
  const bullets = [];
  blocks.forEach(b => {
    // expected format: Company | Role | Dates | bullet1; bullet2
    const parts = b.split('|').map(p => p.trim());
    const comp = parts[0] || ''; const role = parts[1] || ''; const more = parts.slice(2).join(' | ');
    let rawBullets = [];
    if (more.includes('|')) rawBullets = more.split('|').slice(1).join('|').split(';');
    else if (more.includes(';')) rawBullets = more.split(';');
    else rawBullets = [more];
    rawBullets = rawBullets.map(r => r.trim()).filter(Boolean);
    // add heading bullet
    if (role) bullets.push(`${role} — ${comp}`);
    rawBullets.forEach(rb => {
      // prefix a verb randomly from map for nicer ATS-friendly bullets
      const verb = verbMap[Math.floor(Math.random() * verbMap.length)];
      const cleaned = rb.replace(/^[-\d.\s]+/, '');
      bullets.push(`${verb.charAt(0).toUpperCase() + verb.slice(1)} ${cleaned}`);
    })
  });
  return bullets;
}

function renderPreview() {
  const data = readFields();
  const tpl = document.querySelector('.tpl.selected')?.dataset.tpl || 'minimal';
  // build HTML
  let html = `<div class="r-header"><div><div class="name">${escapeHtml(data.name)}</div><div class="meta">${escapeHtml(data.jobTitle)} • ${escapeHtml(data.location)}</div></div><div class="meta">${escapeHtml(data.email)}<br>${escapeHtml(data.phone)}<br>${escapeHtml(data.links)}</div></div>`;
  if (data.summary) html += `<div class="section"><strong>Summary</strong><div class="meta">${escapeHtml(data.summary)}</div></div>`;
  if (data.skills) html += `<div class="section"><strong>Skills</strong><div class="meta">${escapeHtml(data.skills)}</div></div>`;
  if (data.education) html += `<div class="section"><strong>Education</strong><ul class="bullets">${data.education.split('\n').map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`;
  if (data.experience) html += `<div class="section"><strong>Experience</strong><ul class="bullets">${makeBulletsFromExperience(data.experience).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`;
  if (data.projects) html += `<div class="section"><strong>Projects</strong><ul class="bullets">${data.projects.split('\n').map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`;
  if (data.certs) html += `<div class="section"><strong>Certifications</strong><div class="meta">${escapeHtml(data.certs)}</div></div>`;
  if (data.langs) html += `<div class="section"><strong>Languages & Interests</strong><div class="meta">${escapeHtml(data.langs)}</div></div>`;

  // template styling variations (simple)
  if (tpl === 'modern') html = `<div style="border-left:6px solid var(--accent);padding-left:12px">${html}</div>`;
  else if (tpl === 'creative') html = `<div style="background:linear-gradient(90deg, rgba(11,110,253,0.06), transparent);padding:10px;border-radius:8px">${html}</div>`;
  else if (tpl === 'academic') html = `<div style="font-family: Georgia, 'Times New Roman', serif">${html}</div>`;

  preview.innerHTML = html;
}

function escapeHtml(s) { if (!s) return ''; return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'); }

document.getElementById('generateBtn').addEventListener('click', () => { renderPreview(); computeMatch(); });
document.getElementById('clearBtn').addEventListener('click', () => { if (confirm('Clear all fields?')) { document.querySelectorAll('input[type=text], textarea').forEach(i => i.value = ''); renderPreview(); localStorage.removeItem('resume_builder_v1'); document.getElementById('matchScore').textContent = '—'; } });
document.getElementById('autosaveBtn').addEventListener('click', () => { localStorage.setItem('resume_builder_v1', JSON.stringify(readFields())); alert('Saved locally in browser storage (you can export anytime).'); });

// load from localStorage
window.addEventListener('load', () => {
  const saved = localStorage.getItem('resume_builder_v1');
  if (saved) { try { const obj = JSON.parse(saved); Object.keys(obj).forEach(k => { const el = document.getElementById(k); if (el) el.value = obj[k]; }); } catch (e) { } }
  renderPreview();
});

// Suggest bullets (simple transformation)
document.getElementById('suggestBullets').addEventListener('click', () => {
  const exp = document.getElementById('experience').value;
  const bullets = makeBulletsFromExperience(exp).slice(0, 20);
  if (!bullets.length) { alert('No experience text found. Use the Work Experience field with the format: Company | Role | Dates | bullet1; bullet2'); return; }
  const out = bullets.join('\n');
  promptAndReplace('Suggested bullets (copy to your experience field)', out).then(res => { });
});

function promptAndReplace(title, content) { return new Promise(res => { if (confirm(title + '\n\nCopy suggested bullets to clipboard?')) { navigator.clipboard?.writeText(content).then(() => { alert('Copied to clipboard — paste into your experience or use as reference.'); res(true); }).catch(() => { alert('Could not copy — here are the bullets:\n\n' + content); res(false); }); } else res(false); }); }

// Keyword extractor
document.getElementById('highlightKeywords').addEventListener('click', () => {
  const jd = document.getElementById('jobDesc').value || '';
  if (!jd) return alert('Paste a job description first');
  // naive keyword extractor: pick top frequent nouns-ish by length
  const words = jd.toLowerCase().replace(/[.,()\/] /g, ' ').split(/\s+/).filter(w => w.length > 3);
  const freq = {}; words.forEach(w => freq[w] = (freq[w] || 0) + 1);
  const sorted = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 12);
  alert('Top JD keywords:\n' + sorted.join(', '));
});

// Job match score (very simple): overlap of skills and JD keywords
function computeMatch() {
  const skills = (document.getElementById('skills').value || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const jd = (document.getElementById('jobDesc').value || '').toLowerCase();
  if (!jd || skills.length === 0) { document.getElementById('matchScore').textContent = '—'; return; }
  let hit = 0; skills.forEach(s => { if (jd.includes(s)) hit++; });
  const score = Math.round((hit / skills.length) * 100);
  document.getElementById('matchScore').textContent = score + '% match (' + hit + ' / ' + skills.length + ' skills found)';
}

document.getElementById('jobMatchBtn').addEventListener('click', () => { computeMatch(); alert('Match computed and shown under ATS Score. Use Suggest Bullets to create stronger role-specific bullets.'); });

// Exports
function download(filename, content, mime) { const blob = new Blob([content], { type: mime }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

document.getElementById('downloadTXT').addEventListener('click', () => {
  const text = buildPlainText(); download('resume.txt', text, 'text/plain');
});
document.getElementById('downloadDoc').addEventListener('click', () => {
  const html = buildHTMLForExport(); download('resume.doc', html, 'application/msword');
});

/*
  PDF Export (reworked):
  Instead of calling window.print() on the whole page (where print CSS might hide the preview),
  we open a new window with only the preview HTML and minimal styles, then call print() there.
  This avoids the issue where .panel was hidden by the original @media print rule.
*/
document.getElementById('downloadPDF').addEventListener('click', () => {
  const d = readFields();
  // collect inline <style> tags so the printed page looks similar
  const styles = Array.from(document.querySelectorAll('style')).map(s => s.outerHTML).join('\n');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(d.name)} - Resume</title>${styles}<style>@page{margin:18mm}body{background:#fff;font-family:Inter,ui-sans-serif,system-ui,Arial;padding:18px;color:#0b1220} .resume{max-width:800px;margin:0 auto;padding:22px;border-radius:0}</style></head><body>${preview.innerHTML}</body></html>`;
  const win = window.open('', '_blank', 'width=900,height=800');
  if (!win) { alert('Popup blocked. Please allow popups for this site to enable PDF export.'); return; }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  // try to print once the new window has loaded; include a short timeout fallback
  win.onload = () => { try { win.print(); win.close(); } catch (e) { } };
  setTimeout(() => { try { win.print(); win.close(); } catch (e) { } }, 700);
});

function buildPlainText() { const d = readFields(); let out = `${d.name}\n${d.jobTitle} • ${d.location}\n${d.email} • ${d.phone}\n${d.links}\n\n`; if (d.summary) out += `Summary:\n${d.summary}\n\n`; if (d.skills) out += `Skills: ${d.skills}\n\n`; if (d.education) out += `Education:\n${d.education}\n\n`; if (d.experience) out += `Experience:\n${d.experience}\n\n`; if (d.projects) out += `Projects:\n${d.projects}\n\n`; if (d.certs) out += `Certs: ${d.certs}\n\n`; if (d.langs) out += `Languages & Hobbies: ${d.langs}\n\n`; return out; }

function buildHTMLForExport() { return '<html><head><meta charset="utf-8"></head><body>' + preview.innerHTML + '</body></html>'; }

// Cover letter generation (simple template)
document.getElementById('generateCover').addEventListener('click', () => {
  const d = readFields();
  const company = prompt('Company name (optional)') || 'Hiring Manager';
  const jd = document.getElementById('jobDesc').value || '';
  const opener = `Dear ${company},\n\nI am writing to express my interest in the ${d.jobTitle || 'role'} at ${company}. ${d.summary || ''}`;
  const body = jd ? `\n\nFrom the job description, I bring experience in ${extractShortSkills(jd).slice(0, 5).join(', ')} which aligns well with the role.` : '\n\nI believe my background and skills make me a strong candidate for the role.';
  const closer = `\n\nThank you for your time and consideration.\n\nSincerely,\n${d.name}`;
  const cover = opener + body + closer;
  // copy to clipboard
  navigator.clipboard?.writeText(cover).then(() => alert('Cover letter copied to clipboard. Paste into application and tweak.'), () => alert('Cover letter:\n\n' + cover));
});

function extractShortSkills(text) { return Array.from(new Set(text.toLowerCase().replace(/[.,()]/g, ' ').split(/\s+/).filter(w => w.length > 3))).slice(0, 20); }

// small accessibility: recompute preview while typing (debounced)
let tmr; document.querySelectorAll('input, textarea').forEach(el => el.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { renderPreview(); }, 400); }));

// final render at least once
renderPreview();