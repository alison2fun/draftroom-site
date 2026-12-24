const paths={
search:'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14M12 17h.01',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
pen:'M12 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-7M9 15l.8-4L19 1.8q.7-.6 1.5.2l1.5 1.5q.7.7 0 1.5l-9 9.2zM17 4l3 3',
review:'M18 9V5q0-2-2-2H5Q3 3 3 5v14q0 2 2 2h5 M7 8h7M7 12h3M20 15.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M19 19l3 3',
send:'M2 10L22 2l-8 20-3.5-8.5zM10.5 13.5L22 2',
copy:'M9 8h10q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2V10q0-2 1-2M15 5V4q0-1-2-1H5Q3 3 3 5v8q0 2 2 2',
check:'M8 5H5Q3 5 3 7V20Q3 22 5 22H19Q21 22 21 20V7Q21 5 19 5H16M8 3h8v4H8zM8 14l3 3 5-6',
go:'M10 6l6 6-6 6',close:'M6 6l12 12M6 18L18 6',
doc:'M5 2h10l5 5v15H5zM14 2v6h6M9 12h7M9 16h6',grid:'M3 4h18v16H3zM3 10h18M10 10v10M3 15h18',tick:'M4 13l5 5L20 6'};
const $=s=>document.querySelector(s), icon=k=>'<i data-i="'+k+'" aria-hidden="true"></i>';
function paint(){document.querySelectorAll('i[data-i]:empty').forEach(i=>i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[i.dataset.i]+'"/></svg>')}

// Switches for supported, independently implemented interface features.
const ui = Object.freeze({
  quickSearch: true,
  scrollNavigation: true,
  backdropDismiss: true,
  searchField: true
});

const steps = [
  {
    name: '写初稿', icon: 'pen', about: '从读者最想知道的问题入手，整理素材，写出一版完整的草稿。',
    prompt: '请根据我提供的素材写一篇短文。先用一句话回答读者最关心的问题，再按实际操作顺序展开。把必要条件放在相关步骤前，用一个例子解释最难理解的地方。素材不足时先向我提问，避免编造细节。\n\n目标读者：[填写读者]\n素材：[粘贴笔记或资料]'
  },
  {
    name: '审读与修改', icon: 'review', about: '找出证据不足的说法和让人读不懂的句子，并给出具体改法。',
    prompt: '请以第一次接触这个主题的读者视角审读下文。先指出影响理解或操作的问题，引用原句并给出更清楚的改写。对照我给的资料核实数字和适用条件。无法验证的内容请单列，并说明还需要什么证据。\n\n原稿：[粘贴原稿]\n参考资料：[填入依据]'
  },
  {
    name: '准备发布', icon: 'send', about: '用定稿生成标题、摘要和配图说明，整理发布前要检查的细节。',
    prompt: '请根据定稿给出三个标题和一段 80 字以内的摘要。保留原文的适用范围，避免夸大效果。如果提供了配图，请为每张图写一句替代文本。最后列出需要人工检查的链接、显示效果和发布设置。只准备材料，不执行发布。\n\n定稿：[粘贴文章]'
  }
];
const guides = [
  {
    name:'发布前自查', icon:'check', about:'逐项确认内容、配图和阅读体验。',
    items:['标题说清了读者能解决什么问题。','数字、引用和适用条件都有可靠依据。','按文中的步骤走一遍，能得到预期结果。','配图清晰，已核对使用权限并遮住私人信息。','链接可用，目标读者有权限打开。','在手机和电脑上都预览过文章。']
  },
  {
    name:'如何写好开头', icon:'book', about:'帮读者快速判断这篇文章是否适合自己。',
    items:['先写读者想完成的事，把背景留到需要的时候再讲。','如果读者的起点不同，给每种情况一个直接入口。','例如，写一篇照片整理指南时，可以让读者选择「第一次整理」或「只想删除重复照片」。']
  },
  {
    name:'配图怎么选', icon:'doc', about:'判断何时需要截图、示意图或实物照片。',
    items:['按钮难找时，截下按钮和周围的界面，标出要点的位置。','说明先后顺序或分支时，用箭头和简短标签画出路径。','需要辨认实物差异时，用相同角度的真实照片对照，再用文字说明看哪里。']
  }
];

let topic = '';
let timer;
const checked = new Set();
const dialog = $('#panel');
const inner = $('#inner');
const list = [...steps,...guides];

