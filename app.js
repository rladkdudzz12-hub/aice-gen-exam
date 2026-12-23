const $=id=>document.getElementById(id),root=$('app'),modal=$('modal');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(label,op,cls='',off=false)=>'<button class="'+cls+'" data-act="'+op+'" '+(off?'disabled':'')+'>'+label+'</button>';
const logo='<strong class="logo"><i>✦</i> '+esc(config.teacher)+'</strong>';
let mode='learn',step=0,s,side=innerWidth>1050,right=true,tour=0,clip='',toastTimer,animation,busy=false;
const test=()=>mode==='exam',key=()=> 'mock:'+location.pathname+':'+config.version+':'+mode;
function toast(t){$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2800)}
function save(){try{localStorage.setItem(key(),JSON.stringify(s))}catch{toast('브라우저 저장 공간을 확인하세요. 현재 창에서만 유지됩니다.')}}
function read(){try{return JSON.parse(localStorage.getItem(key()))}catch{return null}}
function popup(title,body,actions=''){modal.innerHTML='<header><h2>'+esc(title)+'</h2>'+btn('닫기 ×','close')+'</header>'+body+'<footer>'+actions+'</footer>';if(!modal.open)modal.showModal()}
const guide=[
['문제 바로가기','오른쪽 번호를 선택하세요. 제출한 문항은 초록색, 잠긴 문항은 자물쇠로 표시됩니다.'],
['문항별 대화','왼쪽에서 문항을 바꾸면 대화와 작성 중인 입력이 유지됩니다.'],
['요구 조건','오른쪽의 과제와 필수 조건을 먼저 읽으세요.'],
['자료 확인','자료 이름을 누르면 원문을 볼 수 있습니다.'],
['자료 첨부','입력창의 + 제공자료를 누르고 자료를 선택하세요. 보기만 하면 첨부되지 않습니다.'],
['프롬프트','1,200자 이내로 작성하세요. Enter는 전송, Shift+Enter는 줄바꿈입니다.'],
['요청 횟수','모의고사는 문항마다 최근 60초간 3회까지 요청할 수 있습니다.'],
['복사와 붙여넣기','복사 가능 영역의 글을 선택하고 복사 버튼을 누른 뒤 입력창의 붙여넣기를 사용하세요.'],
['반복 개선','같은 대화에서는 인식한 조건이 누적됩니다. 새 대화를 누르면 조건이 초기화됩니다.'],
['개별 제출','원하는 답변 아래의 제출 버튼을 누르세요. 다른 답변으로 다시 제출할 수 있습니다.'],
['연계 문항','5~8번은 앞 답안을 제출하면 열립니다. 앞 답안을 교체하면 뒤의 연계 답안과 대화는 초기화됩니다.'],
['시험 종료','최종 제출 후에는 수정할 수 없습니다. 모의고사 시간은 창을 닫아도 흐릅니다.']];
function showTour(){popup((tour+1)+' / 12　'+guide[tour][0],'<p>'+guide[tour][1]+'</p>',btn('가이드 닫기','close')+(tour?btn('이전','backtour'):'')+btn(tour===11?'풀이하기':'다음','tour','primary'))}
function intro(){
 document.title=config.teacher+' · '+config.title+' '+config.round;
 const old=read(),label=old?(old.done?'결과 보기':'이어서 풀기'):'시작하기';
 const cards=[
 '<h1>어떻게 연습할까요?</h1><p>8문항을 풀고, 내 요청에서 빠진 조건을 확인해 보세요.</p><div class="modes">'+
 [['learn','✧','학습 모드','시간 제한 없이 한 문제씩','즉시 피드백 · 힌트 · 모범 요청'],['exam','◷','모의고사 모드',config.minutes+'분 동안 실전 연습','요청 횟수 제한 · 종료 후 해설']].map(([k,icon,t,a,b])=>btn('<em>'+icon+'</em><strong>'+t+'</strong>'+a+'<small>'+b+'</small>',k,'mode '+(mode===k?'active':''))).join('')+'</div><p>두 모드의 기록은 이 브라우저에 따로 저장됩니다.</p>',
 '<h1>자료를 읽고 답변을 제출하세요</h1>'+guide.filter((_,k)=>[4,5,7,9].includes(k)).map(([t,v])=>'<h3>'+t+'</h3><p>'+v+'</p>').join(''),
 '<h1>시작하기 전에 확인해 주세요</h1><h3>'+(test()?'모의고사 · '+config.minutes+'분':'학습 모드 · 시간 무제한')+'</h3><p>'+(test()?'시작 즉시 시간이 흐릅니다. 창을 닫아도 계속되며, 시간이 끝나면 제출한 답변만 채점합니다. 문항당 60초에 3회까지 요청할 수 있습니다.':'요청 횟수에 제한이 없습니다. 힌트와 모범 요청을 보고 빠진 조건을 추가해 보세요.')+'</p><h3>1–4번 독립 문항　·　5–8번 연계 문항</h3><p>'+guide[10][1]+'</p><h3>로컬 연습 기록</h3><p>입력 내용은 이 기기의 브라우저에 저장됩니다. 실제 개인정보를 입력하지 마세요. 최종 제출 후에는 수정할 수 없습니다.</p>'
 ];
 root.innerHTML='<div class="prep"><aside>'+logo+'<h1>'+esc(config.title)+'<br>'+esc(config.round)+'</h1><div class="glass">연습 문항<strong>08</strong>독립형 4문항　·　시나리오 4문항</div><div class="bottom">응시 방식<h2>'+(test()?'모의고사　'+config.minutes+'분':'학습 모드　무제한')+'</h2>브라우저 자동 저장</div></aside><article><header><div class="nums">'+[0,1,2].map(n=>btn(n+1,'step:'+n,step===n?'primary':'')).join('')+'</div>'+btn('← 이전','prev', '',!step)+btn(old?label:step===2?(test()?'시험 시작 →':'학습 시작 →'):'다음 안내 →',old?'resume':step===2?'start':'next','primary')+'</header><div class="intro"><b class="tag">AICE GEN　 /　 모의 연습</b>'+cards[step]+'<div class="notice">온라인 AI 연결 없이 준비된 예시와 키워드 규칙으로 응답합니다. 비공식 연습용이며 실제 시험 점수와 다를 수 있습니다.</div>'+(old?btn('기록 삭제 후 다시 준비','reset'):'')+'</div></article></div>'
}
function blank(times=[]){return {log:[],draft:'',times,attached:false,pick:-1}}
function start(){right=true;side=innerWidth>1050;s={i:0,deadline:test()?Date.now()+config.minutes*60000:null,questions:bank.map(()=>blank()),done:false};save();render();tour=0;showTour()}
const q=()=>s.questions[s.i],selected=i=>s.questions[i]?.log[s.questions[i]?.pick],locked=i=>i>4&&!selected(i-1),count=()=>bank.filter((_,i)=>selected(i)).length;
function material(){return s.i>4?selected(s.i-1)?.answer:bank[s.i][3]}
function feedback(i,r){return '<div class="feedback"><b>조건 확인　'+points(r)+' / 4</b>'+bank[i][4].map(([t],k)=>'<div class="'+(r.file&&r.checks[k]?'ok':'miss')+'">'+(r.file&&r.checks[k]?'✓ ':'○ ')+esc(t)+'</div>').join('')+'</div>'}
function model(i){return bank[i][4].map(x=>x[2]).join(' ')}
function hint(i){return '<p>'+esc(bank[i][5])+'</p><h3>모범 요청</h3><p class="copyable">'+esc(model(i))+'</p>'}
function response(r,k){
 return '<div class="user copyable">'+esc(r.prompt)+'</div><div class="bubble"><b>✦　모의 AI</b><div class="copyable rich" id="answer'+k+'">'+rich(r.answer)+'</div>'+(!test()?feedback(s.i,r):'')+'<div>'+btn('복사','copy:'+k)+btn(q().pick===k?'✓ 제출 완료':'제출','submit:'+k,'primary',q().pick===k||!r.file||!points(r))+'</div></div>'
}
function nav(i,wide=false){return btn((wide?'문항 ':'')+(i+1)+(wide&&i>=4?'　B-'+(i-3):'')+(locked(i)?' 🔒':selected(i)?' ✓':''),'go:'+i,(s.i===i?'current ':'')+(selected(i)?'sent':''),locked(i))}
function render(){
 if(innerWidth<=820&&right)side=false;
 if(s.done)return results();
 const i=s.i,[title,task,name,,rules]=bank[i],a=q();
 root.innerHTML='<div class="workspace '+(!side?'noside ':'')+(!right?'noright':'')+'"><nav>'+logo+'<h4>문항별 대화</h4>'+bank.map((_,j)=>nav(j,true)).join('')+btn('목록 닫기','side')+btn('처음 화면','home','home')+'</nav>'+
 '<section class="chat"><header>'+btn('☰','side')+'<strong>대화　'+(i+1)+'</strong>'+btn('＋ 새 대화','new')+btn(right?'문제 접기':'문제 보기','right')+'</header><div class="stream" id="stream">'+(a.log.map(response).join('')||'<div class="empty"><em>✦</em><h2>무엇을 요청할까요?</h2>자료를 첨부하고 원하는 결과를 설명해 주세요.<br>규칙 기반 모의 응답 · 실제 AI 미연결</div>')+'</div>'+
 '<div class="compose">'+btn(a.attached?'✓ '+esc(name)+'　×':'＋ 제공자료','attach',a.attached?'sent':'')+'<textarea id="input" maxlength="1200" placeholder="메시지를 입력하세요" aria-label="메시지 입력">'+esc(a.draft)+'</textarea><footer>'+btn('복사','copy')+btn('붙여넣기','paste')+'<small id="length">'+a.draft.length+' / 1,200자</small>'+btn('보내기 ↑','send','primary')+'</footer></div><footer class="fine">모의 응답 · '+(test()?'평가 연습':'학습 중')+'<span id="quota"></span></footer></section>'+
 '<section class="panel"><header><div>남은 시간<strong id="clock"></strong></div><div>종료 시각<strong>'+(test()?new Date(s.deadline).toLocaleTimeString('ko-KR',{hour12:false}):'—')+'</strong></div>'+btn('시험 안내','info')+btn('가이드','guide')+'</header><div class="numbers">'+bank.map((_,j)=>nav(j)).join('')+'</div>'+
 '<article class="question"><b class="tag">QUESTION　0'+(i+1)+'　 /　08</b><h2>'+esc(title)+'</h2><p>'+esc(task)+'</p><h3>요구 조건</h3><ol>'+rules.map(([t])=>'<li>'+esc(t)+'</li>').join('')+'</ol><h3>제공자료</h3>'+btn('▤　'+esc(name)+'　열기','view','file')+'<h3>복사 가능 영역</h3><div class="copyable excerpt">'+esc(material())+'</div>'+(!test()?btn('힌트와 모범 요청 보기','hint','file'):'')+'</article>'+
 '<footer>'+btn('대화하기','right','primary mobile')+btn('복사','copydata')+btn('붙여넣기','paste')+'<small>제출 '+count()+'/8</small></footer><footer>'+btn('← 이전','go:'+(i-1),'',i===0)+btn('다음 →','go:'+(i+1),'',i===7||locked(i+1))+btn('최종 제출','finish','primary')+'</footer></section></div>';
 $('stream').scrollTop=$('stream').scrollHeight;
 const input=$('input');input.oninput=()=>{a.draft=input.value;$('length').textContent=input.value.length+' / 1,200자';save();tick()};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}};
 tick()
}
function tick(){
 if(!s||s.done)return;
 let left=Math.ceil((s.deadline-Date.now())/1000);
 if(test()&&left<=0)return finish(true);
 if(!$('clock'))return;
 $('clock').textContent=test()?String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'):'무제한';
 const a=q();a.times=a.times.filter(t=>Date.now()-t<60000);
 const blocked=test()&&a.times.length>=3;
 $('quota').textContent=test()?(blocked?Math.ceil((a.times[0]+60000-Date.now())/1000)+'초 후 재요청':'요청 가능 '+(3-a.times.length)+'/3회'):'요청 무제한';
 document.querySelector('[data-act="send"]').disabled=blocked||!a.draft.trim()||busy
}
setInterval(tick,500);
function send(){
 tick();if(s.done||document.querySelector('[data-act="send"]').disabled)return;
 const a=q(),prompt=a.draft.trim(),r=respond(s.i,prompt,a.attached,a.log.at(-1),selected(s.i-1));
 a.log.push({...r,prompt});a.draft='';a.times.push(Date.now());save();busy=true;render();
 const el=$('answer'+(a.log.length-1));let n=0;el.textContent='';
 animation=setInterval(()=>{n+=6;el.textContent=r.answer.slice(0,n);if(n>=r.answer.length||!el.isConnected){clearInterval(animation);busy=false;tick();if(el.isConnected){el.innerHTML=rich(r.answer);$('stream').scrollTop=$('stream').scrollHeight}}},25)
}
function finish(auto){modal.close();s.done=true;s.auto=auto;save();results()}
function results(){
 const total=bank.reduce((n,_,i)=>n+points(selected(i)),0);
 root.innerHTML='<article class="results"><header>'+logo+btn('처음 화면','home')+btn('PDF 저장 / 인쇄','print','primary')+'</header><h1>'+esc(config.title+' · '+config.round)+'</h1><p>'+(test()?'모의고사':'학습 모드')+'　'+(s.auto?'시간 종료':'최종 제출')+'　|　제출 '+count()+' / 8</p><div class="score">'+total+' / 32 조건 충족　·　'+(total*100/32).toFixed(1)+'점</div><p>제출한 응답의 요청 키워드 기준입니다. 실제 답의 정확도나 공식 시험 성적을 의미하지 않습니다. 미제출은 0점입니다.</p>'+bank.map(([t],i)=>{const r=selected(i);return '<section><h2>0'+(i+1)+'　'+esc(t)+'</h2>'+(!r?'미제출':'<b>제출 답변</b><div class="rich">'+rich(r.answer)+'</div>')+feedback(i,r||{checks:[]})+hint(i)+'</section>'}).join('')+'</article>'
}

