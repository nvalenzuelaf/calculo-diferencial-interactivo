(() => {
  const ink = '#173338', green = '#08746c', orange = '#d3973c', blue = '#497bb5', purple = '#9a629b';
  const fmt = n => Object.is(n, -0) ? '0.00' : Number(n).toFixed(2).replace(/^-0\.00$/, '0.00');
  const curve = x => 2.1 - 0.45*x - 0.16*x*x;
  const derivative = x => -0.45 - 0.32*x;
  const lineAt = (f, p, slope) => x => f(p) + slope*(x-p);
  const slope = (f,p,h) => (f(p+h)-f(p))/h;
  const sem = x => Math.sqrt(Math.max(0,1-x*x));

  // Every graph uses the same axis and coordinate system. The viewBox is responsive.
  function plot(svg, bounds, draw, { grid = true, equal = false } = {}) {
    const W=640,H=360, left=48,right=18,top=20,bottom=34;
    let [xmin,xmax,ymin,ymax] = bounds;
    const iw=W-left-right, ih=H-top-bottom;
    if(equal) {
      const centerX=(xmin+xmax)/2, centerY=(ymin+ymax)/2;
      const scale=Math.min(iw/(xmax-xmin),ih/(ymax-ymin));
      xmin=centerX-iw/(2*scale); xmax=centerX+iw/(2*scale);
      ymin=centerY-ih/(2*scale); ymax=centerY+ih/(2*scale);
    }
    const X=x=>left+(x-xmin)/(xmax-xmin)*iw;
    const Y=y=>top+(ymax-y)/(ymax-ymin)*ih;
    const clip=`clip-${svg.id}`;
    let content='';
    const num=n=>Number(n).toFixed(2);
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
    function segment(x1,y1,x2,y2,color=ink,width=2,dash='') {
      content+=`<line x1="${num(X(x1))}" y1="${num(Y(y1))}" x2="${num(X(x2))}" y2="${num(Y(y2))}" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`;
    }
    function fn(f,color=green,width=3,domain=[xmin,xmax],dash='') {
      const from=Math.max(xmin,domain[0]),to=Math.min(xmax,domain[1]);
      if(from>to) return;
      let path='',first=true;
      for(let i=0;i<=240;i++) {
        const x=from+(to-from)*i/240,y=f(x);
        if(!Number.isFinite(y)) { first=true;continue; }
        path+=`${first?'M':'L'}${num(X(x))} ${num(Y(y))} `; first=false;
      }
      content+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`;
    }
    function dot(x,y,color=ink,r=4.5) {
      content+=`<circle cx="${num(X(x))}" cy="${num(Y(y))}" r="${r}" fill="${color}" stroke="white" stroke-width="1"/>`;
    }
    function label(x,y,text,color=ink,dx=8,dy=-9) {
      const sx=Math.min(W-42,Math.max(left+3,X(x)+dx));
      const sy=Math.min(H-bottom-4,Math.max(top+13,Y(y)+dy));
      content+=`<text x="${num(sx)}" y="${num(sy)}" fill="${color}" font-size="13" paint-order="stroke" stroke="white" stroke-width="3" stroke-linejoin="round">${esc(text)}</text>`;
    }
    function rectangle(x1,y1,x2,y2,color=orange) {
      const x=Math.min(X(x1),X(x2)),y=Math.min(Y(y1),Y(y2));
      content+=`<rect x="${num(x)}" y="${num(y)}" width="${num(Math.abs(X(x2)-X(x1)))}" height="${num(Math.abs(Y(y2)-Y(y1)))}" fill="${color}" fill-opacity=".08" stroke="${color}" stroke-width="1.7"/>`;
    }
    function triangle(p,y,h,rise,color=orange) {
      content+=`<path d="M${num(X(p))} ${num(Y(y))} L${num(X(p+h))} ${num(Y(y))} L${num(X(p+h))} ${num(Y(y+rise))} Z" fill="${color}" fill-opacity=".16" stroke="${color}" stroke-width="1.5"/>`;
    }
    function tickStep(span) { const raw=span/5, pow=10**Math.floor(Math.log10(raw)); return [1,2,5,10].find(s=>s*pow>=raw)*pow; }
    const ticks=(min,max)=>{const step=tickStep(max-min);return Array.from({length:Math.max(0,Math.floor(max/step)-Math.ceil(min/step)+1)},(_,i)=>(Math.ceil(min/step)+i)*step);};
    const tickLabel=v=>Math.abs(v)<1e-9?'0':String(Number(v.toPrecision(4)));
    let axes='';
    if(grid) {
      for(const x of ticks(xmin,xmax)) axes+=`<line x1="${num(X(x))}" y1="${top}" x2="${num(X(x))}" y2="${H-bottom}" stroke="#e3eae7"/><text x="${num(X(x))}" y="${H-13}" text-anchor="middle" fill="#607675" font-size="12">${tickLabel(x)}</text>`;
      for(const y of ticks(ymin,ymax)) axes+=`<line x1="${left}" y1="${num(Y(y))}" x2="${W-right}" y2="${num(Y(y))}" stroke="#e3eae7"/><text x="${left-8}" y="${num(Y(y)+4)}" text-anchor="end" fill="#607675" font-size="12">${tickLabel(y)}</text>`;
    }
    if(ymin<=0&&ymax>=0) axes+=`<line x1="${left}" y1="${num(Y(0))}" x2="${W-right}" y2="${num(Y(0))}" stroke="#93aaa4" stroke-width="1.4"/>`;
    if(xmin<=0&&xmax>=0) axes+=`<line x1="${num(X(0))}" y1="${top}" x2="${num(X(0))}" y2="${H-bottom}" stroke="#93aaa4" stroke-width="1.4"/>`;
    draw({fn,segment,dot,label,rectangle,triangle,xmin,xmax,ymin,ymax});
    svg.innerHTML=`<defs><clipPath id="${clip}"><rect x="${left}" y="${top}" width="${iw}" height="${ih}"/></clipPath></defs><rect width="${W}" height="${H}" rx="10" fill="white"/>${axes}<g clip-path="url(#${clip})">${content}</g><rect x="${left}" y="${top}" width="${iw}" height="${ih}" fill="none" stroke="#d9e7e2"/>`;
  }

  const yellow='#c4a242';
  const fCrit=x=>x*x*x/3-x, dCrit=x=>x*x-1;
  const rational=x=>Math.abs(x)/(2+x*x*x);
  const dr=x=>x<0?(2*x*x*x-2)/(2+x*x*x)**2:x>0?(2-2*x*x*x)/(2+x*x*x)**2:NaN;
  const near=(x,y)=>Math.abs(x-y)<1e-8;
  const critPoints=[-1,0,1,1.5];
  function rationalGraph(v,plots,monotonicity=false) {
    const p=v.p, defined=p>-1&&p<1.5&&!near(p,0), color=defined?blue:orange;
    plot(plots[0],[-1.2,1.7,-.12,1.25],g=>{
      if(monotonicity){g.fn(rational,orange,3,[-1,0]);g.fn(rational,blue,3,[0,1]);g.fn(rational,orange,3,[1,1.5]);}
      else g.fn(rational,green,3,[-1,1.5]);
      critPoints.forEach(x=>{g.dot(x,rational(x),x===1?yellow:orange,5);g.label(x,rational(x),String(x),ink,5,-10);});
      g.segment(p,0,p,rational(p),blue,1,'5 4');g.dot(p,rational(p),color,5);
    });
    plot(plots[1],[-1.2,1.7,-5.5,1.2],g=>{
      g.fn(dr,blue,2.6,[-.99999,-.00001]);g.fn(dr,blue,2.6,[.00001,1.49999]);
      g.dot(1,0,yellow,5);
      if(defined){g.dot(p,dr(p),orange,5);g.segment(p,0,p,dr(p),orange,1,'5 4');}
    });
    const status=defined?(near(p,1)?'máximo local y derivada nula':dr(p)>0?'creciente':'decreciente'):(near(p,0)?'mínimo global, no derivable':'extremo del dominio, no derivable');
    return 'p = '+fmt(p)+' · f(p) = '+fmt(rational(p))+' · f′(p) = '+(defined?fmt(dr(p)):'no definida')+' · '+status+'.';
  }
  function sineGraph(v,plots,withDerivative) {
    const p=v.p, a=-2*Math.PI,b=2*Math.PI;
    plot(plots[0],[a-.15,b+.15,-1.4,1.4],g=>{
      const breaks=[a,-3*Math.PI/2,-Math.PI/2,Math.PI/2,3*Math.PI/2,b];
      for(let i=0;i<breaks.length-1;i++){
        const l=breaks[i],r=breaks[i+1],c=Math.cos((l+r)/2)>0?blue:orange;
        g.segment(l,0,r,0,c,5);
        if(withDerivative)g.fn(Math.cos,c,2.4,[l,r]);
        else g.fn(Math.sin,green,3,[l,r]);
        if(i>0)g.dot(l,0,c,4);
      }
      if(withDerivative){g.fn(Math.sin);g.dot(p,Math.cos(p),Math.cos(p)>=0?blue:orange,5);}
      g.dot(p,Math.sin(p),green,5);g.segment(p,-1.2,p,1.2,ink,1,'5 4');
    });
    const d=Math.cos(p),state=Math.abs(d)<.00001?'pendiente cero':d>0?'creciente':'decreciente';
    return 'x = '+fmt(p)+' rad · sen(x) = '+fmt(Math.sin(p))+' · cos(x) = '+fmt(d)+' · '+state+'.';
  }
  const renderers={
    fermat:(v,plots)=>{
      const {p,delta}=v,lo=Math.max(-2,p-delta),hi=Math.min(2,p+delta),f=fCrit,d=dCrit;
      const extrema=[[-2,yellow],[-1,orange],[1,yellow],[2,orange]];
      for(let i=0;i<2;i++)plot(plots[i],[-2.3,2.3,-1.5,i?3.6:1.5],g=>{
        g.fn(f,green,3,[-2,2]);extrema.forEach(([x,c])=>g.dot(x,f(x),c,5));
        g.segment(lo,f(p),hi,f(p),blue,2);g.dot(p,f(p),blue,5);g.label(p,f(p),'p');
        if(i){g.fn(d,orange,2.4,[-1.999,1.999]);g.dot(-1,0,orange);g.dot(1,0,orange);if(p>-2&&p<2)g.dot(p,d(p),blue,5);}
      });
      const status=near(p,-1)||near(p,1)?'extremo local interior; f′(p)=0':near(Math.abs(p),2)?'extremo del dominio; f′(p) no está definida':'p no es un extremo local';
      return 'p = '+fmt(p)+' · entorno relativo al dominio: ('+fmt(lo)+', '+fmt(hi)+') con extremos del dominio incluidos si corresponden · '+status+'.';
    },
    racional:(v,plots)=>rationalGraph(v,plots),
    tabla:(v,plots)=>rationalGraph(v,plots,true),
    cilindro:(v,plots)=>{
      const r=v.r,h=1000/(Math.PI*r*r),optimal=Math.cbrt(1000/(2*Math.PI)),area=x=>2*Math.PI*x*x+2000/x;
      const scale=Math.min(185/(h+2*r),103/(2*r),290/(2*Math.PI*r),185/(h+4*r));
      const R=r*scale,H=h*scale,L=2*Math.PI*r*scale,cy=75,center=135,netx=365-L/2;
      plots[0].innerHTML='<rect width="640" height="360" rx="10" fill="white"/>'+
       '<g stroke="#497bb5" fill="#497bb5" fill-opacity=".10" stroke-width="2">'+
       '<path d="M'+(center-R)+' '+cy+' v'+H+' a'+R+' '+Math.max(4,R*.26)+' 0 0 0 '+(2*R)+' 0 v-'+H+'"/>'+
       '<ellipse cx="'+center+'" cy="'+cy+'" rx="'+R+'" ry="'+Math.max(4,R*.26)+'"/>'+
       '<ellipse cx="'+center+'" cy="'+(cy+H)+'" rx="'+R+'" ry="'+Math.max(4,R*.26)+'" fill="none"/>'+
       '<rect x="'+netx+'" y="'+(cy+2*R)+'" width="'+L+'" height="'+H+'"/>'+
       '<circle cx="365" cy="'+(cy+R)+'" r="'+R+'"/><circle cx="365" cy="'+(cy+3*R+H)+'" r="'+R+'"/></g>'+
       '<g fill="#173338" font-size="15" text-anchor="middle"><text x="135" y="32">Cilindro</text><text x="365" y="32">Desarrollo plano</text><text x="135" y="325">r = '+fmt(r)+' cm · h = '+fmt(h)+' cm</text><text x="365" y="300">Ancho: 2πr = '+fmt(2*Math.PI*r)+' cm</text><text x="365" y="325">Dos tapas de radio r</text></g>';
      plot(plots[1],[1.5,10.5,450,1600],g=>{g.fn(area,green,3,[1.5,10.5]);g.dot(optimal,area(optimal),orange,5);g.label(optimal,area(optimal),'mínimo');g.dot(r,area(r),blue,5);g.segment(r,450,r,area(r),blue,1,'5 4');});
      return 'r = '+fmt(r)+' cm · h = '+fmt(h)+' cm · A = '+fmt(area(r))+' cm² · volumen = 1000 cm³. Radio óptimo: '+fmt(optimal)+' cm; h = '+fmt(2*optimal)+' cm.';
    },
    'valor-medio':(v,plots)=>{
      const {a,b}=v,f=x=>3.5-.42*(x-2)**2,m=(f(b)-f(a))/(b-a),xi=(a+b)/2;
      plot(plots[0],[-.4,4.4,-.2,4.6],g=>{g.fn(f);g.fn(lineAt(f,a,m),orange,2.5);g.fn(lineAt(f,xi,m),blue,2.5);for(const [x,c,label] of [[a,orange,'a'],[b,orange,'b'],[xi,blue,'ξ']]){g.dot(x,f(x),c,5);g.segment(x,0,x,f(x),c,1,'5 4');g.label(x,0,label,c,5,16);}});
      return 'ξ = '+fmt(xi)+' · pendiente secante = '+fmt(m)+' · tangente f′(ξ) = '+fmt(-.84*(xi-2))+'. Las rectas son paralelas.';
    },
    seno:(v,plots)=>sineGraph(v,plots,false),
    'seno-derivada':(v,plots)=>sineGraph(v,plots,true),
    sinc:(v,plots)=>{
      const p=v.p,f=x=>Math.abs(x)<1e-8?1:Math.sin(x)/x,d=x=>Math.abs(x)<1e-8?0:(x*Math.cos(x)-Math.sin(x))/(x*x);
      plot(plots[0],[-5.5,5.5,-.4,1.2],g=>{g.fn(f);g.dot(p,f(p),green);g.dot(0,1,orange);});
      plot(plots[1],[-5.5,5.5,-.6,.6],g=>{g.fn(d,blue);g.dot(p,d(p),blue);g.dot(0,0,orange);});
      return 'x = '+fmt(p)+' · f(x) = '+fmt(f(p))+' · f′(x) = '+fmt(d(p))+'.';
    }
  };
  function mount() {
    document.querySelectorAll('.interactive-figure[data-figure]').forEach(figure=>{
      const inputs=[...figure.querySelectorAll('input[data-parameter]')],plots=[...figure.querySelectorAll('svg')];
      const initial=inputs.map(input=>input.value);
      const update=()=>{
        const values=Object.fromEntries(inputs.map(input=>[input.dataset.parameter,Number(input.value)]));
        for(const input of inputs)figure.querySelector('output[for="'+input.id+'"]').value=fmt(Number(input.value));
        figure.querySelector('.figure-result').textContent=renderers[figure.dataset.figure](values,plots);
      };
      inputs.forEach(input=>input.addEventListener('input',update));
      figure.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{
        const [key,value]=button.dataset.preset.split(':');const input=inputs.find(item=>item.dataset.parameter===key);if(input)input.value=value;update();
      }));
      figure.querySelector('[data-reset]').addEventListener('click',()=>{inputs.forEach((input,index)=>input.value=initial[index]);update();});
      update();
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