function show(title, html) {
  $('#title').textContent = title;
  $('#status').textContent = '';
  inner.innerHTML = html;
  paint();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$('#close').onclick = () => dialog.close();
if (ui.backdropDismiss) {
  dialog.addEventListener('click', event => {
    // An accidental click outside an editor must not discard unfinished work.
    if (event.target !== dialog || inner.querySelector('textarea, form')) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
dialog.onclose = () => { inner.replaceChildren(); };

function updateCount() {
  const count = checked.size + ' / ' + guides[0].items.length;
  $('#count').textContent = count;
  if ($('#progress')) $('#progress').textContent = '已完成 ' + count;
}
function promptFor(index) {
  return '文章主题：' + (topic || '[填写主题]') + '\n\n' + steps[index].prompt;
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    if (dialog.open) {
      $('#status').textContent = '已复制，可以粘贴到写作助手中。';
    } else {
      const toast = $('#toast');
      toast.textContent = '提示词已复制';
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('show'), 2000);
    }
  } catch {
    show('手动复制提示词','<p>浏览器未允许自动复制，请复制下方选中的文字。</p><textarea rows="9" aria-label="提示词"></textarea>');
    $('textarea').value = value;
    $('textarea').select();
  }
}
function openTool(index) {
  const entry = list[index];
  if (index < steps.length) {
    show(entry.name,'<p>可在这里修改本次提示词，关闭后恢复模板。</p><textarea rows="9" aria-label="编辑提示词"></textarea><button class="primary" id="copy">'+icon('copy')+'复制提示词</button>');
    $('textarea').value = promptFor(index);
    $('#copy').onclick = () => copy($('textarea').value);
  } else if (entry === guides[0]) {
    show(entry.name,entry.items.map((item,i) => '<label class="item"><input type="checkbox" '+(checked.has(i)?'checked':'')+'>'+item+'</label>').join('')+'<small id="progress" aria-live="polite"></small>');
    inner.querySelectorAll('input').forEach((box,i) => {
      box.onchange = () => {
        if (box.checked) checked.add(i);
        else checked.delete(i);
        updateCount();
      };
    });
    updateCount();
  } else {
    show(entry.name,'<ol>'+entry.items.map(item=>'<li>'+item+'</li>').join('')+'</ol>');
  }
}
$('#cards').innerHTML = steps.map((step,i) =>
  '<article class="card c'+i+'"><div class="iconrow"><span class="icon">'+icon(step.icon)+'</span><span class="label">STEP 0'+(i+1)+'</span></div>'+
  '<h2>'+step.name+'</h2><p>'+step.about+'</p><div class="actions"><button class="primary" data-copy="'+i+'">'+icon('copy')+'复制提示词</button><button class="outline" data-open="'+i+'">预览与编辑</button></div></article>'
).join('');
$('#resources').innerHTML = guides.map((guide,i) =>
  '<button class="resource '+(i===0?'featured':'')+'" data-open="'+(i+steps.length)+'">'+icon(guide.icon)+'<div><b>'+guide.name+'</b><p>'+guide.about+'</p></div>'+
  (i===0?'<span class="open-label" id="count"></span>':icon('go'))+'</button>'
).join('');
updateCount();
paint();
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-open')) openTool(Number(button.dataset.open));
  if (button.hasAttribute('data-copy')) copy(promptFor(Number(button.dataset.copy)));
});
$('#topic').onclick = () => {
  show('文章主题','<form><input id="query" aria-label="文章主题" maxlength="100" placeholder="例如，如何整理旅行照片"><p>主题会自动填入三份提示词。更换主题会重置自查进度。</p><br><button class="primary">应用主题</button></form>');
  const input = $('#query');
  input.value = topic;
  input.focus();
  $('form').onsubmit = e => {
    e.preventDefault();
    if (input.value.trim() !== topic) checked.clear();
    topic = input.value.trim();
    $('#topic span').textContent = topic || '填写文章主题';
    updateCount();
    dialog.close();
  };
};
$('#search').onclick = () => {
  show('搜索工具','<input id="query" aria-label="搜索工具" placeholder="输入写作、发布或配图等关键词"><div id="result"></div>');
  const input = $('#query');
  if (ui.searchField) {
    input.type = 'search';
    input.autocomplete = 'off';
  }
  input.oninput = () => {
    const query = input.value.trim().toLowerCase();
    $('#result').innerHTML = list.map((item,i) =>
      [item.name,item.about,item.prompt,...(item.items || [])].join(' ').toLowerCase().includes(query)
      ? '<button class="row" data-open="'+i+'">'+icon(item.icon)+item.name+icon('go')+'</button>' : ''
    ).join('') || '<p>没找到相关工具，试试更短的关键词。</p>';
    paint();
  };
  input.oninput();
  input.focus();
};
if (ui.quickSearch) {
  $('#search').title = '搜索工具（/、Ctrl+K 或 ⌘K）';
  $('#search').setAttribute('aria-keyshortcuts', '/ Control+k Meta+k');
}
document.addEventListener('keydown',e => {
  if (dialog.open || e.isComposing || e.altKey || e.defaultPrevented || e.repeat) return;
  const shortcut = ui.quickSearch && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'k';
  if (shortcut || (e.key==='/' && !e.ctrlKey && !e.metaKey)) {
    e.preventDefault();
    $('#search').click();
  }
});
$('#help').onclick = () => show('使用指南','<ol><li>填写文章主题，或直接选一个创作步骤。</li><li>打开「预览与编辑」，把方括号里的内容换成你的素材，再复制给写作助手。</li><li>发布前打开自查清单，逐项检查。主题和勾选进度会在刷新页面时清空。</li></ol><p>页面不会主动上传内容。粘贴给其他工具前，请先检查是否包含敏感信息。</p>');
function highlightLink() {
  let current = location.hash || '#home';
  const height = document.documentElement.scrollHeight;
  if (ui.scrollNavigation && height > window.innerHeight + 2) {
    const end = window.scrollY + window.innerHeight >= height - 2;
    const visible = $('#library').getBoundingClientRect().top <= window.innerHeight * 0.45;
    current = end || visible ? '#library' : '#home';
  }
  document.querySelectorAll('nav a').forEach(a => {
    a.classList.toggle('current',a.hash === current);
    if (a.hash === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
if (ui.scrollNavigation) {
  window.addEventListener('scroll',highlightLink,{passive:true});
  window.addEventListener('resize',highlightLink);
}
window.addEventListener('hashchange',highlightLink);
highlightLink();
