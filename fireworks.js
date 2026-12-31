// Each shell has its own palette, flight paths, burn time and second-stage sparks.
const Fireworks = (() => {
  const tau = Math.PI * 2, sin = Math.sin, cos = Math.cos, pow = Math.pow;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clip = (v, lo=0, hi=1) => Math.min(hi, Math.max(lo,v));
  const choose = a => a[Math.floor(Math.random()*a.length)];
  const gold = '#ffad36', lemon = '#ffe294', blush = '#ff296d', ruby = '#ff2643';
  const ice = '#46daff', blue = '#3283ff', pearl = '#fff6d9', jade = '#2effbb';
  const violet = '#ad54ff', fuchsia = '#ff41df', orange = '#ff692b';
  const rainbow = [ruby,orange,gold,lemon,jade,ice,blue,violet,fuchsia,blush];
  const shells = [
    { name:'Super Lolo', tint:gold, colors:[gold,gold,lemon,lemon,orange] },
    { name:'Puso Ko', tint:blush, colors:[blush,blush,ruby,'#ff8bba'] },
    { name:'Kwitis', tint:ice, colors:[ice,blue,ice,blue,'#bfeeff'] },
    { name:'Parol Pop', tint:jade, colors:[jade,jade,lemon] },
    { name:'Watusi', tint:fuchsia, colors:[violet,violet,fuchsia,blush,'#fba4ff'] },
    { name:'Halo-Halo', tint:lemon, colors:rainbow }
  ];
  const atlas = new Map();
  function glow(color, soft) {
    const key = color + soft;
    if (atlas.has(key)) return atlas.get(key);
    const c = document.createElement('canvas'), size = soft ? 160 : 40;
    c.width = c.height = size;
    const g = c.getContext('2d'), h = size / 2, grad = g.createRadialGradient(h,h,0,h,h,h);
    const stops = soft ? [[0,'ff'],[.17,'b0'],[.38,'62'],[.68,'22'],[1,'00']]
      : [[0,'ff'],[.15,'fb'],[.24,'bd'],[.38,'54'],[.56,'24'],[1,'00']];
    for (const [p,alpha] of stops) grad.addColorStop(p, !soft && p < .2 ? '#ffffff'+alpha : color+alpha);
    g.fillStyle = grad; g.fillRect(0,0,size,size); atlas.set(key,c);
    return c;
  }
  function light(g, color, x, y, size, a=1, soft=false) {
    if (a<.007 || size<.2) return;
    g.globalAlpha=clip(a); g.drawImage(glow(color,soft),x-size,y-size,2*size,2*size);
  }
  function line(g, color, x, y, x1, y1, w, a) {
    g.globalAlpha=clip(a);g.strokeStyle=color;g.lineWidth=w;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x1,y1); g.stroke();
  }
  function heart(t) {
    return [pow(sin(t),3),(-13*cos(t)+5*cos(2*t)+2*cos(3*t)+cos(4*t)-2)/16];
  }
  function star(t) {
    const m=t/tau*10, a=Math.floor(m), f=m-a, b=a+1;
    const u=(a%2 ? .44:1)*(1-f), v=(b%2 ? .44:1)*f;
    return [u*sin(a*tau/10)+v*sin(b*tau/10), -u*cos(a*tau/10)-v*cos(b*tau/10)];
  }
  function pattern(id, t) {
    return id===1 ? heart(t) : id===3 ? star(t) : [cos(t),sin(t)];
  }
  // Small previews use the same geometry and colors as the full-size fireworks.
  function thumbnail(canvas,id) {
    canvas.width=canvas.height=180;
    const g=canvas.getContext('2d'), s=shells[id], shape=id===1 || id===3;
    g.translate(90,90); g.globalCompositeOperation='lighter';g.lineCap='round';
    light(g,s.tint,0,0,86,.18,true);
    const n=shape ? 116:64;
    for (let i=0;i<n;i++) {
      const t=tau*i/n;
      const [x,y]=pattern(id,t,i), d=shape?63:rand(33,74);
      const c=id===5 ? rainbow[Math.floor(t/tau*rainbow.length)] : choose(s.colors);
      const len=shape ? d*.91:rand(4,12);
      if (!shape) line(g,c,x*len,y*len,x*d,y*d,rand(1.1,2.8),rand(.5,.9));
      else if(i%4===0)line(g,c,0,0,x*d,y*d,1.3,.38);
      light(g,c,x*d,y*d,shape ? 6.6:rand(5,10),rand(.6,1));
      if(id===4 && i%5===0) light(g,c,x*d*.86,y*d*.86,16,.94);
      light(g,c,x*d*.75+rand(-12,12),y*d*.75+rand(-10,10),rand(2,6),.8);
    }
    if (!shape) light(g,pearl,0,0,24,.95);
  }
  // Analytic drag gives continuous curved trails even when a device skips frames.
  function starField(id) {
    const stars=[], s=shells[id], shape=id===1 || id===3;
    const count = [162,128,148,125,96,145][id];
    for(let i=0;i<count;i++) {
      const t=tau*(i+(shape?0:rand(-.4,.4)))/count;
      const [u,v]=pattern(id,t,i);
      const d=shape ? rand(.965,1.035) : id===5 ? (i%3 ? rand(.87,1.03):rand(.3,.76)) :
        (i%3===0 ? rand(.25,.92):Math.sqrt(1-pow(rand(0,.86),2))*rand(.9,1.09));
      const color=id===5 ? rainbow[Math.floor(i/count*rainbow.length)] : choose(s.colors);
      stars.push({x:u*d,y:v*d,c:color,life:rand(.76,1.14),spark:rand(0,tau),
        glitter:rand(.5,1.4), size:shape?rand(.9,1.28):rand(.64,1.33),
        drag:shape ? 3.7:rand(2.25,3.95), bend:shape ? 0:rand(-.065,.065)});
    }
    if (id===3 || id===1) {
      for (let i=0;i<70;i++) {
        const [x,y]=pattern(id,tau*i/70,i);
        stars.push({x:x*.70,y:y*.70,c:id===3?lemon:blush,life:.92,spark:i*7,glitter:.64,size:.77,drag:3.7,bend:0});
      }
    }
    return stars;
  }
  function make(canvas, sound) {
    const g=canvas.getContext('2d');
    let w,h,dim,sea,scale,flights=[],letters=[],sparks=[],frame=0,compact,low=false;
    function resize() {
      w=canvas.clientWidth;h=canvas.clientHeight; dim=Math.min(h,w*1.13);
      compact=w<=720 && w<=h;
      sea=h*(compact?.759:.786);
      scale=Math.min(2,devicePixelRatio||1,Math.sqrt(3456000/(w*h)));
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      g.setTransform(scale,0,0,scale,0,0);g.lineCap='round';g.lineJoin='round';
      g.globalCompositeOperation='lighter';
      sparks=Array.from({length:Math.min(400,w*h/4500)},()=>[Math.random()*w,rand(.03,.63)*h,rand(.22,.86),rand(0,tau)]);
    }
    resize();
    function launch(id,x,y,r,age=0,origin,quiet=false) {
      const s=shells[id], flight=rand(.57,.81);
      const b={id,s,x,y,r,from:origin ?? x+rand(-.065,.065),curve:rand(-.018,.018),
        age:age-flight,flight,life:[2.85,2.1,2.3,2.16,2.45,2.25][id],stars:starField(id),
        seed:rand(0,5),quiet,burst:age>=flight,echo:age>=flight+.77};
      flights.push(b);
      if (flights.length>22)flights.shift();
      if(!quiet && age===0) sound('lift',x,id);
    }
    function rocket(b,x,y,t) {
      const c=b.s.tint, start=b.from*w, q=(t+b.flight)/b.flight;
      const tx=p=>start+(x-start)*p+sin(p*Math.PI)*w*b.curve;
      const ty=p=>sea-(sea-y)*(1.56*p-.56*p*p);
      const fade=clip(1-t*2.1);
      let ox=tx(Math.min(1,q)),oy=ty(Math.min(1,q));
      for(let i=1;i<46;i++){
        const p=q-i/46;
        if(p<0) break;
        if(p>1) continue;
        const a=fade*pow(1-i/46,1.7),xx=tx(p),yy=ty(p);
        line(g,lemon,ox,oy,xx,yy,1.4,a*.9);
        line(g,c,ox,oy,xx,yy,4,a*.26);
        light(g,c,xx+sin(i*43+b.seed)*i*.14,yy,rand(1,5),a*rand(.33,1.3));
        ox=xx;oy=yy;
      }
      if (q<1) {
        const xx=tx(q),yy=ty(q);
        light(g,c,xx,yy,22,.42,true);light(g,lemon,xx,yy,8);
        light(g,pearl,xx,yy,5);
      }
    }
    function reflection(x,r,c,a,seed) {
      const height=h-sea;
      g.save(); g.translate(x,sea);
      g.scale(.64,1);
      light(g,c,0,0,r*.81,a*.48,true); g.restore();
      for(let i=0;i<38;i++){
        const f=i/38,dx=sin(i*23+seed)*r*(.12+f*.28), y=sea+height*f*f;
        const len=(.02+f*.095)*r*(1+.55*cos(i*5+frame*.002));
        line(g,c,x+dx-len,y,x+dx+len,y,1+f*2,a*rand(.05,.35)*(1-f*.75));
      }
    }
    function explode(b,x,y,r,t,busy) {
      const id=b.id, c=b.s.tint, age=t/b.life, shape=id===1 || id===3;
      const fade=clip(1-age), radius=r*(1-Math.exp(-3.25*t)), size=clip(r/155,.57,1.35);
      const grav=(id===0 ? .153:shape?.038:.104)*r;
      if(t<.55){
        light(g,c,x,y,r*1.38,.43*pow(1-t/.55,2),true);
        light(g,lemon,x,y,r*.435,.84*pow(1-t/.55,3));
      }
      light(g,c,x,y,r*1.47,(shape?.18:.235)*fade,true);
      light(g,c,x,y,r*.68,(shape?.17:.46)*fade*fade,true);
      reflection(x,r,c,fade,b.seed);
      const steps=busy ? 4 : low ? 6 : (id===0?11:7);
      const tail=shape?.24: id===0?1.3:.76;
      const step=Math.min(t,tail)/steps;
      for(let j=0;j<b.stars.length;j++){
        if (busy && j%3===1) continue;
        const p=b.stars[j], u=age/p.life;
        if(u>=1) continue;
        const a=clip((1-u)*2.25), jitter=sin(p.spark+t*14);
        const motion=1-Math.exp(-p.drag*t), reach=r*motion;
        const dx=p.x+p.bend*t;
        const px=x+reach*dx,py=y+reach*p.y+grav*t*t;
        const width=size*p.size;
        let ox=px,oy=py;
        if(!busy || j%2===0) {
          const dust = id===0 ? 1.15:.73;
          const falloff=Math.exp(p.drag*step);
          let loss=1-motion;
          for(let k=1;k<=steps;k++) {
            const tt=t-step*k;
            loss*=falloff;
            const d=r*(1-loss), tx=x+d*(p.x+p.bend*tt),ty=y+d*p.y+grav*tt*tt;
            const strength=a*(1-k/(steps+.5))*p.glitter;
            if(!shape || t<.55 || k<3) {
              line(g,p.c,ox,oy,tx,ty,width*(1.55-k/steps*.9),strength*(shape?.42:.82));
              if (k<=2 && !busy && !low)line(g,p.c,ox,oy,tx,ty,width*3.3,strength*.13);
            }
            if (!busy && (j+k)%3===0 && !(shape && t>.5)) {
              const noise=sin(j*91+k*2.17+p.spark)*width*(.6+k*.46);
              light(g,p.c,tx+noise,ty+noise*cos(k*5),width*(1.9+2.1*rand(0,1)),strength*dust);
            }
            ox=tx;oy=ty;
          }
        }
        const alpha=clip(a*(.87+jitter*.17))*(u>.55 ? .6+.4*sin(34*t+p.spark):1);
        light(g,p.c,px,py,width*(shape?6.4:5.2),alpha);
        if(j%3===0)light(g,p.c,px,py,width*13,alpha*.28,true);
        if ((j%14===0 && jitter>.4) || (id===0 && j%7===0 && u>.4)) {
          const l=width*rand(2,5);line(g,lemon,px-l,py,px+l,py,.8,alpha*.9);
          line(g,pearl,px,py-l*1.35,px,py+l*1.35,.85,alpha);
        }
        // Watusi ends in many small independent, popping stars.
        if (id===4 && j%6===0 && t>.61) {
          const tr=t-.61-p.spark*.039;
          if(tr>0 && tr<1.07) {
            for(let k=0;k<13;k++){
              const a0=k*tau/13+p.spark, rr=(1-Math.exp(-4*tr))*(.10+.072*sin(12*k))*r;
              light(g,k%2?blush:pearl,px+cos(a0)*rr,py+sin(a0)*rr+tr*tr*14,3.65*size,(1-tr/1.07)*rand(.4,1.4));
            }
          }
        }
      }
      if(t<1.5 && !shape) {
        for(let i=0;i<34;i++) {
          const p=i*2.4,d=radius*(.12+.24*(i%7)/7);
          light(g,i%2?lemon:c,x+d*cos(p),y+d*sin(p)+t*t*grav,rand(1,4)*size,(1-t/1.5)*rand(.45,1.4));
        }
      }
    }
    // Rasterize locally and turn only the ink into twinkling points, never HTML.
    function write(text,seconds=5) {
      const c=document.createElement('canvas'), ctx=c.getContext('2d');
      const words=text.split(' ');
      let lines=[text];
      if(w<h && text.length>8 && words.length>1) {
        let best=1;
        for(let i=2;i<words.length;i++)
          if(Math.abs(words.slice(0,i).join(' ').length-text.length/2)<Math.abs(words.slice(0,best).join(' ').length-text.length/2))best=i;
        lines=[words.slice(0,best).join(' '),words.slice(best).join(' ')];
      }
      const font='800 100px Outfit, sans-serif';
      ctx.font=font;
      c.width=Math.ceil(Math.max(...lines.map(l=>ctx.measureText(l).width)))+24;c.height=122*lines.length;
      ctx.fillStyle='white';ctx.textAlign='center';ctx.font=font;
      lines.forEach((l,i)=>ctx.fillText(l,c.width/2,92+i*122));
      const pixels=ctx.getImageData(0,0,c.width,c.height).data,points=[];
      const step=Math.max(4,Math.round(c.width/(w<600?99:174)));
      for(let i=1;i<c.width;i+=step)for(let j=1;j<c.height;j+=step) {
        if(pixels[(i+j*c.width)*4+3]>95) {
          points.push({x:(i-c.width/2+rand(-.68,.68))/c.width,y:(j-c.height/2+rand(-.68,.68))/c.width,phase:rand(0,tau)});
        }
      }
      letters=[{points,step:step/c.width,width:c.width,height:c.height,age:0,seconds}];
      sound('burst',.5,0);
    }
    function drawLetters(b) {
      const span=Math.min(w*.84,dim*(b.height>130?.47:.27)*b.width/b.height);
      const t=b.age,exit=clip(t-b.seconds+1),a=clip(t*3)*(1-exit);
      const d=span*(1-.66*Math.exp(-9*t));
      const cy=h*(compact?.348:.335),size=clip(span*b.step,1.35,9);
      for(const p of b.points) {
        const x=w*.5+p.x*d+exit*22*sin(p.phase), y=cy+p.y*d+exit*exit*(36+5*p.phase);
        const pulse=.76+.24*cos(t*7+p.phase);
        light(g,gold,x,y,size*2.07,a*.36*pulse,true);
        light(g,lemon,x,y,size*1.38,a*pulse);
        if(sin(p.phase+t*2)>.985)light(g,pearl,x,y,size*2.7,a*.89);
      }
    }
    function draw(dt) {
      frame+=dt*1000;
      g.clearRect(0,0,w,h);
      g.fillStyle='#e2ecff';
      for (const [x,y,r,p] of sparks) {
        g.globalAlpha=.36+.3*sin(frame*.0018+p);
        g.fillRect(x,y,r*1.7,r*1.7);
      }
      const busy=flights.filter(b=>b.age>0 && b.age<2).length>(low ? 3 : 6);
      for(const b of flights) {
        b.age+=dt;
        const x=b.x*w,y=b.y*h,t=b.age,r=b.r*dim;
        if(t<.48) rocket(b,x,y,t);
        if(t<0)continue;
        if(!b.burst) {b.burst=true;if(!b.quiet)sound('burst',b.x,b.id)}
        if(b.id===4 && !b.echo && t>.77){b.echo=true;if(!b.quiet)sound('crackle',b.x,b.id)}
        explode(b,x,y,r,t,busy);
      }
      flights=flights.filter(b=>b.age<b.life*1.14);
      for(const b of letters){b.age+=dt;drawLetters(b)}
      letters=letters.filter(b=>b.age<b.seconds);
      g.globalAlpha=1;
    }
    return {draw,launch,resize,write,clear(){flights=[];letters=[];g.clearRect(0,0,w,h)},get compact(){return compact},
      get active(){return flights.length>0 || letters.length>0},
      quality(slow){low=slow}};
  }
  return {make,thumbnail,shells,clip,rand};
})();
