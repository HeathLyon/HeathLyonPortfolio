import fs from 'node:fs';
const defs=['trivia','quip-battle','defend-farm','blade-rally','mafia','movie-showdown'].map(id=>JSON.parse(fs.readFileSync(new URL(`../cartridges/${id}.bpge.json`,import.meta.url),'utf8')));
fs.writeFileSync(new URL('../cartridges/builtin.js',import.meta.url),'// Generated from JSON cartridges.\nexport default '+JSON.stringify(defs,null,2)+';\n');
