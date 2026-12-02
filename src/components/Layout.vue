<script setup>
import WebhooksGuide from './WebhooksGuide.vue'
defineProps({ initialSection: { type: String, default: 'overview' } })
</script>
<template>
  <div class="official-docs">
    <header><a href="/"><img src="/brand/WESSAAL_Primary_On_Light.svg" alt="WESSAAL" /></a><nav><a href="/">Overview</a><a href="/webhooks/">Webhooks</a><a href="https://cloud.wessaal.com/">Cloud</a></nav></header>
    <main id="docs-content">
      <WebhooksGuide v-if="initialSection === 'webhooks'" />
      <article v-else>
        <p class="eyebrow">WESSAAL DEVELOPERS</p>
        <h1>Integrate with WESSAAL Cloud</h1>
        <p>Our supported integration direction is the official WhatsApp Business Platform, subject to account eligibility and required permissions.</p>
        <h2>WESSAAL Cloud API v2</h2>
        <p>The versioned endpoint contract is undergoing verification. Do not implement against earlier endpoint examples or assume an API operation is available until its official contract is published.</p>
        <h2>Get started</h2>
        <ol><li>Review your account eligibility and approved messaging permissions with WESSAAL Cloud.</li><li>Keep access tokens and app secrets on your server.</li><li>Use recipient consent, approved templates where required, and respect opt-outs.</li><li>Review the <a href="/webhooks/">official platform webhook signature guide</a> before processing callbacks.</li></ol>
        <p>Integration support: <a href="mailto:info@wessaal.com">info@wessaal.com</a>.</p>
      </article>
    </main>
    <footer>WESSAAL Al-Masi Information Technology Est. · <a href="https://cloud.wessaal.com/privacy-policy">Privacy</a> · <a href="https://cloud.wessaal.com/terms-conditions">Terms</a></footer>
  </div>
</template>
<style scoped>
.official-docs{max-width:1050px;margin:auto;padding:0 24px;color:#17243b;font:16px/1.7 system-ui,sans-serif}
header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;border-bottom:1px solid #e1e7ef;padding:24px 0}header img{width:145px}nav{display:flex;gap:20px}main{max-width:820px;padding:48px 0 60px}h1{font-size:36px;line-height:1.2;font-weight:700;margin:12px 0 24px}h2{font-size:23px;font-weight:650;margin:30px 0 10px}p,ol{margin:12px 0}ol{list-style:decimal;padding-left:24px}a{color:#155eaa;text-decoration:underline}.eyebrow{font-size:13px;letter-spacing:.1em}footer{border-top:1px solid #e1e7ef;padding:24px 0;font-size:14px}
</style>
