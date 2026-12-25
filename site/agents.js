/* Designora — agent guide: one command or config file per client. */
(() => {
  'use strict';
  const json = (key, extra = {}) => JSON.stringify({ [key]: { 'frontend-library': { ...extra, command: 'python3', args: ['/path/to/Designora/scripts/library-mcp.py'] } } }, null, 2);
  const CLIENTS = {
    claude: ['claude mcp add --scope user frontend-library -- python3 "$PWD/scripts/library-mcp.py"', 'Run this inside the Designora folder. It makes the library available in all your projects.'],
    codex: ['codex mcp add frontend-library -- python3 "$PWD/scripts/library-mcp.py"', 'Run this inside the Designora folder.'],
    cursor: [json('mcpServers'), 'Save this as .cursor/mcp.json in your project. Replace /path/to with the folder you cloned into.'],
    vscode: [json('servers', { type: 'stdio' }), 'Save this as .vscode/mcp.json in your project. Replace /path/to with the folder you cloned into.'],
  };
  const tabs = [...document.querySelectorAll('#clients button')];
  const show = (tab) => {
    tabs.forEach((t) => { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
    [document.getElementById('c-client').textContent, document.getElementById('client-help').textContent] = CLIENTS[tab.dataset.client];
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1 }[e.key]; if (n === undefined) return; const next = tabs[(n + tabs.length) % tabs.length]; show(next); next.focus(); });
  });
  show(tabs[0]);
})();
