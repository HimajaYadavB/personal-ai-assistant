#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');

if (!fs.existsSync(envPath)) {
  console.error('Missing .env — copy .env.example to .env and fill in your tokens.');
  process.exit(1);
}

const envVars = dotenv.parse(fs.readFileSync(envPath));

const raw = fs.readFileSync(path.join(root, 'mcp', 'servers.json'), 'utf8');
const resolved = raw.replace(/\$([A-Z_]+)/g, (_, name) => envVars[name] ?? '');
const servers = JSON.parse(resolved);

function writeJson(relPath, data) {
  const fullPath = path.join(root, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
  console.log(`✔ Wrote ${relPath}`);
}

writeJson('.mcp.json', { mcpServers: servers });
writeJson('.vscode/mcp.json', { servers }); 
console.log('Done. Restart Claude Code / VS Code to pick up changes.');