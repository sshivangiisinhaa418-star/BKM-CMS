const crypto = require('node:crypto');
const { getDb, logAudit } = require('../db');
const { isValidWebhookUrl } = require('../middleware/security');

function signPayload(bodyString, secret) {
  return crypto.createHmac('sha256', secret).update(bodyString).digest('hex');
}

async function sendSignedWebhook({ url, event, payload, secret, timeoutMs = 5000 }) {
  if (!isValidWebhookUrl(url)) {
    throw new Error('Blocked or invalid webhook URL. Only safe http:// or https:// endpoints are allowed.');
  }

  const bodyString = JSON.stringify({
    event,
    company: 'BKM Industries Limited',
    timestamp: new Date().toISOString(),
    ...payload,
  });

  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': 'BKM-Industries-CMS-Webhook/1.0',
    'X-BKM-CMS-Event': event,
    'X-BKM-Delivery-Id': crypto.randomUUID(),
  };

  if (secret) {
    headers['X-BKM-Signature-256'] = `sha256=${signPayload(bodyString, secret)}`;
  }

  const start = Date.now();
  const resp = await fetch(url, {
    method: 'POST',
    headers,
    body: bodyString,
    signal: AbortSignal.timeout(timeoutMs),
  });
  return {
    ok: resp.ok,
    status: resp.status,
    statusText: resp.statusText,
    latencyMs: Date.now() - start,
  };
}

async function notifyConfiguredWebhook(event, payload) {
  try {
    const row = getDb().prepare("SELECT value_json FROM settings WHERE key = 'integration'").get();
    if (!row) return;
    const cfg = JSON.parse(row.value_json);
    if (!cfg.webhookEnabled || !cfg.webhookUrl) return;
    const secret = cfg.webhookSecret || process.env.WEBHOOK_SECRET || '';
    const result = await sendSignedWebhook({ url: cfg.webhookUrl, event, payload, secret });
    if (!result.ok) {
      logAudit('Webhook', 'Delivery Warning', 'Settings', cfg.webhookUrl, `${event} → HTTP ${result.status}`);
    }
  } catch (err) {
    logAudit('Webhook', 'Delivery Failed', 'Settings', event, err.message || 'Timeout/network error');
  }
}

module.exports = {
  signPayload,
  sendSignedWebhook,
  notifyConfiguredWebhook,
};
