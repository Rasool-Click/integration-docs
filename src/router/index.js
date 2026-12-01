import Layout from '../components/Layout.vue'

export const routes = [
  { path: '/', component: Layout },
  { path: '/webhooks/', component: Layout, props: { initialSection: 'webhooks' } },
  { path: '/linked', redirect: '/' },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]
