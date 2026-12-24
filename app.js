const $=id=>document.getElementById(id)
const statusText=s=>$('status').textContent=s
function add(parent,tag,text){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function show(raw,caption,translated){
 const out=$('out'),groups=brief(raw)
 out.replaceChildren();out.hidden=true
 if(!groups.length)return statusText('Okunabilir profil metni bulunamadı.')
 out.hidden=false
 add(out,'b',caption+'  /  '+groups.length+' BÖLÜM')
 const {name,text}=translated||portrait(groups)
 add(out,'h2',name)
 add(out,'p',text).style.fontSize='1.15rem'
 const summary=[name,text]
 const actions=add(out,'aside','')
 const copy=add(actions,'button','Özeti kopyala')
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(summary.join('\n'));copy.textContent='Kopyalandı ✓'}catch{copy.textContent='Kopyalama izni yok'}}
 add(actions,'button','Yazdır / PDF').onclick=()=>window.print()
 add(actions,'button','Temizle').onclick=()=>location.reload()
 add(out,'p','Kaynak ayrıntıları')
 for(const g of groups){let d=add(out,'details','');add(d,'summary',g.k);add(d,'pre',g.lines.join('\n'))}
 out.scrollIntoView({behavior:'smooth'})
}
$('manual').onclick=()=>{$('edit').hidden=false;$('raw').focus()}
$('demo').onclick=()=>{statusText('');turkish(`Deniz Kaya
Product Designer · Berlin
About
Küçük işletmeler için erişilebilir ödeme deneyimleri tasarlıyorum.
Experience
Senior Product Designer
Luma Studio
2022 – Günümüz
Education
Anadolu Üniversitesi
Endüstriyel Tasarım
Activity
Bugün tasarım sistemimizde klavye erişilebilirliğini nasıl test ettiğimizi paylaştım.
Skills
Figma
User Research
Prototyping`,'KURGUSAL ÖRNEK')}
$('parse').onclick=()=>{statusText('');turkish($('raw').value,'METİNDEN')}
document.querySelector('nav a').onclick=()=>{$('setup').open=true}
async function json(url){
 const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10500)})
 if(!r.ok)throw Error(String(r.status))
 return r.json()
}
async function preview(url){
 const {data}=await json('https://api.microlink.io/?url='+encodeURIComponent(url))
 if(!data||profile(data.url||url)!==url)return
 const name=(data.title||'').replace(/\s*[|–-]\s*LinkedIn.*$/i,'').trim()
 if(!name||/linkedin|authwall|sign in|join now|login|access denied|security check|not found|captcha|log in|error|oturum aç/i.test(name))return
 return [name,data.description?.slice(0,900)].filter(Boolean).join('\n')
}
async function wiki(params){
 const data=await json('https://www.wikidata.org/w/api.php?'+new URLSearchParams({origin:'*',format:'json',...params}))
 if(data.error)throw Error('wiki')
 return data
}
async function record(url){
 const slug=decodeURIComponent(url.split('/')[4])
 const {query}=await wiki({action:'query',list:'search',srsearch:'haswbstatement:P6634='+slug,srlimit:2})
 if(query.search.length!==1)return
 const id=query.search[0].title
 const get=async(ids,props)=>(await wiki({action:'wbgetentities',ids,props,languages:'tr|en|de'})).entities
 const item=(await get(id,'claims|labels|descriptions'))[id]
 const values=p=>(item.claims[p]||[]).filter(v=>v.rank!=='deprecated').map(v=>v.mainsnak.datavalue?.value)
 if(!values('P6634').includes(slug)||!values('P31').some(v=>v?.id==='Q5'))return
 const label=x=>x?.tr?.value||x?.en?.value||x?.de?.value
 const fields={'P106':'Meslek','P108':'İşverenler','P69':'Eğitim','P166':'Ödüller','P1412':'Diller'}
 const ids=p=>values(p).map(v=>v?.id).filter(Boolean).slice(0,5)
 const all=Object.keys(fields).flatMap(ids)
 const names=all.length?await get(all.join('|'),'labels'):{}
 const lines=[label(item.labels),label(item.descriptions)]
 for(const [p,title] of Object.entries(fields)){
 const list=ids(p).map(i=>label(names[i]?.labels)).filter(Boolean)
 if(list.length)lines.push(title,...list)
 }
 if(lines[0])return {text:lines.filter(Boolean).join('\n'),id}
}
document.querySelector('form').onsubmit=async e=>{
 e.preventDefault();$('out').hidden=true
 const url=profile($('url').value.trim())
 if(!url)return statusText('Kişisel profil bağlantısı gir. Örneğin linkedin.com/in/deniz-kaya')
 $('url').value=url
 const controls=['scan','url','manual','parse','demo']
 controls.forEach(k=>$(k).disabled=true)
 statusText('Açık profil bilgileri aranıyor…')
 try{
 const [a,b]=await Promise.allSettled([preview(url),record(url)])
 const meta=a.value,w=b.value
 if(!meta&&!w)return statusText([a,b].some(x=>x.status==='rejected')?'En az bir kaynağa ulaşılamadı. Doğrulanabilir profil özeti alınamadı.':'Bu bağlantı için açık profil bilgisi bulunamadı.')
 statusText('')
 await turkish([w?.text,meta&&(w?'About\n':'')+meta].filter(Boolean).join('\n'),[w&&'WIKIDATA',meta&&'MICROLINK'].filter(Boolean).join(' + '),meta)
 if(w){const link=add($('out'),'a','Wikidata kaydı ↗');link.href='https://www.wikidata.org/wiki/'+w.id}
 }finally{controls.forEach(k=>$(k).disabled=false)}
}

async function translateExcerpt(value){
 if(!value)return ''
 const params=new URLSearchParams({client:'gtx',sl:'auto',tl:'tr',dt:'t',q:value})
 const data=await json('https://translate.googleapis.com/translate_a/single?'+params)
 const tr=data[0].map(row=>row[0]||'').join('').trim()
 if(!tr)throw Error('translation')
 return tr
}
let generation=0
async function turkish(raw,caption,meta=raw){
 const current=++generation
 $('out').hidden=true
 statusText('Profil dili algılanıyor ve kısa özet Türkçeye çevriliyor…')
 const source=excerpts(meta||raw)
 const groups=brief(raw),base=portrait(groups)
 const [head,bio]=await Promise.allSettled([translateExcerpt(source.title),translateExcerpt(source.bio)])
 if(current!==generation)return
 const partial=head.status==='rejected'||bio.status==='rejected'
 const sentences=[]
 const title=head.value?.replace(/[.]+$/,'')
 if(title)sentences.push('Profil başlığı “'+title+'”.')
 if(bio.value&&(!title||!bio.value.toLowerCase().includes(title.toLowerCase())))sentences.push('Profil açıklamasından “'+bio.value+'”')
 for(const sentence of base.text.split(/(?<=\.)\s+/)){
 if(sentences.length>=3)break
 if(/^(Çalıştığı kurumlar|Eğitim geçmişinde|Öne çıkan)/.test(sentence))sentences.push(sentence)
 }
 if(!sentences.length&&partial)return statusText('Çeviri hizmetine ulaşılamadı. Lütfen tekrar dene.')
 statusText(partial?'Bazı bölümler çevrilemedi. Özet kısmi.':'')
 show(raw,caption,{name:base.name,text:sentences.join(' ')||base.text})
}
