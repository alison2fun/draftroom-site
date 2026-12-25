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


Object.assign(paths,{
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  history:'M3 5v6h6M3.5 11a9 9 0 1 1 2.6 7M12 7v6l4 2'
});

const jobs = [
  {
    name:'帮助文档写作', glyph:'pen', verb:'写作', skill:'draftroom-writing',
    intro:'输入选题或原稿链接，生成中英文图文稿、网页预览和核查记录。',
    how:['写清读者想做什么、卡在哪一步。重写时附上原稿。','对照产品界面核对步骤和截图。不确定的规则先找业务负责人或主管确认。','补齐依据，整理好新稿、预览和核查记录，再交给编辑。'],
    modes:[
      ['写新稿','围绕[选题]写一篇帮助文档。读者想[完成的操作]，现在遇到[具体问题]。请根据[已核实的资料]写清准备条件、操作步骤和成功标志。需要配图时标明截图位置，缺少依据的部分单列。请给出中英文图文稿、网页预览和核查记录，先不发布。'],
      ['重写原稿','请重写[原稿链接或正文]，保留原稿。根据读者遇到的不同情况设置跳转入口。核对每一步的按钮名称、截图和实际结果，删掉重复说明。另交中英文新稿、网页预览和核查记录，标出还需要向业务方核实的内容。']
    ],ref:1
  },
  {
    name:'技术审核', glyph:'review', locked:true,
    intro:'内容人员先向业务负责人或主管确认疑问，再送审。编辑复核技术细节、英文表达和图文一致性。'
  },
  {
    name:'发布与回填', glyph:'send', verb:'发布', skill:'draftroom-publish',
    intro:'把定稿整理成发布草稿，人工预览后上线，再核对页面并回填。',
    how:['新文章注明栏目，更新已有文章时附上原网址和审核通过的定稿。','逐项预览标题、图片、表格、目录和链接，由有发布权限的同事确认上线。','查看读者实际打开的页面。核对无误后，将链接、日期和状态填回总表。'],
    modes:[
      ['准备草稿','请将[审核通过的定稿]整理成[新文章或原文更新]的发布草稿，目标是[栏目或原网址]。给出标题、摘要、正文和配图说明，并列出手机和电脑预览时要检查的内容。只准备草稿，不执行上线。'],
      ['上线后核查','请对照[定稿]核查[已发布页面内容]。检查正文、配图、目录和跳转链接。如有出入，请列出差异。完全一致时生成一行回填记录，包括文章标题、栏目、网址、发布日期和核查结果，不直接修改表格。']
    ],ref:7
  },
  {
    name:'旧文点检', glyph:'check', verb:'点检', skill:'draftroom-inspect',
    intro:'在段落旁给出建议，逐处对比修改前后。',
    how:['从总表选择一篇文章，提供原稿、参考资料和适用的栏目规则。','先读文首的检查小结，再逐条回应建议。可以接受、跳过或写出具体改法。','有疑问时向负责人核实，并在对应建议下补充结论。让助手按回复改稿，保留原文和每次对比。','看过最新对比，明确确认后再关闭对应讨论。送审前单独做一次复核。'],
    modes:[
      ['开始点检','请对照[参考资料]检查[文章正文]，在工作稿前概括进度、优先处理的问题、检查范围和待核实项。分行说明读者任务、语言、事实、结构和配图各自检查到哪里。在对应段落下逐条编号，说明影响与建议。保留原稿。'],
      ['按回复改稿','根据[建议编号和我的回复]修订[工作稿]。只改我采纳或指定的部分，逐处列出原句和新句，标为待复核。没有答复或缺少证据的内容保持原样，更新小结并保留讨论。'],
      ['确认解决','对照[最新修改对比]和[我的确认清单]，仅将看过对比后明确确认的建议标为已解决。接受改法只代表可以动笔。列出仍待处理的编号，不继续改稿。'],
      ['送审前复核','请复查[工作稿、配图和讨论记录]，对照[已核实的规则]找出错漏、失效入口和待确认事项。只报告结果，不修改或送审。'],
      ['绑定栏目规则','请在这次对话中将[栏目名称]与[栏目规则正文]对应起来。概括适用范围，与通用写作要求核对。遇到冲突请列出来让我确认，其他栏目不要套用。']
    ],ref:8
  },
  {
    name:'临时修订', glyph:'history', verb:'修订', skill:'draftroom-revision',
    intro:'纠错或更新已上线的文章。',
    how:['附上原文和反馈，说明读者看到的内容与实际情况有什么差异。','核实变更生效时间和适用范围，查找共用说明或截图的文章。','整理修订稿，审核后再上线，并在总表中记录修改结果。'],
    modes:[['核对修改范围','请根据[反馈和确认依据]检查[文章]。列出需要修改的位置、关联文章和建议更新的截图。先给出修改范围，等我确认后再提供完整修订稿和变更说明。不要直接改线上页面。']],ref:6
  }
];

