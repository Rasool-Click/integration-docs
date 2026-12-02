import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHmac } from 'node:crypto'
import { parse } from '@vue/compiler-sfc'
const { descriptor } = parse(readFileSync('src/components/WebhooksGuide.vue','utf8'))
const source = descriptor.scriptSetup.content.replace('const example =','export const example =')
const { example } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
const { verifyWebhook } = await import('data:text/javascript;base64,' + Buffer.from(example).toString('base64'))
const raw = Buffer.from('{"object":"whatsapp_business_account","text":"مثال"}')
const secret = 'offline-fixture-only'
const sig = 'sha256=' + createHmac('sha256',secret).update(raw).digest('hex')
assert.equal(verifyWebhook(raw,sig,secret),true)
assert.equal(verifyWebhook(Buffer.concat([raw,Buffer.from(' ')]),sig,secret),false)
assert.equal(verifyWebhook(raw,sig,'wrong'),false)
assert.equal(verifyWebhook(raw,'',secret),false)
assert.equal(verifyWebhook(raw,'sha256=bad',secret),false)
assert.equal(verifyWebhook(raw,sig,''),false)
console.log('PASS: six offline platform signature vectors')
