// Deterministic, executable demonstrations. A frame records the exact state
// after an algorithm operation; rendering never mutates that state.
export function buildDemo(mode) {
  const frames = [];
  let title, code;
  const add = (values, active, line, explanation, done = false, kind = 'array', extra = {}) =>
    frames.push({values: structuredClone(values), active, line, explanation, done, kind, ...extra});
  if (mode === 'binary-search') {
    title = 'Binary Search'; code = ['lo = 0; hi = n - 1','while lo <= hi:','  mid = floor((lo + hi) / 2)','  if a[mid] == target: return mid','  if a[mid] < target: lo = mid + 1','  else: hi = mid - 1'];
    const a = [12,24,31,45,56,63,72,81,89,96], target = 72;
    let lo = 0, hi = a.length-1;
    while (lo <= hi) {
      const mid = Math.floor((lo+hi)/2);
      add(a,[mid],2,`Compare a[${mid}] = ${a[mid]} with target ${target}.`,false,'array',{range:[lo,hi]});
      if (a[mid] === target) {add(a,[mid],3,`Found 72 at index ${mid}.`,true); break;}
      if(a[mid]<target){lo=mid+1;add(a,[lo],4,`Discard the lower half. lo = ${lo}.`,false,'array',{range:[lo,hi]});}
      else{hi=mid-1;add(a,[hi],5,`Discard the upper half. hi = ${hi}.`,false,'array',{range:[lo,hi]});}
    }
  } else if (mode === 'arrays') {
    title='Bubble Sort';code=['for end = n-1 down to 1:','  for j = 0 to end-1:','    compare a[j], a[j+1]','    if a[j] > a[j+1]: swap','return a'];
    const a=[68,24,92,41,15,83,52,34];
    for(let end=a.length-1;end>0;end--)for(let j=0;j<end;j++){
      add(a,[j,j+1],2,`Compare ${a[j]} and ${a[j+1]}.`,false,'bars');
      if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];add(a,[j,j+1],3,'Swap the out-of-order pair.',false,'bars');}
    }
    add(a,a.map((_,i)=>i),4,'Sorted in ascending order.',true,'bars');
  } else if(mode==='two-pointers'){
    title='Two Pointers';code=['left = 0; right = n-1','while left < right:','  sum = a[left] + a[right]','  if sum == target: return pair','  if sum < target: left += 1','  else: right -= 1'];
    const a=[2,5,9,13,18,24,31],target=31;let l=0,r=a.length-1;
    while(l<r){const sum=a[l]+a[r];add(a,[l,r],2,`${a[l]} + ${a[r]} = ${sum}; target is ${target}.`);
      if(sum===target){add(a,[l,r],3,`Pair found: ${a[l]} + ${a[r]} = ${target}.`,true);break;}
      if(sum<target){l++;add(a,[l,r],4,'Sum too small; move left forward.');}else{r--;add(a,[l,r],5,'Sum too large; move right backward.');}}
  } else if(mode==='strings'){
    title='String Sliding Window';code=['left = 0; seen = {}','for right in indices(s):','  if s[right] in active window:','    left = seen[s[right]] + 1','  seen[s[right]] = right','  best = max(best, right-left+1)'];
    const a=[...'ABCADEB'],seen=new Map();let l=0,best=0,bl=0;
    for(let r=0;r<a.length;r++){if(seen.has(a[r])&&seen.get(a[r])>=l){l=seen.get(a[r])+1;add(a,[r],3,`Repeat ${a[r]}; shrink window to index ${l}.`,false,'array',{range:[l,r]});}
      seen.set(a[r],r);if(r-l+1>best){best=r-l+1;bl=l;}add(a,[r],5,`Window ${a.slice(l,r+1).join('')}; best length = ${best}.`,false,'array',{range:[l,r]});}
    add(a,Array.from({length:best},(_,i)=>bl+i),5,`Longest unique substring: ${a.slice(bl,bl+best).join('')} (length ${best}).`,true);
  } else if(mode==='linked-lists'){
    title='Linked List Traversal';code=['node = head','while node != null:','  visit(node.value)','  node = node.next','return visited'];
    const a=[10,20,30,40];let node=0,visited=[];while(node<a.length){visited.push(a[node]);add(a,[node],2,`Visit ${a[node]}; follow its next pointer.`,false,'list',{visited:[...visited]});node++;}add(a,a.map((_,i)=>i),4,'Reached null. All nodes visited.',true,'list');
  } else if(mode==='stacks'||mode==='queues'||mode==='stacks-queues'){
    const fifo=mode==='queues';title=fifo?'Queue · FIFO':'Stack · LIFO';code=fifo?['enqueue(value)','queue.push(value)','dequeue()','queue.shift()','return front']:['push(value)','stack.push(value)','pop()','stack.pop()','return top'];
    const a=[];for(const x of [10,20,30]){a.push(x);add(a,[a.length-1],1,`${fifo?'Enqueue':'Push'} ${x}.`,false,'list');}
    const x=fifo?a.shift():a.pop();add(a,[],3,`${fifo?'Dequeue':'Pop'} returns ${x}.`,false,'list');add(a,[fifo?0:a.length-1],4,`${fifo?'Front':'Top'} is now ${fifo?a[0]:a.at(-1)}.`,true,'list');
  } else if(mode==='trees'||mode==='graphs'){
    const graph=mode==='graphs';title=graph?'Breadth-First Search':'Tree Preorder';code=graph?['queue = [root]; seen = {root}','while queue is not empty:','  node = queue.shift()','  visit(node)','  enqueue unseen neighbors']:['visit(node)','if node is null: return','record node','preorder(node.left)','preorder(node.right)'];
    const a=['A','B','C','D','E','F','G'],edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],...(graph?[[1,2],[4,5]]:[])],seen=new Set(),order=[];
    const visit=i=>{order.push(i);add(a,[i],graph?3:2,`Visit ${a[i]} · order: ${order.map(j=>a[j]).join(' → ')}`,false,'graph',{edges,visited:[...order]});};
    if(graph){const q=[0];seen.add(0);while(q.length){const i=q.shift();visit(i);for(const e of edges){const j=e[0]===i?e[1]:e[1]===i?e[0]:-1;if(j>=0&&!seen.has(j)){seen.add(j);q.push(j);}}}}
    else {const dfs=i=>{if(i>=a.length)return;visit(i);dfs(2*i+1);dfs(2*i+2);};dfs(0);}
    add(a,order,graph?4:2,`Complete: ${order.map(i=>a[i]).join(' → ')}.`,true,'graph',{edges,visited:order});
  } else {
    title='Dynamic Programming · Fibonacci';code=['dp[0] = 0; dp[1] = 1','for i = 2 to n:','  dp[i] = dp[i-1] + dp[i-2]','return dp[n]'];
    const a=[0,1,null,null,null,null,null,null];add(a,[0,1],0,'Initialize the base cases F(0)=0 and F(1)=1.');
    for(let i=2;i<a.length;i++){add(a,[i-2,i-1],1,`Read F(${i-2}) and F(${i-1}).`);a[i]=a[i-1]+a[i-2];add(a,[i],2,`F(${i}) = ${a[i-1]} + ${a[i-2]} = ${a[i]}.`);}
    add(a,[a.length-1],3,`F(7) = ${a.at(-1)}.`,true);
  }
  return {title,code,frames};
}

