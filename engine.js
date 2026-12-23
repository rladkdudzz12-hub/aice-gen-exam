const won=n=>n.toLocaleString('ko-KR')+'원';
function respond(i,input,file,last,prior){
 const text=input.replace(/\s+/g,' ');
 const checks=bank[i][4].map(([,re],k)=>Boolean(last?.checks[k]||new RegExp(re,'i').test(text)));
 if(/표 (없이|제외)|표를 빼/.test(text))bank[i][4].forEach(([label],k)=>{if(label.includes('표로')||label.includes('비교표')||label.includes('표 출력'))checks[k]=false});
 const [a,b,c,d]=checks, out=[],add=x=>out.push(x);
 let values=prior?.values;
 if(!file)return {checks,file,answer:'자료를 확인할 수 없습니다. + 제공자료에서 해당 자료를 선택한 뒤 다시 요청해 주세요.'};
 if(!checks.some(Boolean))return {checks,file,answer:'자료를 확인했습니다. 원하는 작업과 결과 형식을 더 구체적으로 알려 주세요.'};
 switch(i){
 case 0:
 if(b)add('제목  AI 첫걸음 교육 일정 변경 안내\n\n본문');
 if(a)add('AI 첫걸음 신청자 여러분, 안녕하세요.');
 add(c?'6월 10일 14시 교육이 6월 12일 14시로 변경되었습니다. 장소는 배움관 302호입니다.':'교육 일정이 변경되었습니다.');
 if(d)add('6월 8일까지 참석 가능 여부를 회신해 주시면 감사하겠습니다.');break;
 case 1:{
 const lines=[['출근길','하루컵과 출근길을 가볍게','#출근 #하루컵 #아침'],['점심','점심 뒤 한 모금의 여유','#점심 #여유 #텀블러'],['퇴근길','오늘도 수고한 나에게 한 모금','#퇴근 #휴식 #하루컵']];
 add((a?'직장인의 하루를 위한 ':'')+'하루컵 450mL · 초록과 흰색');
 if(c)add('장면 | 광고 문구'+(d?' | 해시태그':''));
 for(const row of b?lines:[['일상','매일 함께하는 하루컵','#일상 #하루컵 #텀블러']])add(row.slice(0,d?3:2).join(c?' | ':'  '));break}
 case 2:
 if(a)add('교육장 | 좌석'+(b?' | 비용 | 장비':''));
 add([['솔관','30석','18만 원','빔 포함'],['달관','22석','15만 원','빔 포함']].map((r,k)=>(d?(k?'[B] ':'[A] '):'')+r.slice(0,b?4:2).join(a?' | ':' ')).join('\n'));
 if(c)add('솔관을 추천합니다. 24명이 앉을 수 있고 장비 포함 20만 원 이내입니다. 달관은 2석이 부족합니다.');break;
 case 3:
 if(a)add('참석률은 24 ÷ 30 × 100 = 80%입니다.');
 if(b)add('만족도는 조사하지 않아 100%라는 표현을 뒷받침할 수 없습니다.');
 if(c)add('이름과 전화번호를 삭제했습니다.');
 if(d)add('수정본  신청자 30명 중 24명이 함께했습니다. 참여해 주셔서 감사합니다.');break;
 case 4:{
 let rows=bank[4][3].split('\n').slice(1).map(x=>x.split(','));
 rows=rows.filter(([id,,,q],k)=> (!a||rows.findIndex(r=>r[0]===id)===k)&&(!b||q));
 if(d)add('주문 | 월 | 제품 | 수량 | 단가'+(c?' | 매출':''));
 rows.forEach(r=>add([...r,...(c?[r[3]?won(r[3]*r[4]):'미정']:[])].join(d?' | ':'  ')));
 add('총 '+rows.length+'건'+(!b?' · 빈 수량은 합산에서 보류':''));
 values=['4월','5월'].map(m=>rows.reduce((s,r)=>s+(r[1]===m?r[3]*r[4]:0),0));break}
 default:{
 if(!values)return {checks:checks.map(()=>false),file,answer:'이전 제출에 계산 가능한 자료가 없습니다. 이전 문항을 먼저 수정하세요.'};
 const [x,y]=values,delta=y-x,rate=+(100*delta/x).toFixed(1),summary='4월 '+won(x)+' → 5월 '+won(y);
 if(i===5){
 if(a)add(summary);if(b)add('증가액 '+won(delta));if(c)add('증가율 '+rate+'%');if(d)add('증가율 = ('+y+' − '+x+') ÷ '+x+' × 100');
 }else if(i===6){
 if(b)add('하루상점 월별 매출 비교');
 values.forEach((n,k)=>add((k+4)+'월  '+(a?'█'.repeat(Math.round(n/5000)):'')+(c?' '+won(n):'')));
 if(d)add('5월 매출은 4월보다 '+rate+'% 증가했습니다.');
 }else{
 if(a)add('경영진 요약  5월 매출이 전월보다 늘었습니다.');
 if(b)add(summary+' ('+rate+'% 증가)');
 if(c)add('1. 제품별 주간 판매량을 확인해 재고를 조정합니다.\n2. 세트 상품을 시험 판매하고 객단가를 비교합니다.');
 if(d)add('두 달만으로 원인을 확정할 수 없습니다. 전년 동기와 판촉 이력을 추가 확인하세요.');
 }
 }}
 return {checks,file,values,answer:out.join('\n')};
}
function points(r){return r?.file&&r.values!==null? r.checks.filter(Boolean).length:0}
