(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const {make,thumbnail,shells,rand,clip}=Fireworks;
  const sky=get('sky'), auto=get('auto'), audio=get('audio'), full=get('full');
  const finale=get('finale'),writer=get('writer'),message=get('message'), hint=get('hint');
  const prefersQuiet=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(pointer:coarse)');
  let context,noise,master,enabled=false;
  function icon(button,id){button.querySelector('use').setAttribute('href','#'+id)}
  let statusTimer;
  function notify(text) {
    clearTimeout(statusTimer);get('status').textContent=text;
    statusTimer=setTimeout(()=>get('status').textContent='',2400);
  }
  // Synthetic noise and short, filtered pressure pulses. No recorded audio.
  async function toggleAudio(){
    try {
      if(!context){
        context=new (window.AudioContext || window.webkitAudioContext)();
        master=context.createGain();master.gain.value=0;
        const limiter=context.createDynamicsCompressor();
        limiter.threshold.value=-16;limiter.ratio.value=8;limiter.attack.value=.002;
        master.connect(limiter);limiter.connect(context.destination);
        noise=context.createBuffer(1,Math.ceil(context.sampleRate*2.5),context.sampleRate);
        const samples=noise.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      }
      await context.resume(); enabled=!enabled;
      master.gain.setTargetAtTime(enabled?.48:0,context.currentTime,.02);
      icon(audio,enabled?'sound':'mute');
      audio.setAttribute('aria-pressed',String(enabled));
      audio.title=enabled?'Mute sound (M)':'Turn sound on (M)';
      if (enabled) sound('crackle',.5,2);
    } catch {notify('Sound is unavailable in this browser.')}
  }
  function sound(type,x,id) {
    if(!enabled || document.hidden) return;
    const ctx=context, now=ctx.currentTime;
    function pulse(delay,duration,level,hz,toHz,q=1,attack=.008) {
      const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      src.buffer=noise;
      const t=now+delay;
      filter.type='bandpass';filter.Q.value=q;filter.frequency.setValueAtTime(hz,t);
      filter.frequency.exponentialRampToValueAtTime(toHz,t+duration);
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(level,t+attack);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      src.connect(filter);filter.connect(gain);
      if(ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();pan.pan.value=(x-.5)*1.32; gain.connect(pan);pan.connect(master);
      }else gain.connect(master);
      src.start(t,Math.random()*.3,duration);
    }
    if(type==='lift') {
      pulse(0,.69,.17,950,5900,4,.21);
      pulse(.06,.63,id===2?.45:.21,rand(740,1120),3050,33,.24);
    } else if(type==='burst'){
      pulse(.035,.38,.46,1450,260,.6);
      pulse(.04,1.54,1.85,rand(100,148),45,.78);
      pulse(.19,1.55,.49,175,64,1,.052);
      for(let i=0;i<(id===0?11:5);i++)pulse(rand(.14,1.05),rand(.047,.19),rand(.05,.23),rand(1800,5700),500,1,.002);
    }else{
      for(let i=0;i<9;i++)pulse(rand(.02,.33),.09,.12,rand(2100,5500),780,1,.002);
    }
  }
  const view=make(sky,sound);
  let selected=0, playing=!prefersQuiet.matches, closedHint=false;
  let seq=0, clock=0, next=0, events=[], mode='normal',end=0;
  const choices=shells.map((s,i)=>{
    const button=document.createElement('button'), c=document.createElement('canvas');
    button.type='button';button.className='shell';button.title=s.name+' ('+(i+1)+')';
    button.setAttribute('aria-pressed',String(i===selected));c.setAttribute('aria-hidden','true');
    thumbnail(c,i);button.append(c,document.createTextNode(s.name));
    button.addEventListener('click',()=>select(i));get('types').append(button);return button;
  });
  function sayHint() {
    hint.querySelector('span').textContent=touch.matches?'Tap anywhere to launch':'Click anywhere to launch';
    hint.querySelector('svg').style.display=touch.matches?'none':'';
  }
  sayHint();touch.addEventListener('change',sayHint);
  function updateControls(){
    icon(auto,playing?'pause':'play');auto.setAttribute('aria-pressed',String(playing));
    auto.title=(playing?'Pause':'Play')+' auto show (A)';
    const big=mode==='finale';
    icon(finale,big?'close':'stars');finale.setAttribute('aria-pressed',String(big));
    finale.querySelector('span').textContent=big?'Stop Finale':'Grand Finale';
    hint.classList.toggle('faded',mode!=='normal'||closedHint);
  }
  function endScene(){
    events=[];mode='normal';next=clock+1.15;updateControls();
  }
  function toggleAuto(){
    playing=!playing;
    closedHint=true;
    if(mode!=='normal'){view.clear();endScene()}
    if(playing) next=clock;
    updateControls();
  }
  function initial(){
    // Compose an opening frame even when the viewer prefers reduced motion.
    if(view.compact) {
      view.launch(0,.45,.266,.315,1.32,.47,true);
      view.launch(4,.182,.465,.178,1.21,.28,true);
      view.launch(2,.76,.425,.216,1.06,.7,true);
    }else{
      view.launch(0,.465,.298,.282,1.34,.52,true);
      view.launch(4,.225,.36,.161,1.23,.31,true);
      view.launch(2,.737,.342,.205,1.08,.69,true);
      view.launch(1,.334,.527,.092,1.35,.295,true);
      view.launch(3,.627,.51,.107,1.42,.67,true);
    }
    view.launch(4,.56,.495,.091,.18,.57,true);
    next=clock+.38;
    view.draw(0);
  }
  function select(i) {
    selected=i;
    choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    manual(rand(.39,.61),rand(.28,.4));
  }
  function manual(x,y) {
    if(mode!=='normal'){view.clear();endScene()}
    closedHint=true;hint.classList.add('faded');
    const top=clip(y,.085,.65);
    view.launch(selected,x,top,rand(.195,.257)*(view.compact?1.15:1));
    next=clock+2.45;
  }
  function at(e){
    const rect=sky.getBoundingClientRect();
    manual(clip((e.clientX-rect.x)/rect.width,.04,.96),(e.clientY-rect.y)/rect.height);
  }
  let lastDrag=0;
  sky.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary)return;
    sky.setPointerCapture(e.pointerId);lastDrag=clock;at(e);
  });
  sky.addEventListener('pointermove',e=>{
    if(e.isPrimary && (e.buttons&1) && clock-lastDrag>.14 && sky.hasPointerCapture(e.pointerId)){
      lastDrag=clock;at(e);
    }
  });
  // Alternating left, middle and right cues leave room for each bloom.
  const score=[
    [5,.82,.427,.123],[1,.32,.292,.203],[0,.735,.306,.242],[2,.505,.423,.156],
    [5,.192,.353,.171],[4,.755,.381,.161],[0,.458,.294,.273],[2,.675,.426,.138],
    [3,.238,.33,.179],[1,.788,.311,.181],[4,.452,.366,.221],[5,.661,.295,.185],
    [0,.275,.302,.216],[2,.542,.34,.242],[4,.837,.407,.129]
  ];
  function automatic() {
    const [id,x,y,r]=score[seq++%score.length];
    const shift=rand(-.04,.04);
    view.launch(id,x+shift,y+rand(-.031,.038),r*(view.compact?1.14:1));
    if(!view.compact && seq%3===0) {
      view.launch([0,2,4][seq%5%3],x<.5?rand(.58,.65):rand(.33,.43),rand(.468,.56),rand(.071,.114));
    }
    next=clock+rand(.65,.89);
  }
  const cue=(delay,fn)=>events.push({time:clock+delay,fn});
  const fire=(t,...args)=>cue(t,()=>view.launch(...args));
  function startFinale(){
    if(mode==='finale'){view.clear();endScene();return}
    closedHint=true;
    view.clear();events=[];mode='finale';end=clock+15.8;updateControls();
    for(let i=0;i<5;i++){
      const dx=.4-i*.082;
      for(const sign of [-1,1])fire(i*.22,[2,4,3,5,0][i],.5+sign*dx,.5-i*.056,.109+i*.022,0,.5+sign*.18);
    }
    fire(1.45,1,.5,.26,.252);
    for(let i=0;i<7;i++)fire(2.7+i*.157,i%2?4:2,.12+i*.126,.42-.18*sin(i*Math.PI/6),.139,0,.5);
    for(const x of [.245,.755])fire(4.5,0,x,.29,.23);
    fire(5.12,3,.5,.335,.242);
    for(let i=0;i<5;i++)fire(6.31+Math.abs(i-2)*.19,5,.116+i*.192,.32+(.071*(i%2)),.142);
    for(let i=0;i<7;i++)fire(7.9+i*.17,0,.15+i*.117,.507,.08);
    const now=new Date(), year=now.getFullYear()+(now.getMonth()===11?1:0);
    cue(9.6,()=>view.write(String(year),5.88));
    for(let i=0;i<5;i++){
      for(const sign of [-1,1]){
        const x=.5+sign*(.35+.055*sin(i*2));
        fire(9.26+i*.91,[4,2,1,5,0][i],x,view.compact?.54:.28+.09*(i%3),.157);
      }
    }
    for(let i=0;i<7;i++)fire(13+i*.078,0,.17+i*.11,.553-.045*(i%2),.098);
  }
  function wish(text) {
    closedHint=true;
    view.clear();events=[];mode='wish';end=clock+7.35;updateControls();
    for(const sign of [-1,1]){
      fire(0,0,.5+sign*.09,.35,.118,0,.5+sign*.28);
      fire(1.37,4,.5+sign*.36,.54,.128);
      fire(2.61,2,.5+sign*.278,.565,.13);
      fire(4.3,1,.5+sign*.375,.49,.158);
    }
    cue(.98,()=>view.write(text,6.12));
  }
  function readWish(){
    return new URLSearchParams(location.hash.slice(1)).get('wish')?.trim().slice(0,18);
  }
  function validMessage(){
    const text=message.value.trim();
    if(!text){message.value='';message.reportValidity();return ''}
    return text;
  }
  function counter(){
    writer.querySelector('output').textContent=message.value.length+'/18';
    get('feedback').textContent='';get('url').hidden=true;
  }
  function openWriter(){counter();writer.showModal();message.focus()}
  message.addEventListener('input',counter);
  get('wish').onclick=openWriter;
  get('cancel').onclick=()=>writer.close();
  writer.querySelector('form').onsubmit=e=>{
    e.preventDefault();const text=validMessage();if(!text)return;
    writer.close();wish(text);
  };
  get('share').onclick=async()=>{
    const text=validMessage();if(!text)return;
    const url=new URL(location.href);url.hash=new URLSearchParams({wish:text});
    if(url.protocol==='file:')url.href='https://earl146.github.io/boga-ng-bayan/'+url.hash;
    try{
      await navigator.clipboard.writeText(url.href);get('feedback').textContent='Wish link copied!';
    }catch{
      const field=get('url');field.hidden=false;field.value=url.href;field.select();
      get('feedback').textContent='Select and copy your link below.';
    }
  };
  function fullscreen(){
    const active=Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    icon(full,active?'shrink':'expand');full.title=active?'Exit fullscreen':'Enter fullscreen';
    full.setAttribute('aria-label',full.title);
  }
  if(!document.fullscreenEnabled && !document.webkitFullscreenEnabled)full.hidden=true;
  full.onclick=async()=>{
    try {
      if(document.fullscreenElement||document.webkitFullscreenElement)
        await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else{
        const root=document.documentElement;
        await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
      }
    }catch{notify('Fullscreen is unavailable here.')}
  };
  document.addEventListener('fullscreenchange',fullscreen);
  document.addEventListener('webkitfullscreenchange',fullscreen);
  auto.onclick=toggleAuto;audio.onclick=toggleAudio;finale.onclick=startFinale;
  document.addEventListener('keydown',e=>{
    if(writer.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    const key=e.key.toLowerCase();
    if(key===' ' && e.target.tagName!=='BUTTON'){e.preventDefault();manual(rand(.23,.77),rand(.21,.48))}
    if(/^[1-6]$/.test(key))select(+key-1);
    if(key==='f')startFinale();
    if(key==='a')toggleAuto();
    if(key==='m')toggleAudio();
    if(key==='w')openWriter();
    if(key==='escape' && mode!=='normal'){view.clear();endScene()}
  });
  let previous=0,slow=0;
  function tick(ts){
    if(previous && ts-previous<15) {requestAnimationFrame(tick);return}
    const dt=previous?Math.min(.08,(ts-previous)*.001):0;
    previous=ts;
    if(!writer.open && !document.hidden){
      clock+=dt;
      slow=clip(slow+(dt>.026?1:-.7),0,18);view.quality(slow>8);
      if(mode==='normal'){
        if(playing && clock>=next) automatic();
      }else{
        events=events.filter(e=>{if(e.time>clock)return true;e.fn();return false});
        if(clock>=end)endScene();
      }
      if(view.active && (!prefersQuiet.matches||playing||mode!=='normal'||closedHint)) view.draw(dt);
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize',()=>{view.resize();view.draw(0)});
  document.addEventListener('visibilitychange',()=>{previous=0});
  prefersQuiet.addEventListener('change',()=>{if(prefersQuiet.matches){playing=false;closedHint=false;endScene();view.clear();initial()}});
  const shared=readWish();updateControls();initial();
  if(shared){
    message.value=shared;
    if(!prefersQuiet.matches)wish(shared);else openWriter();
  }
  window.addEventListener('hashchange',()=>{const text=readWish();if(text){message.value=text;wish(text)}});
  requestAnimationFrame(tick);
})();