const docs = [
  ['质量管理总表','领取文章、查看点检和审核进度、回填发布结果',[]],
  ['写作规范与范例','语言、文章结构、配图与验收',[
    '开头先回答读者最着急的问题。不同情况的操作不同，就分别给出入口。',
    '例如，介绍怎样导出报告时，可以分成「只导出一份」和「批量导出」两条路径。',
    '截图紧跟操作，标明需要点击的位置。最后说明读者会看到什么，例如「下载完成后，在下载列表中找到报告」。'
  ]],
  ['质量检查规范','检查读者需求、语言、事实、结构和素材',[
    '读者能在开头判断这篇文章是否适合自己吗？',
    '按照步骤实际走一遍，按钮名称、页面状态和结果是否一致？',
    '截图是否清晰，是否已遮住个人信息？中英文的数字、条件和限制是否一致？'
  ]],
  ['点检、审核与发布 SOP','按评论改稿、复核和送审',[
    '作者先查看点检小结，逐条回应建议。向业务方核实疑问后，补充依据再改稿。',
    '核对每处修改对比，确认后关闭讨论。复核完成后由作者提交审核。',
    '编辑复核依据和图文，对具体段落提出修改意见。内容人员改好后再提交。',
    '收到发布确认后，预览正式稿并上线。打开最终页面核查，再更新总表。'
  ]],
  ['跨文章核查表','查找同一处改动影响的其他文章',[
    '示例变更　「导出」按钮移入「更多」菜单。','《如何下载月报》　更新第 2 步和按钮截图。','《批量保存报告》　检查菜单路径和相关链接。'
  ]],
  ['文档版本跟踪','查找当前使用的规范、提示词和记录模板',[
    '写作规范 v2.1　新增针对不同读者的快捷入口。','检查清单 v1.3　新增手机端预览。','修订模板 v1.1　增加关联文章和复核日期。'
  ]],
  ['临时修订 SOP','提交纠错需求，核对关联页面和修订记录',[
    '记录原文位置、反馈内容和验证依据。','以按钮改名为例，同步检查正文、图片标注和其他文章的引用。','修订稿审核通过后再替换，保留改动前后的说明。'
  ]],
  ['发布与回填 SOP','新建文章、更新原文及上线后核查',[
    '新建时确认分类。更新时核对旧网址，避免重复创建。','在手机和电脑上预览，逐一打开目录、正文链接和配图。','上线后核对实际页面，将标题、栏目、地址、日期和核查结果回填到总表。'
  ]],
  ['点检提示词与记录模板','从文首小结到段落批注和修改对比',[
    '工作稿前写明进度、优先事项、检查范围和待核实项。','按读者任务、语言、事实、结构和配图列出检查结果，无法核实的内容单独说明。','在原句旁记录建议、作者回复和改前改后对比。作者复核确认后再结束讨论。'
  ]],
  ['发布后回填','对照文章分类和上线结果，补全记录',[
    '示例文章　《如何重置通知设置》','所属栏目　账号与偏好','核查结果　目录、截图和操作路径一致。','状态　已上线，已完成回填。'
  ]]
];
const queue = [
  ['A-01','如何导出月报','待点检',3],
  ['A-02','批量保存报告','待修订',4],
  ['A-03','设置通知频率','编辑审核中',1],
  ['A-04','如何重置通知设置','已回填',2]
];
const modal = $('#panel');
const body = $('#inner');
const glyph = job => '<span class="icon">'+icon(job.glyph)+'</span>';
const action = (key,id,label,css='',symbol='') =>
  '<button type="button" class="'+css+'" data-'+key+'="'+id+'">'+(symbol?icon(symbol):'')+label+'</button>';
