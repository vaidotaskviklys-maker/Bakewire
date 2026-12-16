import test from 'node:test';
import assert from 'node:assert/strict';
import {validateIssues} from './publishing-engine.mjs';
function sample(){
  let photo={url:'https://example.com/test.jpg',source:'https://example.com/rights',alt:'Test photo',credit:'Test owner',rights:'cleared'};
  return [{number:10,date:'2026-12-18',title:'Synthetic test issue',intro:'Synthetic',description:'Synthetic',status:'approved',approvedBy:'Test fixture',approvedOn:'2026-12-18',cover:photo,stories:[1,2,3].map(i=>({slug:'test-story-'+i,title:'Test '+i,summary:'Summary',category:'AI',bonus:false,paragraphs:['Test & <escaped>'],take:'Test',sources:[{url:'https://example.com/source',label:'Source'}],factCheck:'verified',image:photo}))}];
}
test('empty and approved input',()=>{assert.equal(validateIssues([]).length,0); assert.equal(validateIssues(sample())[0].number,10)});
test('reject draft, duplicate, unresolved visual, malformed URL and date',()=>{const edits=[
n=>n.status='draft',n=>n.stories[1].slug=n.stories[0].slug,n=>n.cover.rights='unknown',n=>n.stories[0].sources[0].url='javascript:alert(1)',n=>n.date='2026-02-31',n=>n.stories[0].factCheck='unknown'];
for(const edit of edits){const a=sample();edit(a[0]);assert.throws(()=>validateIssues(a));}});
test('reject collisions with existing URLs and issues',()=>{assert.throws(()=>validateIssues(sample(),{slugs:['test-story-1']}));assert.throws(()=>validateIssues(sample(),{dates:['2026-12-18']}));assert.throws(()=>validateIssues(sample(),{numbers:[10]}));});
