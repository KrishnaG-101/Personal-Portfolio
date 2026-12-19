// Scale a 168 × 96 alpha mask onto a repeating grid of phosphor dots.
const $ = selector => document.querySelector(selector);
const options = [...document.querySelectorAll('.project button')];
const output = $('#illustration');
const screen = output.getContext('2d');
const buffer = document.createElement('canvas');
buffer.width = 168;
buffer.height = 96;
const p = buffer.getContext('2d');
const dot = document.createElement('canvas');
dot.width = dot.height = 5;
screen.imageSmoothingEnabled = false;
const tau = 2 * Math.PI;
const { sin, cos } = Math;
let accent, current = 0, visible = false, frame = 0, time = 0, last = 0;

function path(points, weight = 1, brightness = 1, fill = false) {
  p.globalAlpha = brightness;
  p.lineWidth = weight;
  p.beginPath();
  points.forEach(([x,y]) => p.lineTo(x,y));
  if (fill) p.fill();
  else p.stroke();
}
function oval(x, y, rx, ry, brightness = 1, solid = false) {
  p.globalAlpha = brightness;
  p.beginPath();
  p.ellipse(x,y,rx,ry,0,0,tau);
  if (solid) p.fill();
  else p.stroke();
}
function box(x, y, w, h, opacity = 1) {
  p.globalAlpha = opacity;
  p.fillRect(x,y,w,h);
}
function pulse(a,b,t,r = 2) {
  oval(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, r,r,1,true);
}
function wave(t, boundary) {
  for (let i=0; i<18; i++) {
    const amp = (1 + sin(i*.68+t*4)**2*10 + sin(i*4-t*6)**2*6) * sin(i/18*Math.PI);
    for (const side of [-1,1]) box(83+side*(boundary+i*2.7),46-amp,1.5,amp*2,.32+.65*sin(i/18*Math.PI));
  }
}
const scenes = {
  mic(t) {
    wave(t,24);
    p.globalAlpha = 1;
    p.lineWidth = 3;
    p.beginPath();
    p.roundRect(72,14,24,42,12);
    p.stroke();
    for (let i=0;i<4;i++) {
      box(72,26+i*6,8,2,.8);
      box(88,26+i*6,8,2,.8);
    }
    p.beginPath();
    p.arc(84,45,19,0,Math.PI);
    p.stroke();
    box(82,64,4,14);
    box(70,77,28,3);
  },
  shield(t) {
    const phase = t * .36 % 1;
    const confirmed = Math.min(1, phase * 5);
    // Payment packets travel along the traces on either side of the card.
    for (const side of [-1, 1]) {
      for (let i=0; i<5; i++) {
        const y=43+(i-2)*12;
        const a=[84+side*(75-i%2*7),y], b=[84+side*60,y];
        const c=[84+side*50,y+(2-i)*5], d=[84+side*24,c[1]];
        path([a,b,c,d],1,.35);
        oval(...a,1.7,1.7,.7);
        const s=(phase*2+i*.38)%1*3, k=Math.floor(s);
        const rail=side<0 ? [a,b,c,d] : [d,c,b,a];
        pulse(rail[k],rail[k+1],s-k,1.65);
      }
    }
    p.save();
    p.translate(0, 1.5*sin(t*1.6));
    p.beginPath();
    p.roundRect(35,17,88,55,6);
    p.clearRect(35,20,88,49);
    p.globalAlpha=.13; p.fill();
    p.globalAlpha=.94; p.lineWidth=2; p.stroke();
    p.save();
    p.clip();
    for(let i=0;i<5;i++) oval(118,12,18+i*6,18+i*6,.16);
    const sweep=12+phase*130;
    path([[sweep,72],[sweep+20,17]],7,.1);
    path([[sweep+5,72],[sweep+25,17]],1,.38);
    p.restore();
    // Chip contacts, contactless symbol and masked account number.
    box(44,29,16,12,.94);
    p.clearRect(44,34,16,1);
    p.clearRect(48,29,1,12);
    p.clearRect(55,29,1,12);
    box(49,32,6,6);
    for(let i=0;i<3;i++){
      p.beginPath(); p.lineWidth=1.35;
      p.arc(63,35,4+i*3,-.84,.84); p.stroke();
    }
    for (let i=0;i<12;i++) box(44+(i%4)*3.3+Math.floor(i/4)*17,51,2,3,.94);
    box(44,61,21,2,.62); box(69,61,10,2,.45);
    p.restore();

    p.save();
    p.translate(113,56-1.5*sin(t*1.6));
    const rim=[[0,-25],[12,-19],[24,-16],[23,0],[20,9],[13,18],[0,26],[-13,18],[-20,9],[-23,0],[-24,-16],[-12,-19],[0,-25]];
    p.globalCompositeOperation='destination-out';
    path(rim,1,1,true);
    path(rim,6);
    p.globalCompositeOperation='source-over';
    path(rim,1,.15,true);
    path(rim,2.5);
    path(rim.map(([x,y])=>[x*.81,y*.81]),1,.46);
    const elbow=Math.min(1,confirmed*3);
    const check=[[-10,-1],[-10+7*elbow,-1+7*elbow]];
    if (confirmed>1/3) check.push([-3+14*(confirmed*1.5-.5),6-15*(confirmed*1.5-.5)]);
    path(check,4);
    p.restore();
  },
  chart(t) {
    const curve = [];
    for (let i=0;i<20;i++) {
      const x=12+i*7.5, y=70-i*2.15+sin(i*.8)*8+sin(i*1.9+t)*4;
      const h=5+Math.abs(sin(i+t*.8))*10;
      const val=cos(i+t*.8)>0 ? 1 : .4;
      box(x,y-h,1,2*h,val);
      box(x-2,y-h*.5,5,h,val);
      curve.push([x,y-15]);
    }
    path(curve,1,.64);
    box(10+t*24%147,6,1,82,.44);
  },
  globe(t) {
    p.lineWidth = 1.2;
    oval(84,48,35,35);
    for (let i=0;i<6;i++) oval(84,48,Math.abs(sin(i*Math.PI/6+t*.34))*35,35,.62);
    for (let i=-3;i<=3;i++) {
      const y=i*9;
      oval(84,48+y,Math.sqrt(35**2-y*y),3,.52);
    }
    for (let i=0;i<8;i++) for (const x of [12,127]) {
      box(x,25+i*6,16+10*sin(i*2+t), i%4===0 ? 3 : 1,.58);
    }
    p.beginPath();
    p.ellipse(84,48,60,10,-.38,0,tau);
    p.stroke();
    oval(84+56*cos(t),48-22*cos(t)+10*sin(t),2,2,1,true);
  },
  agents(t) {
    const center=[84,48];
    for (let i=0;i<5;i++) {
      const angle=t*.11 + tau*i/5 - Math.PI/2;
      const node=[84+58*cos(angle),48+36*sin(angle)];
      path([center,node],1,.52);
      pulse(center,node,(t*.4+i*.37)%1);
      oval(...node,9,9,.9);
      oval(...node,4,4,.9,true);
    }
    for (let i=0;i<3;i++) oval(84,48,10+i*3,10+i*3,.85-i*.25);
    box(80,44,8,8);
  },
  map(t) {
    for (let row=0;row<5;row++) for (let col=0;col<6;col++) {
      const x=14+col*25+row*2, y=15+row*14;
      path([[x,y],[x+20,y],[x+22,y+10],[x+2,y+10]],1,.23,true);
    }
    const road=[[15,68],[38,68],[34,40],[84,40],[88,68],[113,68],[107,26],[145,26]];
    path(road,2.4,.86);
    const step=t*1.2%(road.length-1), i=Math.floor(step);
    pulse(road[i],road[i+1],step-i,4);
    oval(145,17,6,6);
    path([[141,22],[145,27],[149,22]],2);
  },
  chat(t) {
    path([[90,52],[42,52],[30,63],[30,52],[21,52],[21,12],[105,12],[105,32]],2);
    path([[73,61],[73,75],[120,75],[132,85],[132,75],[146,75],[146,37],[113,37]],2);
    for (let i=0;i<3;i++) {
      oval(45+i*16,32+3*sin(t*3+i),3,3,1,true);
      box(90,54+i*6,41-i*6,2,.85);
    }
  },
  trees(t) {
    // Layered ridges and spruce silhouettes behind a moving drone scan.
    const ridge=[[0,50],[18,35],[26,39],[49,20],[72,39],[83,32],[109,46],[132,25],[168,52]];
    path([...ridge,[168,90],[0,90]],1,.10,true);
    path(ridge,1,.48);
    path([[38,29],[46,27],[49,31],[53,27],[60,29]],1,.44);
    function pine(x,y,h,light) {
      box(x-1,y-h*.48,2,h*.48,light);
      for(let n=0;n<3;n++) {
        const top=y-h+n*h*.19, w=h*(.13+n*.045);
        path([[x,top],[x-w,top+h*.46],[x,top+h*.4],[x+w,top+h*.46]],1,light,true);
      }
    }
    for(let i=0;i<21;i++) pine(4+i*8,66+sin(i)*4,15+6*cos(i*2),.25);
    const x=55+23*sin(t*.58), y=13+sin(t*1.7)*2;
    path([[x,y+5],[76,78],[126,78]],1,.11,true);
    path([[x,y+5],[76,78]],1,.31);
    path([[x,y+5],[126,78]],1,.31);
    box(x-6,y-2,12,5);box(x-2,y+4,4,3);
    for(const side of [-1,1]) {
      path([[x+4*side,y],[x+12*side,y-3],[x+12*side,y-5]],2);
      const w=5+2*cos(t*23);
      box(x+12*side-w,y-6,w*2,1.5,.92);
    }
    for (const [u,h] of [[8,34],[21,51],[36,32],[51,43],[65,26],[137,36],[152,52],[165,29]])
      pine(u,83+sin(u)*4,h,.72);
    // Three tongues of fire with a cut-out core and drifting sparks.
    const flicker=sin(t*5)*2+sin(t*8);
    const flame=[[96,77],[88,71],[84,62],[86,49+flicker],[92,56],[92,45],[101+flicker,32],[101,43],[109,51],[111,44-flicker],[117,60],[115,70],[108,77]];
    path(flame,1,.95,true);
    p.globalCompositeOperation='destination-out';
    path([[99,76],[93,68],[94,60],[98,63],[101,51+flicker],[109,65],[106,74],[104,76]],1,1,true);
    p.globalCompositeOperation='source-over';
    for (let i=0;i<12;i++) {
      const age=(t*.57+i*.31)%1;
      box(100+sin(i*5+t)*12+age*6,54-40*age,1.5,2,1-age);
    }
    const lock=1.5+1.5*cos(t*2);
    for (const a of [-1,1]) for (const b of [-1,1]){
      const u=100+a*(23+lock),v=55+b*(26+lock);
      path([[u-a*8,v],[u,v],[u,v-b*8]],2);
    }
    box(78,54+24*sin(t*2),44,1,.6);
    box(7,89,154,1,.35);
  }
};
function draw() {
  p.clearRect(0,0,168,96);
  p.lineWidth = 1.25;
  scenes[options[current].dataset.art](time);
  screen.globalCompositeOperation = 'copy';
  screen.drawImage(buffer, 0, 0, output.width, output.height);
  screen.globalCompositeOperation = 'source-in';
  screen.fillRect(0, 0, output.width, output.height);
}
function choose(index) {
  const next = (index + options.length) % options.length;
  if (next === current) return;
  current = next;
  const selected = options[current];
  const { summary, tech, art } = selected.dataset;
  options.forEach(b=>b.setAttribute('aria-pressed',b===selected));
  $('#counter').textContent = String(current + 1).padStart(2,'0') + ' / ' + String(options.length).padStart(2,'0');
  $('#signal').textContent = selected.lastChild.textContent;
  $('#source-link').href = selected.nextElementSibling.href;
  $('#summary').textContent = summary;
  $('#languages').textContent = tech;
  $('#inspect').hidden = art !== 'shield';
  draw();
}
options.forEach((option,i) => {
  option.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') choose(i); });
  option.addEventListener('focus', () => choose(i));
  option.addEventListener('click', () => {
    choose(i);
    const rect = output.getBoundingClientRect();
    if (rect.top < $('header').offsetHeight - rect.height * .25) {
      $('.preview').scrollIntoView({block:'center'});
    }
  });
  option.addEventListener('keydown', e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    options[(i + options.length + (e.key === 'ArrowUp' ? -1 : 1)) % options.length].focus();
  });
});
$('#previous').onclick=()=>choose(current-1);
$('#next').onclick=()=>choose(current+1);
function tick(now) {
  if (now-last > 50) {
    time += Math.min(.1, (now-last)/1000);
    last=now;
    draw();
  }
  frame=requestAnimationFrame(tick);
}
function sync() {
  cancelAnimationFrame(frame);
  const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  if (accent !== color) {
    accent = color;
    const ink = dot.getContext('2d');
    ink.fillStyle = accent;
    ink.fillRect(0, 0, 4, 4);
    screen.fillStyle = screen.createPattern(dot, 'repeat');
  }
  if (!visible || document.hidden || document.body.classList.contains('rain-only')) return;
  draw();
  if (document.documentElement.dataset.paused!=='true') frame=requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(output);
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-paused']});
new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',sync);
sync();