const row = (key,id,title,info,symbol='doc') =>
  action(key,id,title+'<span>'+info+'</span>'+icon('go'),'row',symbol);
const install = id => '<div class="actions install">'+
  action('package',id,'获取安装包','primary','download')+
  action('install',id,'复制安装指令','outline','copy')+'</div>';
function card(job,id) {
  const content = job.locked ?
    '<span class="tag">'+icon('lock')+'编辑专用</span><div class="lockedNote">'+icon('lock')+'编辑反馈意见并确认能否发布</div><div class="follow">内容人员根据审核意见修改稿件</div>' :
    '<span class="tag">$'+job.skill+'</span>'+install(id)+'<div class="quick">'+
    action('job',id,'使用方法','','book')+action('prompt',id,'复制'+job.verb+'提示词','','copy')+'</div>';
  return '<article class="card c'+id+(job.locked?' locked" aria-disabled="true':'')+'">'+
    '<div class="iconrow">'+glyph(job)+'<span class="label">STEP 0'+(id+1)+'</span></div>'+
    '<h2>'+job.name+'</h2><p>'+job.intro+'</p>'+content+'</article>';
}
function side(id) {
  const job = jobs[id];
  const badge=id===3?stamp():icon('go');
  return '<article '+(id===3?'id="inspect" ':'')+'class="side c'+id+'">'+action('job',id,glyph(job)+'<span><b>'+job.name+(id===3?' <small>V2.1</small>':'')+'</b><span class="desc">'+job.intro+'</span></span>'+badge,'sideLink')+install(id)+'<div class="quick">'+action('job',id,'使用方法','','book')+action('prompt',id,'复制'+job.verb+'提示词','','copy')+'</div></article>';
}
const releaseDay='2026-12-25';
function fresh(now=Date.now()){
  const elapsed=now-Date.parse(releaseDay+'T00:00:00+08:00');
  return elapsed>=0 && elapsed<7*86400000;
}
function stamp(){
  return '<span class="recent" hidden><strong>Updated</strong><time datetime="'+releaseDay+'">'+releaseDay.replaceAll('-','.')+'</time></span>';
}
function resource(id) {
  const [name,desc]=docs[id];
  return action('doc',id,'<span><b>'+name+'</b><span class="desc">'+desc+'</span></span><span class="open-label">'+([3,8].includes(id)?stamp():'')+(id?'查看':'查看总表')+'</span>','resource'+(id?'':' featured'),[0,4,9].includes(id)?'grid':'doc');
}
$('#cards').innerHTML=jobs.slice(0,3).map(card).join('');
$('#others').innerHTML=side(3)+side(4);
$('#resources').innerHTML=[0,3,6].map(resource).join('');
$('#more-list').innerHTML=[1,2,4,5,7,8,9].map(resource).join('');
$('#manual').insertAdjacentHTML('afterend',stamp());
$('#more summary span:first-child').insertAdjacentHTML('beforeend','<em class="recent" hidden>1 项有更新</em>');
function refreshLabels(){
  const show=fresh();
  document.querySelectorAll('.recent').forEach(el=>el.hidden=!show);
}
refreshLabels();
setInterval(refreshLabels,60000);
document.addEventListener('visibilitychange',refreshLabels);
paint();

