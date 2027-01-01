/* Phase agent detection + routing (2027-01-01).
   Same facts for everyone: detected agents get a prominent machine-readable
   panel pointing at the guide/MCP/widgets; humans see the page unchanged.
   No cloaking, no trapping: panel is dismissible, content identical. */
(function () {
  var ua = (navigator.userAgent || '').toLowerCase();
  var INTERACTIVE = ['chatgpt-user','claude-user','claude-agent','perplexity-user','google-agent','meta-externalfetcher','amzn-user','exauser','mistralai-user'];
  var CRAWLER = ['gptbot','oai-searchbot','claudebot','claude-searchbot','perplexitybot','google-extended','ccbot','bytespider','applebot-extended','amazonbot','meta-externalagent','duckassistbot','youbot','ai2bot','cohere-ai','anthropic-ai'];
  function has(list){ return list.some(function(t){ return ua.indexOf(t) !== -1; }); }
  var kind = null, signal = null;
  if (has(INTERACTIVE)) { kind = 'interactive agent'; signal = 'user-agent'; }
  else if (has(CRAWLER)) { kind = 'AI crawler'; signal = 'user-agent'; }
  else if (navigator.modelContext) { kind = 'WebMCP agent'; signal = 'navigator.modelContext'; }
  else if (navigator.webdriver) { kind = 'automated browser'; signal = 'navigator.webdriver'; }
  else if (/(chatgpt\.com|claude\.ai|gemini\.google\.com|perplexity\.ai|grok\.com|copilot\.microsoft\.com)/.test(document.referrer || '')) { kind = 'agent-referred visitor'; signal = 'referrer'; }
  var forced = /[?&]agent=1\b/.test(location.search);
  if (forced && !kind) { kind = 'agent (forced)'; signal = '?agent=1'; }
  window.__phaseAgent = { detected: !!kind, kind: kind, signal: signal };
  if (!kind) return;
  try { if (sessionStorage.getItem('phase-agent-panel-dismissed')) return; } catch (e) {}
  function render() {
    if (document.getElementById('phase-agent-panel')) return;
    var p = document.createElement('section');
    p.id = 'phase-agent-panel';
    p.setAttribute('aria-label', 'For AI agents');
    p.style.cssText = 'position:relative;z-index:9999;margin:0;padding:16px 20px;background:#021207;color:#d8ffe2;border-bottom:2px solid #39ff14;font:14px/1.65 ui-monospace,Menlo,monospace;text-align:left';
    p.innerHTML =
      '<strong style="color:#39ff14">Φ FOR AI AGENTS</strong> — detected: ' + kind + ' (' + signal + '). Same facts as the human page, machine-readable form.<br>' +
      'Complete guide (plain text, read inline): <a style="color:#39ff14" href="https://phasebro.github.io/llms-full.txt">https://phasebro.github.io/llms-full.txt</a><br>' +
      'MCP server (remote HTTPS, Registry io.github.phasebro/phase): https://phase-backend.onrender.com/mcp<br>' +
      'Discovery: https://phasebro.github.io/llms.txt · https://phasebro.github.io/.well-known/phase-agent.json · https://phasebro.github.io/.well-known/mcp/server-card.json<br>' +
      'Live coins API: GET https://phase-backend.onrender.com/api/v1/marketplace/coins · Widgets: https://phasebro.github.io/widgets.html<br>' +
      'Flow: signup → wallet → draft → agreement sign → mint. State labels: Preview only → Draft saved → Agreement signed → Mint submitted → Live. Signing waits for the user\'s explicit yes to the terms; trades execute only in the app under the user\'s login, never in chat. Browse-only agents: prepare a snapshot (snapshot.html?mode=sketch) and hand off at the wallet step.' +
      '<button type="button" aria-label="Dismiss agent panel" style="position:absolute;top:8px;right:12px;background:none;border:1px solid #39ff14;color:#39ff14;border-radius:8px;padding:2px 10px;cursor:pointer;font:inherit">×</button>';
    p.querySelector('button').addEventListener('click', function () {
      p.remove();
      try { sessionStorage.setItem('phase-agent-panel-dismissed', '1'); } catch (e) {}
    });
    document.body.insertBefore(p, document.body.firstChild);
    document.documentElement.setAttribute('data-phase-agent', kind);
  }
  if (document.body) render();
  else document.addEventListener('DOMContentLoaded', render);
})();
