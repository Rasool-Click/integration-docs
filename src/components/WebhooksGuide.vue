<script setup>
const events = [
  ['messages.queued', 'Outbound message queued for dispatch.'],
  ['messages.sent', 'Message status transitions to sent.'],
  ['messages.delivered', 'Message status transitions to delivered.'],
  ['messages.failed', 'Message status transitions to failed.'],
  ['messages.inbound', 'A new inbound message is persisted as received (not historical sync).'],
  ['instances.connected', 'Instance status transitions to connected.'],
  ['instances.disconnected', 'Instance status transitions to disconnected.'],
]
const headers = 'Content-Type: application/json\nWessaal-Signature: t=UNIX_SECONDS,v1=HEX_HMAC_SHA256\nWessaal-Delivery: DELIVERY_UUID\nWessaal-Event: messages.sent\nUser-Agent: Wessaal-Webhook/1.0'
const envelope = JSON.stringify({id:'550e8400-e29b-41d4-a716-446655440000',event:'messages.sent',created_at:'2026-12-01T12:00:00+00:00',data:{id:123,workspace_id:85,instance_id:7,message_id:'example-message-id',direction:'outbound',status:'sent',message_type:'text'}}, null, 2)
const php = `// Laravel: verify before decoding the request body.
function verifyWebhook(\\Illuminate\\Http\\Request $request, string $secret): bool {
    $sig = (string) $request->header('Wessaal-Signature');
    $id = (string) $request->header('Wessaal-Delivery');
    if ($secret === '' || $id === '' ||
        !preg_match('/^t=(\\d+),v1=([a-f0-9]{64})$/D', $sig, $m)) return false;
    if (abs(time() - (int) $m[1]) > 300) return false;
    $raw = $request->getContent();
    $expected = hash_hmac('sha256', $m[1].'.'.$id.'.'.$raw, $secret);
    return hash_equals($expected, $m[2]);
}
// Reject invalid signatures with HTTP 401.
// Read the secret from a protected server-side setting.`
const node = `import { createHmac, timingSafeEqual } from 'node:crypto';
// raw must be a Buffer; Express: express.raw({type:'application/json'})
// Register the raw middleware before any JSON parser on this route.
export function verifyWebhook(raw, signature, deliveryId, secret) {
  const m = /^t=(\\d+),v1=([a-f0-9]{64})$/.exec(signature ?? '');
  if (!secret || !deliveryId || !m || !Buffer.isBuffer(raw)) return false;
  const timestamp = Number(m[1]);
  if (!Number.isSafeInteger(timestamp) ||
      Math.abs(Date.now()/1000 - timestamp) > 300) return false;
  const expected = createHmac('sha256', secret)
    .update(m[1] + '.' + deliveryId + '.').update(raw).digest();
  return timingSafeEqual(expected, Buffer.from(m[2], 'hex'));
}`
const python = `import hashlib, hmac, re, time

def verify_webhook(raw: bytes, signature: str,
                   delivery_id: str, secret: str) -> bool:
    m = re.fullmatch(r't=([0-9]+),v1=([a-f0-9]{64})', signature or '')
    if not secret or not delivery_id or not m:
        return False
    if abs(time.time() - int(m[1])) > 300:
        return False
    signed = (m[1] + '.' + delivery_id + '.').encode('utf-8') + raw
    expected = hmac.new(secret.encode('utf-8'), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, m[2])
# Flask: raw = request.get_data(); pass the two headers before JSON parsing.`
</script>