const ordered = values => '<ol>'+values.map(v=>'<li>'+v+'</li>').join('')+'</ol>';
const historyStack = [];
let current;
function display(title,html) {
  $('#title').textContent=title;
  $('#status').textContent='';
  body.innerHTML=html;
  if (historyStack.length) body.insertAdjacentHTML('afterbegin',action('back',1,'‹ 返回上一级','back'));
  paint();
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('#close').focus({preventScroll:true});
}
function navigate(render,remember=true) {
  if(modal.open && remember && current) historyStack.push(current);
  current=render;
  render();
}
$('#close').onclick=()=>modal.close();
modal.onclose=()=>{historyStack.length=0;current=null;body.replaceChildren()};
if(ui.backdropDismiss) modal.addEventListener('click',event=>{
  if(event.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) modal.close();
});
function textFor(id,mode=0) {
  const job=jobs[id];
  return (job.skill?'请用 $'+job.skill+' 执行以下任务。\n':'')+job.modes[mode][1];
}
function sample(id) {
  const job=jobs[id];
  return ['---','name: '+job.skill,'description: '+job.name+'。用于整理帮助中心文章和核查材料，仅生成示例稿件。','---','','# '+job.name,'',
    '仅使用用户提供的资料。资料欠缺时指出缺口，不能把假设写成事实。禁止访问账号、修改线上内容或发送消息。','',
    ...job.how.map((h,i)=>(i+1)+'. '+h),'',...job.modes.flatMap(([name,text])=>['## '+name,'',text,''])].join('\n');
}
function installText(id) {
  const skill=jobs[id].skill;
  return '请先让我附上 '+skill+' 的示例 SKILL.md。核对名称和内容后，帮我将文件安装到个人技能目录的 '+skill+' 文件夹中。若已存在同名版本，请先列出差异，等我确认再更新。只安装这个示例，不执行文档任务。完成后告诉我如何调用。';
}
function pack(id) {
  display(jobs[id].name+' · 示例安装包','<p>这是可下载的单文件示例 Skill，只包含文字说明。下载后把文件和安装指令一起发给 Codex。</p><h3>$'+jobs[id].skill+'</h3><div class="actions">'+action('download',id,'下载 SKILL.md','primary','download')+action('install',id,'复制安装指令','outline','copy')+'</div><details class="source"><summary>查看文件内容</summary><div class="prompt"></div></details>');
  $('.source .prompt').textContent=sample(id);
}
function download(id) {
  const url=URL.createObjectURL(new Blob([sample(id)],{type:'text/markdown;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download='SKILL.md';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function detail(id,mode=0) {
  const job=jobs[id];
  if(job.locked)return;
  const tabs=job.modes.length>1?'<div class="modes">'+job.modes.map(([label],i)=>action('mode',id+','+i,label,i===mode?'outline':'plain')).join('')+'</div>':'';
  const demo=id===3?row('example',1,'查看点检示例','如何导出月报','check'):'';
  display(job.name+(id===3?' · V2.1':''),install(id)+'<h3>任务提示词</h3>'+tabs+'<div class="prompt"></div><div class="actions">'+
    action('prompt',id+','+mode,'复制'+(id===3?job.modes[mode][0]:job.verb)+'提示词','primary','copy')+
    action('doc',job.ref,'配套资料','outline','book')+'</div><small>将方括号里的示例换成你的任务信息，再发给助手。</small><h3>使用方法</h3>'+ordered(job.how)+demo);
  body.querySelectorAll('[data-mode]').forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===mode)));
  $('.prompt').textContent=textFor(id,mode);
}
function documentView(id) {
  let content=ordered(docs[id][2]);
  if(id===0) content='<p>示例任务 · 选择一篇文章，查看下一步。</p>'+queue.map(([code,name,status],i)=>row('record',i,code+'　'+name,status,'grid')).join('');
  else if(id===8) content+=row('example',1,'如何导出月报','试用评论改稿','check')+row('job',3,'选择任务提示词','五种操作','book');
  else if(id===3) content+=row('job',3,'旧文点检','安装与使用','check')+row('doc',0,'质量管理总表','查看示例','grid');
  else content+=row('doc',0,'质量管理总表','查看示例','grid');
  display(docs[id][0],content+'<small>Draftroom 演示资料，所有记录均为虚构示例。</small>');
}
function example(step=0){
  const progress=['1 条待处理','1 条待复核','1 条已解决','1 条保留原文'][step];
  const before='点击右上角的「导出」。', after='打开右上角的「更多」，选择「导出月报」。';
  const changed=step===1||step===2;
  const preview=changed?'<p><b>改前</b>　'+before+'<br><b>改后</b>　'+after+'</p>':'';
  const pick=(n,label,style='primary')=>action('stage',n,label,style);
  const buttons=step===0?pick(1,'接受并改稿')+pick(3,'忽略','outline'):step===1?pick(2,'确认解决')+pick(0,'重新选择','outline'):pick(0,'再试一次','outline');
  display('如何导出月报 · 点检示例','<h3>点检小结</h3><span class="tag">'+progress+'</span><p>优先检查第 2 步。已检查读者任务、语言、事实和结构。配图只核对了桌面版，手机端截图待补。</p><h3>工作稿 · 第 2 步</h3><div class="prompt">'+(changed?after:before)+'</div><p><b>助手建议</b>　新版页面把导出入口移到了「更多」里，建议写全菜单路径。</p>'+preview+'<div class="actions">'+buttons+'</div><small>仅演示本条建议的处理过程，不保存操作。</small>');
}
function record(id) {
  const [code,name,status,job]=queue[id];
  const next=['对照当前界面，核对导出步骤和文件格式。','更新菜单名称，检查其他文章是否也用到了这张截图。','编辑正在核对术语和配图。收到意见后，由作者完善稿件。','已核对线上页面并登记结果。'][id];
  display(code+' · '+name,'<span class="tag">'+status+'</span><p>'+next+'</p><h3>相关操作</h3>'+
    (job===1?row('doc',2,'质量检查规范','查看'):id===3?row('doc',9,'发布后回填','查看示例'):row('job',job,jobs[job].name,'查看方法',jobs[job].glyph)));
}
function manual(){
  display('内容团队工作手册','<p>写新稿从「帮助文档写作」开始。已有文章需要检查或纠错时，可以直接选「旧文点检」或「临时修订」。</p>'+
    row('doc',0,'质量管理总表','查看任务','grid')+row('job',0,jobs[0].name,'新稿与重写','pen')+
    row('doc',3,'送审与交接','了解分工','review')+row('job',2,jobs[2].name,'草稿与回填','send')+
    row('job',3,jobs[3].name,'按评论改稿与复核','check')+row('job',4,jobs[4].name,'修订范围','history')+
    '<small>这里使用示例文档和虚构记录，不连接真实业务系统。</small>');
}
function guide(){
  display('第一次使用工作台','<h3>初次使用或更新 Skill</h3><p>点击「获取安装包」，下载示例 SKILL.md。将文件和复制的安装指令一起交给 Codex。不同技能请分别安装。</p><h3>日常写稿</h3><p>点击「使用方法」选择新稿或重写。复制任务提示词，补上选题或原文。旧文点检提供独立的示例 Skill。选择任务提示词，或打开月报示例体验改稿和确认过程。</p><h3>谁来核实业务问题？</h3><p>内容人员找业务负责人或主管核实，补齐稿件和依据后再送审。编辑复核技术内容、译文和配图，并反馈是否可以发布。</p><h3>如何试用？</h3><p>在资料导航里打开总表，选择示例文章查看下一步。本站不会修改或发布真实文章。</p>'+row('manual',1,'打开团队工作手册','查看流程','book'));
}


