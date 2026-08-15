const { execSync } = require('child_process');
const notifier = require('node-notifier');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const stateFile = path.join(root, '.last-check-time.json');

// Load or initialize last check timestamp
let lastCheck = new Date(Date.now() - 15 * 60 * 1000).toISOString(); // default: 15 min ago
if (fs.existsSync(stateFile)) {
  lastCheck = JSON.parse(fs.readFileSync(stateFile, 'utf8')).lastCheck;
}

const prompt = `Check my Gmail for unread emails received after ${lastCheck}. 
Also check my open Jira tickets and GitLab MRs assigned to me for any changes. 
If there's anything new, summarize each item briefly (sender/subject for emails, 
ticket/MR name for others). If nothing new, respond with exactly: NOTHING_NEW`;

try {
  const result = execSync(`claude -p "${prompt}" --output-format text`, {
    cwd: root,
    encoding: 'utf8',
    timeout: 120000
  });

  if (!result.includes('NOTHING_NEW')) {
    notifier.notify({
      title: 'Dev Assistant Update',
      message: result.slice(0, 250),
      sound: true
    });
  }

  // Update the timestamp for next run
  fs.writeFileSync(stateFile, JSON.stringify({ lastCheck: new Date().toISOString() }));
} catch (err) {
  console.error('Check failed:', err.message);
}