<template>
  <div class="docs-guide-layout webhook-guide">
    <article class="docs-article guide-article">
      <div class="docs-breadcrumb"><a href="/">Documentation</a><span> / </span><span>Webhooks</span></div>
      <h1 class="reference-title">Webhooks</h1>
      <p class="reference-intro">Receive signed Linked Devices events at your own HTTPS endpoint, scoped to an entitled workspace.</p>
      <div class="intro-rule" />
      <h2 id="setup" class="section-title">Set up an endpoint</h2>
      <ol class="doc-bullet-list">
        <li>Open <a href="https://dashboard.wessaal.com/">WESSAAL Dashboard</a>, choose your workspace, and open Developer Tools → Webhooks.</li>
        <li>Create an endpoint with a public HTTPS URL and select the event types to receive. Eligible workspaces can create up to five non-revoked endpoints.</li>
        <li>Save the signing secret securely when it is revealed on creation. It is separate from your API key, stored encrypted, and not retrievable in plaintext later.</li>
        <li>Use Send Test Webhook on an active endpoint to receive a signed <code>test.ping</code> payload. Inspect its Delivery Logs; an accepted test action alone does not prove success.</li>
      </ol>
      <h2 id="delivery" class="section-title lower-title">Delivery and retries</h2>
      <ul class="doc-bullet-list">
        <li>Business events are queued asynchronously after the database transaction commits. Only active, subscribed endpoints in an entitled workspace receive events. Entitlement is rechecked before delivery and retry.</li>
        <li>Requests use HTTP POST with a 15-second timeout. Any 2xx response is successful. Redirects are not followed.</li>
        <li>After a failed attempt, automatic retries are scheduled after 5, 30, 120 and 360 minutes respectively (up to five total attempts). Delays are relative to the preceding failure; actual delivery depends on queue availability.</li>
        <li>After 50 consecutive failed attempts, an active endpoint is disabled; a successful attempt resets the failure counter. Pause stops delivery; Resume re-enables a paused or disabled endpoint and resets its failure count.</li>
        <li>Delivery logs include attempt number, status, timing, payload, error and a truncated response body (up to 2,000 bytes). Do not return secrets in responses.</li>
        <li>Use a durable deduplication key scoped to your endpoint and the delivery UUID. Retries reuse the UUID and original event data but generate a fresh timestamp and signature. Do not assume ordering, exactly-once delivery, replay of missed events, or guaranteed delivery.</li>
      </ul>
      <h2 id="events" class="section-title lower-title">Supported business events</h2>
      <p class="section-description">The current release exposes these seven event types. This describes the implemented transitions, not a guarantee that every provider pathway emits every event.</p>
      <div class="status-code-list"><div v-for="event in events" :key="event[0]" class="status-code-row webhook-event"><code>{{ event[0] }}</code><p>{{ event[1] }}</p></div></div>
      <p class="section-description">The test event is <code>test.ping</code>, with data <code>{ "test": true, "message": "This is a test delivery from Wessaal." }</code>; it is not a subscription event.</p>
      <h2 id="payload" class="section-title lower-title">Request headers and envelope</h2>
      <pre class="guide-code webhook-code"><code>{{ headers }}</code></pre>
      <p class="section-description">Illustrative JSON envelope (formatted for readability only; verify actual received bytes):</p>
      <pre class="guide-code webhook-code"><code>{{ envelope }}</code></pre>
      <p class="section-description">Message data contains id, workspace_id, instance_id, message_id, direction, status and message_type; identifiers or metadata may be null. Instance events contain id, workspace_id and status. Message text and raw provider payloads are not included. The event header and envelope event identify the same event; the delivery header and envelope id identify the same delivery.</p>
      <h2 id="signature" class="section-title lower-title">Verify the signature</h2>
      <p class="section-description">Extract the Unix timestamp (seconds) and lowercase hexadecimal HMAC from <code>Wessaal-Signature</code>. Use the exact <code>Wessaal-Delivery</code> value and untouched raw JSON bytes.</p>
      <pre class="guide-code webhook-code"><code>signed = timestamp + "." + delivery_id + "." + raw_body
signature = hex(HMAC-SHA256(secret, signed))</code></pre>
      <ul class="doc-bullet-list">
        <li>Use constant-time comparison, reject malformed or missing headers and enforce a recommended 300-second clock tolerance.</li>
        <li>Never parse and re-serialize JSON before verifying. After verification, decode JSON and check that the envelope id and event match the corresponding headers; reject unexpected workspace or event values.</li>
        <li>Only acknowledge with 2xx after durable acceptance, including already-processed duplicates. Handle work asynchronously in your application.</li>
        <li>Rotate Secret returns a new secret once and changes the signing key immediately. Update your receiver securely; no overlap period is guaranteed.</li>
        <li>Production requires HTTPS with a public destination. Private/reserved IPs and DNS failures are blocked, destinations are revalidated and DNS is pinned before sending (SSRF defense).</li>
      </ul>
      <h3>PHP / Laravel</h3><pre class="guide-code webhook-code"><code>{{ php }}</code></pre>
      <h3>Node.js</h3><pre class="guide-code webhook-code"><code>{{ node }}</code></pre>
      <h3>Python</h3><pre class="guide-code webhook-code"><code>{{ python }}</code></pre>
      <h2 id="management" class="section-title lower-title">Manage endpoints</h2>
      <p class="section-description">Use the Webhooks tab to create/edit/delete endpoints, choose events, pause/resume, rotate secrets, test delivery and inspect logs. Dashboard management routes use authenticated workspace access and are not part of the public <code>/integration/v1</code> API-key contract.</p>
      <div class="article-footnote">Contract reviewed against Linked Devices main release 3ca37a5155a1 (1 December 2026). No live customer delivery is claimed by this documentation.</div>
    </article>
    <aside class="guide-side" aria-label="Webhooks contents"><div class="guide-side-inner">
      <div class="side-heading"><span>ON THIS PAGE</span></div>
      <a class="guide-link" href="#setup">Set up an endpoint</a><a class="guide-link" href="#delivery">Delivery and retries</a><a class="guide-link" href="#events">Supported events</a><a class="guide-link" href="#payload">Request headers</a><a class="guide-link" href="#signature">Signature verification</a><a class="guide-link" href="#management">Manage endpoints</a>
      <div class="side-divider" /><p class="guide-note">5 endpoints per entitled workspace. Use only a protected, server-side signing secret.</p>
    </div></aside>
  </div>
</template>

<style scoped>
.webhook-code { white-space: pre; overflow-x: auto; margin: 16px 0 24px; }
.webhook-event { grid-template-columns: minmax(160px, 220px) 1fr; gap: 16px; }
.webhook-guide h2 { scroll-margin-top: 90px; }
.webhook-guide h3 { font-weight: 600; margin-top: 24px; }
.webhook-guide article a { text-decoration: underline; }
@media (max-width: 640px) { .webhook-event { display: block; } }
</style>

