const fs = require('fs');
const path = require('path');

function findHtml(dir){
  const res = [];
  const entries = fs.readdirSync(dir,{withFileTypes:true});
  for(const e of entries){
    const full = path.join(dir,e.name);
    if(e.isDirectory()) res.push(...findHtml(full));
    else if(e.isFile() && e.name.toLowerCase().endsWith('.html')) res.push(path.relative(process.cwd(), full).replace(/\\/g,'/'));
  }
  return res;
}

function generate(pages){
  const rows = pages.map(p=>`    <div class="card">\n      <h3>${p}</h3>\n      <div class="actions">\n        <a class="btn" href="${p}" target="_blank">Ouvrir</a>\n        <button class="btn ghost" data-path="${p}">Copier</button>\n      </div>\n    </div>`).join('\n');
  return `<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Index généré — Nouveau dossier (5)</title>\n<style>body{font-family:system-ui,Arial;margin:20px;background:#0b1220;color:#e6eef7} .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px} .card{background:#071226;padding:12px;border-radius:8px;border:1px solid rgba(255,255,255,0.03)} .btn{background:#0ea5a4;color:#012;padding:8px 10px;border-radius:6px;text-decoration:none;border:none;cursor:pointer} .ghost{background:transparent;border:1px solid rgba(255,255,255,0.04);color:#9fb5c8}</style>\n</head>\n<body>\n<h1>Index des pages (généré)</h1>\n<p>Liste automatique des fichiers HTML trouvés dans le projet.</p>\n<div class="grid">\n${rows}\n</div>\n<script>document.addEventListener('click', (e)=>{ if(e.target && e.target.dataset && e.target.dataset.path){ navigator.clipboard && navigator.clipboard.writeText(e.target.dataset.path).then(()=>alert('Chemin copié: '+e.target.dataset.path)).catch(()=>alert('Impossible de copier')); } });</script>\n</body>\n</html>`;
}

const pages = findHtml(process.cwd());
const out = generate(pages);
fs.writeFileSync(path.join(process.cwd(),'index.html'), out, 'utf8');
console.log('index.html généré avec', pages.length, 'pages');
