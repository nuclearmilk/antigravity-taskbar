const fs = require('fs');
const path = require('path');
const {
  DEFAULT_SETTINGS,
  normalizeSettings,
  saveSettings
} = require('./helpers.cjs');
const {
  readDevToolsPort,
  listEligiblePages,
  CdpSession
} = require('./cdp-client.cjs');

const BINDING_NAME = '__agTaskbarSettingsBridge';

function readPluginVersion() {
  try {
    const pkgPath = path.resolve(__dirname, '../package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
    if (pkg && typeof pkg.version === 'string' && pkg.version.trim()) {
      return pkg.version.trim();
    }
  } catch {}
  return '1.1.0';
}

function createSettingsBridge({
  getSettings,
  onSettingsChange,
  dataDir,
  log = () => {},
  pollIntervalMs = 2500
}) {
  const version = readPluginVersion();
  const injectSource = fs.readFileSync(
    path.resolve(__dirname, 'settings-ui-inject.js'),
    'utf-8'
  ).trim();

  const sessions = new Map(); // targetId -> { session, targetUrl }
  const connecting = new Set();
  let pollTimer = null;
  let stopped = false;
  let loggedNoPort = false;
  let syncInFlight = false;

  function buildInjectExpression() {
    const payload = JSON.stringify({
      version,
      settings: getSettings()
    });
    return `(${injectSource})(${payload});`;
  }

  function broadcastSync(settings) {
    const expr = `try { window.__agTaskbarSettingsSync && window.__agTaskbarSettingsSync(${JSON.stringify(settings)}, ${JSON.stringify(version)}); } catch {}`;
    for (const [id, entry] of sessions.entries()) {
      if (entry.session.closed) {
        sessions.delete(id);
        continue;
      }
      entry.session.send('Runtime.evaluate', { expression: expr, silent: true }).catch(() => {});
    }
  }

  function handleBindingPayload(rawPayload) {
    if (!rawPayload || typeof rawPayload !== 'string') return;
    let msg;
    try {
      msg = JSON.parse(rawPayload);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    let next;
    if (msg.type === 'reset') {
      next = saveSettings({ ...DEFAULT_SETTINGS }, dataDir);
    } else if (msg.type === 'update' && msg.patch && typeof msg.patch === 'object') {
      const merged = { ...getSettings(), ...msg.patch };
      next = saveSettings(normalizeSettings(merged), dataDir);
    } else {
      return;
    }

    try {
      onSettingsChange(next);
    } catch (err) {
      log(`onSettingsChange error: ${err?.message || err}`);
    }
    broadcastSync(next);
  }

  async function attachTarget(target) {
    const id = target.id || target.webSocketDebuggerUrl;
    if (stopped || sessions.has(id) || connecting.has(id)) return;
    connecting.add(id);

    try {
      const session = await CdpSession.connect(target.webSocketDebuggerUrl, 3000);
      if (stopped) {
        session.close();
        return;
      }

      session.onClose = () => {
        sessions.delete(id);
      };

      session.on('Runtime.bindingCalled', (params) => {
        if (params && params.name === BINDING_NAME) {
          handleBindingPayload(params.payload);
        }
      });

      session.on('Runtime.executionContextCreated', (params) => {
        if (stopped) return;
        const aux = params?.context?.auxData;
        if (aux && aux.isDefault) {
          session
            .send('Runtime.evaluate', { expression: buildInjectExpression(), silent: true })
            .catch(() => {});
        }
      });

      await session.send('Runtime.enable');
      await session.send('Runtime.addBinding', { name: BINDING_NAME });
      await session.send('Runtime.evaluate', {
        expression: buildInjectExpression(),
        silent: true
      });

      sessions.set(id, { session, targetUrl: target.url || '' });
      log(`Settings UI attached to Antigravity target: ${target.title || id}`);
    } catch (err) {
      log(`Settings bridge attach skipped (${target.title || id}): ${err?.message || err}`);
    } finally {
      connecting.delete(id);
    }
  }

  async function syncOnce() {
    if (stopped || syncInFlight) return;
    syncInFlight = true;
    try {
      const port = readDevToolsPort();
      if (!port) {
        if (!loggedNoPort) {
          loggedNoPort = true;
          log('DevToolsActivePort not found; Settings UI injection standing by.');
        }
        return;
      }
      loggedNoPort = false;

      const pages = await listEligiblePages(port);
      const activeIds = new Set(pages.map((p) => p.id || p.webSocketDebuggerUrl));

      for (const [id, entry] of sessions.entries()) {
        if (!activeIds.has(id) || entry.session.closed) {
          try {
            entry.session.close();
          } catch {}
          sessions.delete(id);
        }
      }

      for (const page of pages) {
        const id = page.id || page.webSocketDebuggerUrl;
        if (!sessions.has(id)) {
          await attachTarget(page);
        }
      }
    } catch {
      // ignore transient CDP discovery errors when host is starting/reloading
    } finally {
      syncInFlight = false;
    }
  }

  function start() {
    if (stopped || pollTimer) return;
    void syncOnce();
    pollTimer = setInterval(() => {
      void syncOnce();
    }, pollIntervalMs);
    if (typeof pollTimer.unref === 'function') {
      pollTimer.unref();
    }
  }

  function stop() {
    stopped = true;
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    for (const entry of sessions.values()) {
      try {
        entry.session.close();
      } catch {}
    }
    sessions.clear();
  }

  return { start, stop, syncOnce, broadcastSync };
}

module.exports = {
  BINDING_NAME,
  readPluginVersion,
  createSettingsBridge
};
