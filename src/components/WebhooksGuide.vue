<script setup>
const example = "import { createHmac, timingSafeEqual } from 'node:crypto';\n" +
  "export function verifyWebhook(raw, signature, secret) {\n" +
  "  if (!Buffer.isBuffer(raw) || !secret || !/^sha256=[a-f0-9]{64}$/.test(signature || '')) return false;\n" +
  "  const expected = createHmac('sha256', secret).update(raw).digest();\n" +
  "  return timingSafeEqual(expected, Buffer.from(signature.slice(7), 'hex'));\n" +
  "}"
</script>
<template>
  <article>
    <p><a href="/">Documentation</a> / Webhooks</p>
    <h1>Official WhatsApp Platform webhooks</h1>
    <p>Verify inbound platform callbacks with HMAC-SHA256 before processing messages or status events. This guide explains the platform signature format, not a WESSAAL outbound webhook delivery contract.</p>
    <h2>Verification</h2>
    <p>For POST callbacks, the <code>X-Hub-Signature-256</code> header contains <code>sha256=</code> followed by a lowercase hexadecimal HMAC of the exact raw request body using the app secret. Use constant-time comparison. Reject missing or invalid signatures. Do not parse and reserialize JSON before hashing.</p>
    <pre><code>{{ example }}</code></pre>
    <h2>Processing</h2>
    <ul><li>Confirm the account and phone-number identifiers belong to your authorized tenant.</li><li>Deduplicate events and acknowledge valid requests only after durable acceptance.</li><li>Keep app secrets server-side. The initial GET verification challenge is distinct from POST signature verification.</li></ul>
    <p>WESSAAL Cloud's implementation was reviewed against its signature middleware on 2 December 2026. A separate outbound API v2 webhook contract must be verified before publication.</p>
  </article>
</template>
<style scoped>
h1{font-size:36px;line-height:1.2;font-weight:700;margin:20px 0}h2{font-size:23px;font-weight:650;margin:30px 0 10px}p,ul{margin:12px 0}ul{list-style:disc;padding-left:24px}pre{padding:18px;background:#f1f5f9;overflow:auto;border-radius:8px;font-size:13px}a{text-decoration:underline;color:#155eaa}
</style>