function copy(t){clip=t;toast('연습창에 복사했습니다. 붙여넣기를 눌러 주세요.')}
let selection='';
document.addEventListener('selectionchange',()=>{const r=getSelection();if(r.anchorNode?.parentElement?.closest('.copyable')&&r.toString())selection=r.toString()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const [op,arg]=b.dataset.act.split(':'),n=Number(arg);
 if(op==='close')return modal.close();
 if(op==='print')return window.print();
 if(op==='home'){s=null;clip=selection='';step=0;intro();return}
 if(!s){
 if(op==='learn'||op==='exam'){mode=op;step=0}
 if(op==='step')step=n;
 if(op==='prev')step--;if(op==='next')step++;
 if(op==='reset')return popup('이 모드의 기록을 지울까요?','<p>기존 대화와 결과는 복구할 수 없습니다.</p>',btn('기록 삭제','erase','primary'));
 if(op==='erase'){try{localStorage.removeItem(key())}catch{};modal.close();step=0}
 if(op==='start')return start();
 if(op==='resume'){right=true;side=innerWidth>1050;s=read();if(s)return render()}
 return intro()
 }
 if(s.done)return;
 tick();if(s.done)return;
 const a=q(),i=s.i;
 function submit(){a.pick=n;if(i>=4)for(let j=i+1;j<8;j++)s.questions[j]=blank(s.questions[j].times);save();modal.close();render();toast((i+1)+'번 답안을 제출했습니다.')}
 switch(op){
 case 'guide':tour=0;showTour();break;
 case 'backtour':tour--;showTour();break;
 case 'tour':tour++;showTour();break;
 case 'info':popup('응시 안내','<p>규칙 기반 모의 응답입니다. 자료를 첨부하고 조건을 구체적으로 입력하세요. 답변 아래 제출을 눌러야 채점됩니다. 브라우저 한 탭에서만 사용하세요.</p>',btn('저장 후 처음 화면','homeModal'));break;
 case 'homeModal':modal.close();s=null;clip=selection='';step=0;intro();break;
 case 'side':side=!side;render();break;
 case 'right':if(innerWidth<=1050)side=false;right=!right;render();break;
 case 'go':if(innerWidth<=1050)side=false;if(!locked(n)){s.i=n;selection='';save();render()}break;
 case 'new':popup('새 대화를 시작할까요?','<p>현재 문항의 대화와 제출 답안'+(i>=4?' 및 뒤의 연계 문항 기록':'')+'이 지워집니다. 요청 제한은 유지됩니다.</p>',btn('새 대화 시작','clear','primary'));break;
 case 'clear':for(let j=i;j<(i>=4?8:i+1);j++)s.questions[j]=blank(s.questions[j].times);modal.close();save();render();break;
 case 'view':case 'attach':
 if(op==='attach'&&a.attached){a.attached=false;save();render();break}
 popup(bank[i][2],'<pre class="copyable">'+esc(material())+'</pre>',btn('이 자료 첨부','file','primary'));break;
 case 'file':a.attached=true;if(innerWidth<=820)right=false;modal.close();save();render();break;
 case 'hint':popup('풀이 힌트',hint(i),btn('입력창에 넣기','fill','primary'));break;
 case 'fill':a.draft=model(i);if(innerWidth<=820)right=false;modal.close();save();render();break;
 case 'send':send();break;
 case 'copydata':copy(selection||material());selection='';break;
 case 'copy':copy(arg!==undefined?a.log[n].answer:selection||a.draft);selection='';break;
 case 'paste':{if(!clip)return toast('먼저 자료나 답변을 복사해 주세요.');const t=$('input');t.setRangeText(clip.slice(0,1200-t.value.length+t.selectionEnd-t.selectionStart),t.selectionStart,t.selectionEnd,'end');t.oninput();t.focus();break}
 case 'submit':if(busy)return toast('응답이 끝나면 제출하세요.');
 if(i>=4&&a.pick>=0&&i<7)return popup('답안을 교체할까요?','<p>뒤의 연계 문항 기록이 초기화됩니다.</p>',btn('교체','replace:'+n,'primary'));
 submit();break;
 case 'replace':submit();break;
 case 'finish':popup('최종 제출할까요?','<p>제출 '+count()+'개 · 미제출 '+(8-count())+'개</p><p>제출하지 않은 문항은 0점입니다. 종료 후에는 답안을 수정할 수 없습니다.</p>',btn('돌아가기','close')+btn('제출 확정','confirm','primary'));break;
 case 'confirm':finish(false)
 }
});
for(const ev of ['copy','paste'])document.addEventListener(ev,e=>{if(s&&!s.done&&test()){e.preventDefault();toast('화면의 복사·붙여넣기 버튼을 이용하세요.')}});
intro()



// 표와 막대는 저장된 텍스트에서 다시 그려 인쇄와 복사에도 같은 수치를 씁니다.
function rich(answer){
 const lines=answer.split('\n');
 let cells=[],html='';
 function flush(){
 if(!cells.length)return;
 html+='<div class="tablewrap"><table>'+cells.map((line,j)=>'<tr>'+line.split(' | ').map(cell=>j?'<td>'+esc(cell)+'</td>':'<th>'+esc(cell)+'</th>').join('')+'</tr>').join('')+'</table></div>';
 cells=[];
 }
 for(const line of lines){
 if(line.includes(' | ')){cells.push(line);continue}
 flush();
 html+='<div>'+esc(line).replace(/█+/g,b=>'<span class="chart" style="width:'+b.length*4+'%">'+b+'</span>')+'</div>';
 }
 flush();return html
}

