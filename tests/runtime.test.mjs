import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runNetwork} from '../runtime.js';

function fixtures(overrides={}) {
  const paths=[];
  const fetcher=async(path)=>{
    paths.push(path);
    assert.match(path,/^\.\/[^/]+\.json$/);
    const data=overrides[path] ?? JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
    return {ok:true,json:async()=>data};
  };
  return {paths,fetcher};
}
test('blank key runs coordinator, specialists, and website action in the published graph',async()=>{
  const {paths,fetcher}=fixtures();
  const trace=[];
  const reply=await runNetwork({request:'Find 5000 kg of coffee grade 85+ under $7/kg and explain document gaps.',fetcher,onTrace:n=>trace.push(n)});
  assert.deepEqual(trace,['trade_coordinator','discovery','website_get_catalog','comparison','website_get_catalog','readiness','website_get_catalog']);
  assert.deepEqual(paths,['./agent-manifest.json','./tradebridge.network.json','./catalog.json','./catalog.json','./catalog.json']);
  assert.match(reply,/2 matching sample offers/);
  assert.match(reply,/Sidama Producers Network.*\$6\.50/);
  assert.match(reply,/Nyungwe Highlands Coffee.*Missing: Packing list/);
});
test('changed requirements affect both matching and exact price boundaries',async()=>{
  const {fetcher}=fixtures();
  const under=await runNetwork({request:'Find 5,000 kg of Rwanda coffee grade 85+ under $6.80/kg',fetcher});
  assert.match(under,/No matching sample offers/);
  const capped=await runNetwork({request:'Find 5,000 kg of Rwanda coffee grade 85+ up to $6.80/kg',fetcher});
  assert.match(capped,/1 matching sample offer\./);
  assert.match(capped,/Nyungwe Highlands Coffee/);
  assert.doesNotMatch(capped,/Sidama/);
});
test('no fake answer if the catalog fails',async()=>{
  const {fetcher}=fixtures();
  await assert.rejects(runNetwork({request:'Compare coffee offers',fetcher:p=>p==='./catalog.json'?{ok:false}:fetcher(p)}),/Could not|unavailable/);
});
test('reject unsupported requests without network activity',async()=>{
  const {paths,fetcher}=fixtures();
  await assert.rejects(runNetwork({request:'Place an order for coffee',fetcher}),/only compares/);
  assert.deepEqual(paths,[]);
});
test('a supplied key selects live transport; no real request in test',async()=>{
  const {fetcher}=fixtures();
  let posted;
  const r=await runNetwork({request:'Compare coffee',key:'test-token',model:'example',provider:'openai',fetcher:async(path,init)=>{
    if(path.startsWith('./'))return fetcher(path);
    assert.equal(path,'https://api.openai.com/v1/chat/completions');
    posted=JSON.parse(init.body);
    assert.equal(init.headers.Authorization,'Bearer test-token');
    return {ok:true,json:async()=>({choices:[{message:{content:'Test live reply'}}]})};
  }});
  assert.equal(r,'Test live reply');
  assert.deepEqual(posted.tools.map(t=>t.function.name),['discovery','comparison','readiness']);
});