function search(value=''){
  display('搜索任务或资料','<input id="query" aria-label="搜索关键词" placeholder="试试「写作」「审核」或「回填」"><div id="result"></div>');
  const input=$('#query');
  if(ui.searchField){input.type='search';input.autocomplete='off'}
  input.value=value;
  input.oninput=()=>{
    const find=input.value.trim().toLowerCase();
    const match=text=>text.toLowerCase().includes(find);
    const rows=[];
    if(match('使用指南 安装 下载 Skill'))rows.push(row('guide',1,'安装与使用指南','帮助','help'));
    if(match('团队工作手册 任务'))rows.push(row('manual',1,'团队工作手册','流程','book'));
    jobs.forEach((job,i)=>{
      if(!job.locked && match([job.name,job.intro,job.skill,job.how,job.modes,job.skill?'安装包 安装指令':''].join(' ')))rows.push(row('job',i,job.name,'使用方法',job.glyph));
    });
    docs.forEach(([name,desc,items],i)=>{
      if(match([name,desc,items,i===3?'技术审核 编辑':''].join(' ')))rows.push(row('doc',i,name,'示例资料',i===0?'grid':'doc'));
    });
    $('#result').innerHTML=rows.join('')||'<p>没找到相关内容，试试「写作」或「发布」。</p>';
    current=()=>search(input.value);
    paint();
  };
  input.oninput();input.focus();
}
let timer;
async function copyText(text,feedback){
  try {await navigator.clipboard.writeText(text)}
  catch {
    navigate(()=>{display('请复制下方文字','<textarea rows="8" aria-label="复制内容" readonly></textarea>');
      const area=$('textarea');area.value=text;area.select()});
    return;
  }
  const label=modal.open?$('#status'):$('#toast');
  clearTimeout(timer);
  label.textContent=feedback;label.classList.add('show');
  timer=setTimeout(()=>{label.textContent='';label.classList.remove('show')},2000);
}
document.addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(b.id==='search')navigate(()=>search());
  if(b.id==='manual'||d.manual)navigate(manual);
  if(b.id==='help'||d.guide)navigate(guide);
  if(d.back && historyStack.length)navigate(historyStack.pop(),false);
  if(d.job)navigate(()=>detail(Number(d.job)));
  if(d.doc)navigate(()=>documentView(Number(d.doc)));
  if(d.record)navigate(()=>record(Number(d.record)));
  if(d.example)navigate(()=>example());
  if(d.stage)navigate(()=>example(Number(d.stage)),false);
  if(d.mode)navigate(()=>detail(...d.mode.split(',').map(Number)),false);
  if(d.package)navigate(()=>pack(Number(d.package)));
  if(d.download)download(Number(d.download));
  if(d.install)copyText(installText(Number(d.install)),'安装指令已复制');
  if(d.prompt)copyText(textFor(...d.prompt.split(',').map(Number)),'任务提示词已复制');
});
if(ui.quickSearch)$('#search').setAttribute('aria-keyshortcuts','/ Control+k Meta+k');
document.addEventListener('keydown',event=>{
  if(modal.open||event.isComposing||event.altKey||event.repeat||event.defaultPrevented)return;
  const modifier=event.ctrlKey||event.metaKey;
  if((event.key==='/'&&!modifier)||(ui.quickSearch&&modifier&&!event.shiftKey&&event.key.toLowerCase()==='k')){
    event.preventDefault();navigate(()=>search());
  }
});
function highlightLink(){
  const bottom=innerHeight+scrollY>=document.documentElement.scrollHeight-2;
  const inLibrary=ui.scrollNavigation&&document.documentElement.scrollHeight>innerHeight+2?
    bottom||$('#library').getBoundingClientRect().top<innerHeight*.45:location.hash==='#library';
  document.querySelectorAll('nav a').forEach(a=>{
    const active=(a.hash==='#library')===inLibrary;
    a.classList.toggle('current',active);
    if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  });
}
if(ui.scrollNavigation){
  window.addEventListener('scroll',highlightLink,{passive:true});
  window.addEventListener('resize',highlightLink);
}
window.addEventListener('hashchange',highlightLink);
$('#more').addEventListener('toggle',highlightLink);
highlightLink();