export function initAlgorithmLab(reduced=false){
  const canvas=document.querySelector('#algoCanvas'),tabs=[...document.querySelectorAll('[data-algo]')];
  if(!canvas||!tabs.length)return;
  const ctx=canvas.getContext('2d'), title=document.querySelector('#algoTitle'),caption=document.querySelector('#algoCaption'),pseudo=document.querySelector('#algoCode'),stepLabel=document.querySelector('#algoStep');
  const play=document.querySelector('#algoPlayPause'),replay=document.querySelector('#algoReplay'),speedBtn=document.querySelector('#algoSpeed');
  let demo=buildDemo('binary-search'),index=0,speed=1,playing=!reduced,visible=false,timer=0;
  const color=(f,i)=>f.active.includes(i)?(f.done?'#57d68b':'#ff514c'):f.visited?.includes(i)?'#d4af37':f.range&&i>=f.range[0]&&i<=f.range[1]?'#d4af37':'#555b64';
  function draw(){const f=demo.frames[index],W=canvas.width,H=canvas.height;
    caption.textContent=f.explanation;stepLabel.textContent=`STEP ${index+1} / ${demo.frames.length}`;pseudo.replaceChildren(...demo.code.map((s,i)=>{const el=document.createElement('div');el.textContent=s;el.classList.toggle('active',i===f.line);return el;}));
    canvas.setAttribute('aria-label',f.explanation);
    if(!ctx)return;ctx.clearRect(0,0,W,H);ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    const rect=(x,y,w,h,i,label=true)=>{ctx.fillStyle='#111418';ctx.strokeStyle=color(f,i);ctx.lineWidth=f.active.includes(i)?3:1.5;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);if(label){ctx.fillStyle='#fff';ctx.fillText(f.values[i]??'–',x+w/2,y+h/2);}};
    if(f.kind==='graph'){const p=[[240,36],[130,104],[350,104],[55,204],[182,204],[298,204],[425,204]];ctx.strokeStyle='#5c523b';ctx.lineWidth=2;
      for(const [a,b] of f.edges){ctx.beginPath();ctx.moveTo(...p[a]);ctx.lineTo(...p[b]);ctx.stroke();}
      p.forEach(([x,y],i)=>{ctx.beginPath();ctx.fillStyle='#111418';ctx.strokeStyle=color(f,i);ctx.lineWidth=3;ctx.arc(x,y,22,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText(f.values[i],x,y);});
    }else{const n=f.values.length,unit=Math.min(95,(W-32)/n),left=(W-unit*n)/2;
      f.values.forEach((v,i)=>{const x=left+i*unit+3,w=unit-6,h=f.kind==='bars'?Math.max(14,v*1.65):54,y=f.kind==='bars'?215-h:101;rect(x,y,w,h,i);if(f.kind==='list'&&i<n-1){ctx.fillStyle='#d4af37';ctx.fillText('→',x+w+3,128);}ctx.fillStyle='#92969c';ctx.font='11px monospace';ctx.fillText(i,x+w/2,f.kind==='bars'?235:174);ctx.font='bold 15px monospace';});
    }
  }
  function stop(){clearTimeout(timer);timer=0;}
  function sync(){play.textContent=playing?'Pause':'Play';}
  function schedule(){stop();if(playing&&visible&&!document.hidden)timer=setTimeout(()=>{if(index<demo.frames.length-1){index++;draw();}if(index===demo.frames.length-1){playing=false;sync();}schedule();},780/speed);}
  function activate(btn){stop();demo=buildDemo(btn.dataset.algo);title.textContent=demo.title;index=0;playing=!reduced;tabs.forEach(b=>{b.classList.toggle('is-active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});draw();sync();schedule();}
  tabs.forEach(b=>b.addEventListener('click',()=>activate(b)));
  play.addEventListener('click',()=>{if(!playing&&index===demo.frames.length-1)index=0;playing=!playing;draw();sync();schedule();});
  replay.addEventListener('click',()=>{index=0;playing=true;draw();sync();schedule();});
  speedBtn.addEventListener('click',()=>{speed=speed===.5?1:speed===1?2:.5;speedBtn.textContent=speed+'x';schedule();});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();},{threshold:0}).observe(canvas);
  document.addEventListener('visibilitychange',schedule);window.addEventListener('pagehide',stop);
  activate(tabs[0]);
}
