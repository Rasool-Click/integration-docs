import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHmac } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const source = readFileSync('src/components/WebhooksGuide.vue', 'utf8')
const extract = name => {
  const marker = 'const ' + name + ' = ' + String.fromCharCode(96)
  const start = source.indexOf(marker) + marker.length
  assert.ok(start >= marker.length)
  const end = source.indexOf(String.fromCharCode(96), start)
  return source.slice(start, end).replaceAll('\\\\', '\\')
}
const fixture = {raw: '{"data":{"text":"مثال / test"}}', id: '550e8400-e29b-41d4-a716-446655440000', secret: 'whsec_documentation_fixture_only'}
const t = Math.floor(Date.now()/1000)
const sign = (ts, raw) => 't='+ts+',v1='+createHmac('sha256', fixture.secret).update(ts+'.'+fixture.id+'.'+raw).digest('hex')
const signature = sign(t,fixture.raw)
const vectors = [fixture.raw, signature, fixture.id, fixture.secret, sign(t-1000,fixture.raw)]
const dir=mkdtempSync(join(tmpdir(),'docs-webhook-'))
try {
  const m=await import('data:text/javascript;base64,'+Buffer.from(extract('node')).toString('base64'))
  assert.equal(m.verifyWebhook(Buffer.from(vectors[0]),vectors[1],vectors[2],vectors[3]),true)
  assert.equal(m.verifyWebhook(Buffer.from(vectors[0]+' '),vectors[1],vectors[2],vectors[3]),false)
  assert.equal(m.verifyWebhook(Buffer.from(vectors[0]),vectors[4],vectors[2],vectors[3]),false)
  writeFileSync(join(dir,'test.py'),extract('python')+'\nimport sys,json\nr,s,i,k,old=json.loads(sys.argv[1])\nassert verify_webhook(r.encode(),s,i,k)\nassert not verify_webhook((r+" ").encode(),s,i,k)\nassert not verify_webhook(r.encode(),old,i,k)\n')
  execFileSync('python3',[join(dir,'test.py'),JSON.stringify(vectors)])
  const stub = '<?php namespace Illuminate\\Http { class Request { public function __construct(private $raw, private $sig, private $id) {} public function header($key) {return $key==="Wessaal-Signature"?$this->sig:$this->id;} public function getContent(){return $this->raw;} } } namespace {'
  const suffix = '\n[$r,$s,$i,$k,$old]=json_decode($argv[1],true); if(!verifyWebhook(new \\Illuminate\\Http\\Request($r,$s,$i),$k) || verifyWebhook(new \\Illuminate\\Http\\Request($r." ",$s,$i),$k) || verifyWebhook(new \\Illuminate\\Http\\Request($r,$old,$i),$k)) exit(1); }'
  writeFileSync(join(dir,'test.php'),stub+'\n'+extract('php')+'\n'+suffix)
  execFileSync('php',[join(dir,'test.php'),JSON.stringify(vectors)])
  console.log('PASS PHP, Node and Python signature examples: valid, tampered and expired')
} finally {rmSync(dir,{recursive:true,force:true})}
