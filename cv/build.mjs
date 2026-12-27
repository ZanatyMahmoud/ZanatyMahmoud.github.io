import fs from 'node:fs';
import {execFileSync as run} from 'node:child_process';
import chrome from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const read=f=>fs.readFileSync(f,'utf8');
const source=JSON.parse(read('../content.json').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'));
const tel=process.env.CV_PHONE||'';
if(tel&&!/^\+\d{8,15}$/.test(tel))throw Error('Invalid phone');
let css=read('print.css');
for(const [family,key,set] of [['Latin','source-sans-3','latin'],['Arabic','tajawal','arabic']])
 for(const weight of [400,700]){
 const file='node_modules/@fontsource/'+key+'/files/'+key+'-'+set+'-'+weight+'-normal.woff2';
 css+='@font-face{font-family:'+family+';font-weight:'+weight+';src:url(data:font/woff2;base64,'+fs.readFileSync(file).toString('base64')+')}'
 }
function html(lang,type){
 const c=source[lang];
 const d={...c,...c.cv};
 const a=lang==='ar',t=d,side=type==='Pro',brief=type==='Brief',full=type==='Full';
 const sec=(i,s)=>'<section><h2>'+t.head[i]+'</h2>'+s+'</section>';
 const row=(text,period)=>'<div class="row"><strong>'+text+'</strong><time>'+period+'</time></div>';
 const pair=([x,y])=>'<p><b>'+x+'</b> <bdi>'+y+'</bdi></p>';
 const jobs=t.jobs;
 const link=(href,text)=>'<a dir="ltr" href="'+encodeURI(href)+'">'+text+'</a>';
 const header='<header><h1>'+t.name+'</h1><h3>'+t.role+'</h3><nav><span>'+c.location+'</span>'+
 (tel?link('tel:'+tel,tel):'')+link('mailto:'+d.email,d.email)+link(d.linkedin,'LinkedIn')+link('https://'+d.site+'/',d.site)+'</nav></header>';
 const summary=sec(0,'<p>'+t.summary+'</p>');
 const work=sec(1,row(c.currentTitle,c.currentDate)+'<small>'+jobs[0]+'</small><ul>'+
 t.tasks.slice(0,brief?3:4).map(s=>'<li>'+s+'</li>').join('')+'</ul>'+
 row(jobs[1],t.officeDate)+'<small>'+jobs[2]+'</small>'+(brief?'':'<p>'+t.office+'</p>'));
 const project=sec(2,t.projects.slice(0,brief?1:2).map(([x,y])=>'<p><b>'+x+'</b> '+(side?'<br>':'· ')+y+'</p>').join(''));
 const edu=sec(3,row(t.degree,'<bdi dir="ltr">2020 – 2024</bdi>')+'<p>'+t.school+'</p><small>'+t.grade+' · '+c.finalGrade+'</small>');
 const skills=sec(4,t.skills.map(([x,y])=>pair([x+(side?'':' ·'),y])).join('')+(full?pair([a?'مهارات إضافية ·':'Additional ·',t.extra]):''));
 const courses=sec(5,d.courses.slice(0,brief?2:5).map(c=>'<p><b>'+c[0]+'</b> <small dir="auto">'+c[1]+' · '+c[2]+'</small></p>').join(''));
 const langs=sec(6,'<p>'+c.languages.join(side?'<br>':' &nbsp; / &nbsp; ')+'</p>');
 const body=side?'<div class="split"><article>'+summary+work+project+'</article><aside>'+skills+courses+langs+'</aside></div>'+edu:
 summary+work+(brief?skills+project:project+skills)+edu+courses+langs;
 return '<!doctype html><html lang="'+lang+'" dir="'+(a?'rtl':'ltr')+'"><meta charset="utf-8"><title>'+t.name+' | '+t.role+'</title><style>'+css+'</style><body class="'+type+'"><main>'+header+body+'</main></body></html>';
}
const dir='../assets/cv/';
fs.mkdirSync(dir,{recursive:true});
const browser=await puppeteer.launch({executablePath:await chrome.executablePath(),args:chrome.args,headless:'shell'});
try{
 const page=await browser.newPage();
 await page.emulateMediaType('print');
 for(const lang of ['en','ar'])for(const type of ['ATS','Pro','Brief','Full']){
 const d=source[lang];
 const path=dir+'Mahmoud-El-Zanaty-'+type+'-'+lang.toUpperCase()+'.pdf';
 await page.setContent(html(lang,type));await page.evaluate(()=>document.fonts.ready);
 let size=type==='Brief'?12:11.5;
 for(;size>=9.5;size-=.25){
 const ok=await page.evaluate(s=>{
 document.body.style.setProperty('--size',s+'pt');
 return [...document.querySelectorAll('main,article,aside,section,header,nav')].every(el=>el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1);
 },size);
 if(ok)break;
 }
 if(size<9.5)throw Error(path+' overflow');
 await page.pdf({path,format:'A4',preferCSSPageSize:true,printBackground:true,tagged:true,waitForFonts:true});
 const text=run('pdftotext',[path,'-']).toString().normalize('NFKC').replace(/[\u200e\u200f\u202a-\u202e]/g,'');
 console.log(path,size,text.length);
 if(!/Pages:\s+1\b/.test(run('pdfinfo',[path]).toString())||!text.includes(d.email)||!text.includes(d.name)||!text.includes(d.cv.role)||(tel&&!text.includes(tel))||text.length<600)throw Error('PDF validation '+path);
 if(type==='ATS')fs.copyFileSync(path,dir+'Mahmoud-El-Zanaty-CV-'+lang.toUpperCase()+'.pdf');
 }
}finally{await browser.close()}
