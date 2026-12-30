const assert=require('node:assert/strict');
const content=require('../src/content.js');
const seen={id:new Set(),title:new Set(),body:new Set()};
for(const c of content){
  for(const key of ['id','title','body']){
    assert.equal(typeof c[key],'string','Missing '+key);
    const normalized=c[key].toLowerCase().replace(/[^a-z0-9]/g,'');
    assert(!seen[key].has(normalized),'Duplicate '+key+': '+c.id);
    seen[key].add(normalized);
  }
  assert(c.body.length>=60&&c.body.length<=600,'Body length: '+c.id);
  if(c.kind==='Fact'){
    assert(c.verified&&c.sourceLabel&&Array.isArray(c.sources)&&c.sources.length,'Missing reference: '+c.id);
    for(const source of c.sources)assert(new URL(source).protocol==='https:','Invalid source URL: '+c.id);
  }else assert(c.kind.startsWith('Original '),'Unlabeled entry: '+c.id);
}
console.log('Valid: '+content.length+' distinct entries, '+content.filter(c=>c.kind==='Fact').length+' referenced facts. Human editorial review still required.');
