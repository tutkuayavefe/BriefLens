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
