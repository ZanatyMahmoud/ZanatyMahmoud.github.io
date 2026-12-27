(() => {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const ar = document.documentElement.lang === 'ar';
  const variants = ar ? [
    ['ATS','التقديم الإلكتروني','عمود واحد لأنظمة التوظيف'],
    ['Pro','النسخة الاحترافية','المهارات والدورات في شريط جانبي'],
    ['Brief','النسخة المختصرة','أبرز الخبرات والمهارات'],
    ['Full','النسخة الموسعة','تفاصيل إضافية عن المحاسبة والالتزام']
  ] : [
    ['ATS','Online applications','Single column for recruitment systems'],
    ['Pro','Professional','Skills and training in a sidebar'],
    ['Brief','Brief','Highlights of experience and skills'],
    ['Full','Extended','More detail on accounting and compliance']
  ];
  const dialog = document.createElement('dialog');
  dialog.className = 'cv-dialog';
  dialog.setAttribute('aria-labelledby','cv-heading');
  dialog.innerHTML = `
    <div class="cv-top"><div class="brand-mark" aria-hidden="true">MZ<span>.</span></div>
    <button type="button" class="cv-dismiss" aria-label="${ar?'إغلاق':'Close'}">×</button></div>
    <h2 id="cv-heading">${ar?'تحميل السيرة الذاتية':'Download CV'}</h2>
    <form>
      <fieldset class="cv-lang"><legend>${ar?'لغة الملف':'Document language'}</legend>
      ${['AR','EN'].map(l=>`<label><input type="radio" name="lang" value="${l}" ${l===(ar?'AR':'EN')?'checked':''}><span lang="${l.toLowerCase()}">${l==='AR'?'العربية':'English'}</span></label>`).join('')}
      </fieldset>
      <fieldset class="cv-types"><legend>${ar?'نوع السيرة':'CV format'}</legend>
      ${variants.map(([id,title,info])=>`<label><input type="radio" name="variant" value="${id}" ${id==='ATS'?'checked':''}><span>${title}${id==='ATS'?' <bdi>ATS</bdi>':''}<small>${info}</small></span></label>`).join('')}
      </fieldset>
      <div class="cv-actions">
        <a class="button primary" download>${ar?'تحميل PDF':'Download PDF'}<span aria-hidden="true">↓</span></a>
        <a class="button secondary" target="_blank" rel="noopener">${ar?'معاينة':'Preview'}<span aria-hidden="true">${ar?'↖︎':'↗︎'}</span></a>
      </div>
    </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  function update(){
    const {lang,variant} = form.elements;
    const file = 'Mahmoud-El-Zanaty-' + variant.value + '-' + lang.value + '.pdf';
    for(const link of dialog.querySelectorAll('a')) link.href = './assets/cv/' + file;
    dialog.querySelector('[download]').download = file;
  }
  update();
  form.addEventListener('change',update);
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if(event.clientX<b.left || event.clientX>b.right || event.clientY<b.top || event.clientY>b.bottom) dialog.close();
  });
  document.querySelectorAll('a.print-button[download]').forEach(trigger=>{
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
})();
