<script setup>
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const isWebhooks = () => route.path.replace(/\/$/, '') === '/webhooks'
const title = () => isWebhooks() ? 'Webhooks — Linked Devices' : 'API Documentation'
const description = () => isWebhooks() ? 'Workspace webhooks: event payloads, delivery retries, endpoint management and HMAC-SHA256 signature verification for WESSAAL Linked Devices.' : 'WESSAAL developer documentation: authentication, quickstart, API endpoints and code examples.'
const canonical = () => isWebhooks() ? 'https://docs.wessaal.com/webhooks/' : 'https://docs.wessaal.com/'

useHead(() => ({
  titleTemplate: '%s | WESSAAL Developers',
  title: title(),
  meta: [
    { name: 'description', content: description() },
    { property: 'og:title', content: title() + ' | WESSAAL Developers' },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: canonical() },
    { property: 'og:description', content: description() },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
  link: [
    { rel: 'canonical', href: canonical() },
  ],
}))
</script>

<template>
  <RouterView />
</template>
