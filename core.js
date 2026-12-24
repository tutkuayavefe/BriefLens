function profile(s){
 try{
 const u=new URL(/^https?:/i.test(s)?s:'https://'+s)
 const slug=decodeURIComponent(u.pathname.split('/')[2]||'')
 if(/^(?:[a-z]{2,3}\.)?linkedin\.com$/.test(u.hostname)&&!u.username&&!u.password&&!u.port&&/^\/in\/[^/]+\/?$/.test(u.pathname)&&/^[\p{L}\p{M}\d_-]+$/u.test(slug))return 'https://www.linkedin.com/in/'+encodeURIComponent(slug)+'/'
 }catch{}
}
const labels=['Profil','Meslek','İşverenler','Deneyim|Experience|Berufserfahrung','Eğitim|Education|Ausbildung','Faaliyetler|Etkinlik|Aktivite|Activity|Activities|Aktivitäten|Son etkinlikler','Hakkında|About|Info','Yetenekler|Skills|Kenntnisse','Lisanslar ve sertifikalar|Licenses & certifications|Lizenzen und Zertifikate','Projeler|Projects|Projekte','Diller|Languages|Sprachen','Gönüllü çalışmalar|Volunteering|Ehrenamt','Tavsiyeler|Recommendations|Empfehlungen','Yayınlar|Publications|Publikationen','Kurslar|Courses|Kurse','Ödüller|Honors & awards|Auszeichnungen','İlgi alanları|Interests|Interessen','Öne çıkanlar|Featured|Im Fokus','Organizasyonlar|Organizations|Organisationen','Patentler|Patents|Patente']
function brief(raw){
 let groups={},key='Profil'
 for(let line of raw.split(/\n/)){
 let x=line.trim().replace(/\s+/g,' ')
 if(!x||/^(connect|follow|message|more|takip et|mesaj gönder|vernetzen|folgen|nachricht|posts|comments|videos|images|gönderiler|yorumlar|beiträge|like|comment|repost|send|beğen|yorum yap|paylaş|gönder|show all.*|tümünü göster|alle anzeigen|[\d.,+]+ (followers|connections|takipçi|bağlantı|follower)|[•·].*)$/i.test(x))continue
 if(/^(people also viewed|diğer görüntülenen profiller|weitere profile für sie)$/i.test(x))break
 let h=labels.find(l=>l.split('|').some(v=>v.localeCompare(x,'tr',{sensitivity:'base'})===0||v.toLowerCase()===x.toLowerCase()))
 if(h){key=h.split('|')[0];continue}
 ;(groups[key]??=new Set()).add(x)
 }
 return labels.map(l=>l.split('|')[0]).filter(k=>groups[k]).map(k=>{
 let lines=[...groups[k]],pick=k==='Faaliyetler'?lines.filter(s=>s.length>42):lines
 let body=(pick.length?pick:lines).slice(0,k==='Profil'?2:3).join(' · ')
 return {k,lines,short:body.length>176?body.slice(0,173).replace(/\s+\S*$/,'')+'…':body}
 })
}

function portrait(groups){
 const rows=k=>groups.find(g=>g.k===k)?.lines||[]
 const [header='',subtitle='']=rows('Profil')
 const parts=header.split(/\s+[-–—|·]\s+/)
 const name=parts.shift()||'Profil özeti'
 const exp=rows('Deneyim')
 const headline=parts[0]||exp[0]||subtitle
 const roleText=headline.split(/\s+(?:at|bei|@)\s+|[|·]/i)[0].trim()
 const roles=[
 [/chairman and ceo/i,'yönetim kurulu başkanı ve CEO'],
 [/chief executive officer|\bCEO\b/i,'CEO'],
 [/co-founder|cofounder/i,'kurucu ortak'],[/\bfounder\b/i,'kurucu'],
 [/product designer|produktdesigner/i,'ürün tasarımcısı'],
 [/product manager|produktmanager/i,'ürün yöneticisi'],
 [/project manager|projektleiter/i,'proje yöneticisi'],
 [/qa automation|test automation|testautomatisierung/i,'test otomasyon mühendisi'],
 [/qa engineer|quality assurance engineer|test engineer/i,'test mühendisi'],
 [/software engineer|software developer|softwareentwickler/i,'yazılım mühendisi'],
 [/data scientist/i,'veri bilimci'],[/data analyst/i,'veri analisti'],
 [/engineering manager/i,'mühendislik yöneticisi'],[/recruiter/i,'işe alım uzmanı'],
 [/marketing manager/i,'pazarlama yöneticisi'],[/sales manager/i,'satış yöneticisi'],
 [/\bengineer\b/i,'mühendis'],[/\bdesigner\b/i,'tasarımcı'],
 [/\bstudent\b/i,'öğrenci'],[/\bconsultant\b/i,'danışman']
 ]
 const tr=s=>roles.find(([re])=>re.test(s))?.[1]
 const job=rows('Meslek')[0]||roleText
 const role=(tr(job)||(job.length<70&&!/[.!?…]/.test(job)?job:''))
 const org=headline.split(/\s+(?:at|bei|@)\s+/i)[1]?.split(/[|·]/)[0].trim()
 const companies=rows('İşverenler').length?rows('İşverenler'):[org||exp[1]]
 const list=a=>a.filter(x=>x&&x.length<65&&!/^(?:19|20)\d\d/.test(x)).slice(0,2).join(' ve ')
 const work=list(companies),school=list(rows('Eğitim').slice(0,1))
 const sentences=[]
 if(role)sentences.push(name+', '+(tr(job)&&/senior/i.test(job)?'kıdemli ':'')+role+' olarak tanınıyor.')
 if(work)sentences.push('Çalıştığı kurumlar arasında '+work+' yer alıyor.')
 if(school)sentences.push('Eğitim geçmişinde '+school+' bulunuyor.')
 if(!sentences.length&&rows('Yetenekler').length)sentences.push('Öne çıkan becerileri arasında '+list(rows('Yetenekler'))+' yer alıyor.')
 return {name,text:sentences.join(' ')||'Kısa bir tanıtım için yeterli meslek veya eğitim bilgisi bulunamadı.'}
}

// Select a headline and a short biographical passage before translation.
function excerpts(raw){
 const [first='',...lines]=raw.split(/\n/).map(x=>x.trim()).filter(Boolean)
 const [name,...parts]=first.split(/\s+[-–—|·]\s+/)
 const sections=brief(raw)
 const get=k=>sections.find(g=>g.k===k)?.lines||[]
 const title=parts.join(' — ')||get('Deneyim')[0]||get('Profil')[1]||''
 const clean=s=>s.replace(/https?:\/\/\S+|\S+@\S+\.\S+/g,'').trim()
 const bio=[...get('Hakkında'),...lines.flatMap(x=>x.split(/\s+·\s+/))].map(clean)
 .filter(x=>x.length>35&&!x.includes(' · ')&&!x.startsWith(name+' - ')&&x!==title&&!/^(experience|education|location|connections|deneyim|eğitim|standort)\s*:/i.test(x))
 .sort((a,b)=>Number(/[.!?。]$/.test(b))-Number(/[.!?。]$/.test(a)))[0]||''
 const shorten=(s,n)=>s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'')+'…'
 const sentence=bio.match(/^.*?[.!?。](?=\s|$)/u)?.[0]||bio
 return {name,title:shorten(clean(title),120),bio:shorten(sentence,230)}
}
