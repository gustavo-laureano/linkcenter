// Lê o RSS público do Behance e gera projects.js (rodado pela GitHub Action).
// O navegador não consegue ler o feed direto (sem CORS), por isso os dados ficam no repo.
// É .js (e não .json) pra funcionar até abrindo o index.html direto do disco.
import { writeFileSync } from 'node:fs';

const USER = 'gustavolaureano';
const res = await fetch(`https://www.behance.net/feeds/user?username=${USER}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (linkcenter)' },
});
if (!res.ok) throw new Error(`Behance respondeu ${res.status}`);
const xml = await res.text();

const tag = (s, t) => {
    const m = s.match(new RegExp(`<${t}>\\s*(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?\\s*</${t}>`));
    return m ? m[1].trim() : '';
};

const projetos = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const img = (tag(item, 'description').match(/src='([^']+)'/) || [])[1] || '';
    return {
        titulo: tag(item, 'title'),
        link: tag(item, 'link'),
        capa: img.replace('/projects/404/', '/projects/808/'),
        data: new Date(tag(item, 'pubDate')).toISOString().slice(0, 10),
    };
});

writeFileSync('projects.js', '// gerado por scripts/behance.mjs, não edite\nwindow.PROJETOS = ' + JSON.stringify(projetos, null, 2) + ';\n');
console.log(`${projetos.length} projetos salvos`);
