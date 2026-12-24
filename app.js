const $=id=>document.getElementById(id)
const statusText=s=>$('status').textContent=s
function add(parent,tag,text){
 const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
}
function show(raw,caption){
 const out=$('out'),groups=brief(raw)
 out.replaceChildren();out.hidden=true
 if(!groups.length)return statusText('Okunabilir profil metni bulunamadı.')
 out.hidden=false
 add(out,'b',caption+'  /  '+groups.length+' BÖLÜM')
 const title=groups[0].k==='Profil'?groups[0].lines[0]:'Profil özeti'
 add(out,'h2',title)
 let summary=[title]
 for(const {k,short,lines} of groups){
 const s=k==='Profil'?lines.slice(1,2).join('').slice(0,200):k+' — '+short
 if(s){summary.push(s);add(out,'p',s)}
 }
 const actions=add(out,'aside','')
 const copy=add(actions,'button','Özeti kopyala')
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(summary.join('\n'));copy.textContent='Kopyalandı ✓'}catch{copy.textContent='Kopyalama izni yok'}}
 add(actions,'button','Yazdır / PDF').onclick=()=>window.print()
 add(actions,'button','Temizle').onclick=()=>location.reload()
 add(out,'p','Kaynak metin')
 for(const g of groups){let d=add(out,'details','');add(d,'summary',g.k);add(d,'pre',g.lines.join('\n'))}
 out.scrollIntoView({behavior:'smooth'})
}
$('manual').onclick=()=>{$('edit').hidden=false;$('raw').focus()}
$('demo').onclick=()=>{statusText('');show(`Deniz Kaya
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
$('parse').onclick=()=>{statusText('');show($('raw').value,'METİNDEN')}
document.querySelector('nav a').onclick=()=>{$('setup').open=true}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();$('out').hidden=true
 const url=profile($('url').value.trim())
 if(!url)return statusText('Kişisel profil bağlantısı gir. Örneğin linkedin.com/in/deniz-kaya')
 $('url').value=url
 if(!document.body.dataset.lens){$('setup').open=true;return statusText('Eklenti bulunamadı. Kurulum adımlarını aşağıda görebilirsin.')}
 $('scan').disabled=true;statusText('Profil ve etkinlikler okunuyor…')
 document.dispatchEvent(new Event('lens-start'))
}
document.addEventListener('lens-result',e=>{
 $('scan').disabled=false
 const {raw,error,activity}=JSON.parse(e.detail)
 if(error)return statusText(error)
 statusText(activity?'':'Etkinlik sayfası okunamadı. Yalnızca profil kullanıldı.')
 show(raw,activity?'PROFİL + ETKİNLİK':'YALNIZCA PROFİL')
})
