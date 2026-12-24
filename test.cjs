const assert=require('node:assert/strict')
const {profile,brief}=Function(require('node:fs').readFileSync('core.js','utf8')+';return {profile,brief}')()
assert.equal(profile('de.linkedin.com/in/test-1?trk=x'),'https://www.linkedin.com/in/test-1/')
for(const url of ['linkedin.com.evil.org/in/test','linkedin.com/company/test','linkedin.com/in/%2F','http://example.org'])assert.equal(profile(url),undefined)
assert.deepEqual(brief('Deniz\nExperience\nQA\nQA\nAusbildung\nKIT\nFaaliyetler\nTest').map(g=>g.short),['Deniz','QA','KIT','Test'])
assert.deepEqual(brief(' '),[])
const portrait=Function(require('node:fs').readFileSync('core.js','utf8')+';return portrait')()
for(const [input,expected] of [['Ada Kaya - QA Automation Engineer at TestLab','test otomasyon mühendisi'],['Deniz Kaya\nExperience\nSenior Product Designer\nStudio','kıdemli ürün tasarımcısı'],['Ali\nEducation\nKIT','KIT'],['Ada','yeterli']]){
 const output=portrait(brief(input))
 assert.ok(output.text.includes(expected),output.text)
 console.log(output)
}
const excerpts=Function(require('node:fs').readFileSync('core.js','utf8')+';return excerpts')()
for(const title of ['Responsable de proyectos','Leiterin der Entwicklung','プロジェクトマネージャー']){
 assert.equal(excerpts('Alex Kim - '+title).title,title)
}
assert.equal(excerpts('Ada\nAnalyst\nAbout\nI build data products for retail companies. More here.').bio,'I build data products for retail companies.')
