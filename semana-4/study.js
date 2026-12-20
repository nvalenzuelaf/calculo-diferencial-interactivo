(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const section = $('generador');
  const math = body => '<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline"><mrow>' + body + '</mrow></math>';
  const display = body => '<div class="practice-display">' + math(body) + '</div>';
  const i = name => '<mi>' + name + '</mi>';
  const n = value => '<mn>' + String(value).replace('-', '−') + '</mn>';
  const op = value => '<mo>' + value + '</mo>';
  const row = (...parts) => '<mrow>' + parts.join('') + '</mrow>';
  const frac = (a,b) => '<mfrac>' + row(a) + row(b) + '</mfrac>';
  const pow = (a,b) => '<msup>' + row(a) + row(b) + '</msup>';
  const group = a => row(op('('),a,op(')'));
  const fn = (name,arg) => row('<mi mathvariant="normal">'+name+'</mi>',group(arg));
  const equal = (a,b) => row(a,op('='),b);
  const plus = (a,b) => row(a,op('+'),b);
  const minus = (a,b) => row(a,op('−'),b);
  const times = (a,b) => row(a,op('·'),b);
  const x = i('x'), h = i('h'), p = i('p'), u = i('u');
  const zero = n(0), one = n(1);
  const derivative = (name,arg) => row(pow(i(name),op('′')),group(arg));
  const func = (name,arg) => row(i(name),group(arg));
  const lim = (variable,destination,expression) => row('<munder>'+op('lim')+row(variable,op('→'),destination)+'</munder>',expression);
  const root = a => '<msqrt>'+row(a)+'</msqrt>';
  const supX = m => pow(x,n(m));
  const coeff = (a,b) => a===1?b:a===-1?row(op('−'),b):row(n(a),b);
  const axb = (a,b) => b===0?coeff(a,x):b>0?plus(coeff(a,x),n(b)):minus(coeff(a,x),n(-b));
  const quad = (a,b,c) => {
    const terms = b===0?coeff(a,supX(2)):b>0?plus(coeff(a,supX(2)),coeff(b,x)):minus(coeff(a,supX(2)),coeff(-b,x));
    return c===0?terms:c>0?plus(terms,n(c)):minus(terms,n(-c));
  };
  function gcd(a,b){ a=Math.abs(a);b=Math.abs(b);while(b){const r=a%b;a=b;b=r;}return a||1; }
  function rational(num,den=1) {
    if(den<0){num=-num;den=-den;}
    const d=gcd(num,den);num/=d;den/=d;
    return den===1?n(num):num<0?row(op('−'),frac(n(-num),n(den))):frac(n(num),n(den));
  }
  const answer = (num,den=1) => ({type:'number',num,den});
  const choice = (options,correct) => ({type:'choice',options,correct});

  const concepts = {
    definicion:{title:'Función derivada',ref:'Definición 4.1',description:'La derivada es una nueva función cuyo dominio reúne los puntos donde existe la derivada de la función original.',formula:equal(derivative('f',x),lim(h,zero,frac(minus(func('f',plus(x,h)),func('f',x)),h))),anchor:'s1',topic:'definition'},
    extremos:{title:'Extremos locales y globales',ref:'Definición 4.2 · Corolario 4.5',description:'Un extremo local compara valores en un entorno relativo al dominio. En un intervalo cerrado, los extremos globales se buscan entre los puntos críticos.',formula:row(func('f',p),op('≥'),func('f',x)),anchor:'concept-4-2',topic:'optimization'},
    fermat:{title:'Teorema de Fermat',ref:'Teorema 4.3',description:'Si un punto interior es un extremo local y f es derivable allí, la derivada se anula.',formula:equal(derivative('f',p),zero),anchor:'concept-4-3',topic:'definition'},
    criticos:{title:'Puntos críticos',ref:'Definición 4.4',description:'Incluyen los ceros de la derivada y puntos del dominio donde no existe. Compara todos los candidatos.',formula:row(derivative('f',p),op('='),zero,op('∨'),'<mtext>f′(p) no existe</mtext>'),anchor:'concept-4-4',topic:'definition'},
    optimizacion:{title:'Optimización',ref:'Ejemplo 4.7',description:'Expresa la magnitud que deseas extremar como función de una variable, identifica el dominio, los puntos críticos y comprueba el carácter global.',formula:equal(func('A',i('r')),plus(row(n(2),i('π'),pow(i('r'),n(2))),frac(row(n(2),'<msub><mi>V</mi><mn>0</mn></msub>'),i('r')))),anchor:'concept-4-7',topic:'optimization'},
    cauchy:{title:'Valor medio de Cauchy',ref:'Teorema 4.8',description:'Para dos funciones continuas en [a,b] y derivables en (a,b), sus variaciones y derivadas satisfacen una igualdad en un punto interior común.',formula:row(group(minus(func('f',i('b')),func('f',i('a')))),derivative('g',i('ξ')),op('='),group(minus(func('g',i('b')),func('g',i('a')))),derivative('f',i('ξ'))),anchor:'concept-4-8',topic:'mean'},
    valor:{title:'Teorema del valor medio',ref:'Corolario 4.9',description:'Existe una tangente paralela a la secante entre los extremos, bajo continuidad y derivabilidad.',formula:equal(derivative('f',i('ξ')),frac(minus(func('f',i('b')),func('f',i('a'))),minus(i('b'),i('a')))),anchor:'concept-4-9',topic:'mean'},
    constante:{title:'Derivada nula en un intervalo',ref:'Corolario 4.10',description:'Si la derivada es cero en todo el interior y f es continua en un intervalo, f es constante.',formula:row(derivative('f',x),op('='),zero,op('⇒'),'<mtext>f es constante</mtext>'),anchor:'concept-4-10',topic:'mean'},
    hopital:{title:'Regla de l’Hôpital',ref:'Corolarios 4.12 y 4.13',description:'Para las formas 0/0 e ∞/∞, verifica todas las hipótesis antes de reemplazar el cociente de funciones por el cociente de derivadas.',formula:row(lim(x,p,frac(func('f',x),func('g',x))),op('='),lim(x,p,frac(derivative('f',x),derivative('g',x)))),anchor:'concept-4-12',topic:'hopital'},
    monotonia:{title:'Signo de la derivada y monotonía',ref:'Teoremas 4.16 y 4.17',description:'En un intervalo, el signo de f′ permite determinar crecimiento y decrecimiento. Los recíprocos válidos usan desigualdades no estrictas.',formula:row(derivative('f',x),op('≥'),zero,op('⇒'),'<mtext>f creciente</mtext>'),anchor:'concept-4-16',topic:'monotonicity'},
    tabla:{title:'Tabla de signos',ref:'Ejemplo 4.19',description:'Divide el intervalo en tramos usando todos los puntos críticos. Indica el signo de la derivada, las flechas y los valores de f.',formula:row(op('+'),op('↗'),op(','),op('−'),op('↘')),anchor:'concept-4-19',topic:'monotonicity'}
  };
  function selectConcept(key) {
    const concept = concepts[key];
    if (!concept) return;
    document.querySelectorAll('[data-concept]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.concept===key)));
    $('map-reference').textContent = concept.ref;
    $('map-node-title').textContent = concept.title;
    $('map-description').textContent = concept.description;
    $('map-formula').innerHTML = math(concept.formula);
    $('map-section-link').href = '#' + concept.anchor;
    $('map-practice-link').dataset.topic = concept.topic;
  }
  document.querySelectorAll('[data-concept]').forEach(button=>button.addEventListener('click',()=>selectConcept(button.dataset.concept)));
  selectConcept('definicion');
  const topics = {
    definition:'Función derivada y puntos críticos',optimization:'Optimización',mean:'Teoremas del valor medio',hopital:'Regla de l’Hôpital',monotonicity:'Monotonía'
  };
  const levels = {1:'Inicial',2:'Intermedia',3:'Desafío'};
  function random(seed) {
    let state=seed>>>0;
    return (min,max)=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return min+Math.floor(state/4294967296*(max-min+1));
    };
  }
  const seedNew = ()=>globalThis.crypto?.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*4294967296);
  const problem = (title,prompt,formula,result,hints,solution,feedback='')=>({title,prompt,formula,result,hints,solution,feedback});
  const families = [
    {id:'domain-closed',topic:'definition',level:1,make:r=>{
      const a=r(-8,-1),b=r(1,8),k=r(2,5),p=r(a+1,b-1);
      return problem('Dominio y valor de la derivada','Sea f(x)='+k+'x² con dominio ['+a+','+b+']. Calcula f′('+p+').',equal(func('f',x),coeff(k,supX(2))),answer(2*k*p),
        ['El dominio de la derivada es ('+a+','+b+').','Deriva el polinomio, f′(x)='+2*k+'x.'],
        'El punto pertenece al interior y f′('+p+') = '+(2*k*p)+'.');
    }},
    {id:'critical-vertex',topic:'definition',level:2,make:r=>{
      const a=r(1,5),k=r(-5,5),c=r(-8,8),b=-2*a*k;
      return problem('Punto estacionario','Encuentra la abscisa del único punto crítico de f en ℝ.',equal(func('f',x),quad(a,b,c)),answer(k),
        ['La función es derivable en todo ℝ.','Resuelve f′(x)='+2*a+'x + ('+b+')=0.'],
        'Como f′(x)='+2*a+'(x−('+k+')), el punto crítico es x='+k+'.');
    }},
    {id:'critical-corner',topic:'definition',level:3,make:r=>{
      const a=r(-4,-1),b=r(1,4),k=r(1,6);
      return problem('Candidatos con esquinas y extremos','Sea f(x)='+k+'|x| en ['+a+','+b+']. ¿Cuántos puntos críticos tiene según la definición del apunte?',equal(func('f',x),row(n(k),op('|'),x,op('|'))),answer(3),
        ['La derivada no se anula en ninguna rama.','En el origen hay una esquina. Incluye los extremos del dominio.'],
        'Los tres puntos críticos son '+a+', 0 y '+b+'.');
    }},
    {id:'opt-rectangle',topic:'optimization',level:1,make:r=>{
      const a=r(3,12),P=4*a;
      return problem('Rectángulo de área máxima','Un rectángulo tiene perímetro '+P+'. ¿Qué ancho maximiza el área?',equal(func('A',x),row(x,group(minus(n(2*a),x)))),answer(a),
        ['La otra dimensión es '+2*a+'−x.','La derivada del área es '+2*a+'−2x.'],
        'La derivada se anula en x='+a+', es positiva antes y negativa después: el rectángulo óptimo es un cuadrado.');
    }},
    {id:'opt-closed',topic:'optimization',level:2,make:r=>{
      const a=r(1,5),b=r(1,5),c=r(0,8),l=-a,u=b;
      return problem('Comparación de extremos','Determina el máximo global de f en ['+l+','+u+'].',equal(func('f',x),plus(supX(2),n(c))),answer(Math.max(a*a,b*b)+c),
        ['Los candidatos son '+l+', 0 y '+u+'.','Evalúa la función en los tres puntos.'],
        'Los valores son '+(a*a+c)+', '+c+' y '+(b*b+c)+'. El máximo es '+(Math.max(a*a,b*b)+c)+'.');
    }},
    {id:'opt-cylinder',topic:'optimization',level:3,make:r=>{
      const k=r(2,8);
      return problem('Cilindro óptimo','Una lata cerrada tiene volumen fijo '+(2*k**3)+'π cm³. Determina el radio que minimiza el área.',equal(i('V'),row(n(2*k**3),i('π'))),answer(k),
        ['A(r)=2πr²+2V/r.','Iguala 4πr³−2V a cero.'],
        'Se obtiene r³='+k**3+', por lo que r='+k+' cm. La derivada es negativa antes de ese radio y positiva después.');
    }},
    {id:'mean-slope',topic:'mean',level:1,make:r=>{
      const a=r(-5,2),b=a+r(2,7),k=r(1,5),c=r(-5,5);
      return problem('Pendiente secante','Calcula la pendiente media de f(x)='+k+'x² + ('+c+') en ['+a+','+b+'].',equal(func('f',x),quad(k,0,c)),answer(k*(a+b)),
        ['Aplica (f(b)−f(a))/(b−a).','Factoriza b²−a².'],
        'La pendiente es '+k+'('+a+'+'+b+')='+k*(a+b)+'.');
    }},
    {id:'mean-xi',topic:'mean',level:2,make:r=>{
      const a=r(-4,3),b=a+r(2,8),k=r(1,5),c=r(-6,6);
      return problem('Punto del valor medio','Encuentra ξ en ('+a+','+b+') para f en el intervalo cerrado correspondiente.',equal(func('f',x),quad(k,c,0)),answer(a+b,2),
        ['La secante tiene pendiente '+(k*(a+b)+c)+'.','Iguala f′(ξ)='+2*k+'ξ + ('+c+') con esa pendiente.'],
        'El punto medio ξ=('+a+'+'+b+')/2 vale '+(a+b)/2+' y pertenece al intervalo abierto.');
    }},
    {id:'mean-cauchy',topic:'mean',level:3,make:r=>{
      const a=r(1,4),b=a+r(2,5),F=b*b-a*a,G=b**3-a**3;
      return problem('Valor medio de Cauchy','Para f(x)=x² y g(x)=x³ en ['+a+','+b+'], calcula ξ según Cauchy.',row(equal(func('f',x),supX(2)),op(','),equal(func('g',x),supX(3))),answer(2*G,3*F),
        ['Calcula f(b)−f(a)='+F+' y g(b)−g(a)='+G+'.','Resuelve '+3*F+'ξ²='+2*G+'ξ y recuerda que ξ>0.'],
        'ξ=2(g(b)−g(a))/(3(f(b)−f(a)))='+math(rational(2*G,3*F))+'. El punto es interior por el teorema.');
    }},
    {id:'hopital-exp',topic:'hopital',level:1,make:r=>{
      const a=r(1,9),b=r(1,8);
      return problem('Forma 0/0','Calcula el límite.',lim(x,zero,frac(minus(fn('exp',coeff(a,x)),one),coeff(b,x))),answer(a,b),
        ['Numerador y denominador tienden a cero.','La derivada del numerador es '+a+'e^('+a+'x), la del denominador es '+b+'.'],
        'Por l’Hôpital, el límite es '+math(rational(a,b))+'.');
    }},
    {id:'hopital-infty',topic:'hopital',level:2,make:r=>{
      const a=r(1,9),b=r(1,9),c=r(0,8);
      return problem('Forma infinita sobre infinita','Calcula el límite cuando x tiende a +∞.',lim(x,op('+∞'),frac(quad(a,0,c),quad(b,1,0))),answer(a,b),
        ['En una cola suficientemente grande ambas funciones son positivas y divergen.','Tras derivar una vez, aún hay ∞/∞; deriva otra vez.'],
        'El cociente de las segundas derivadas es '+math(rational(a,b))+'. Las derivadas de los denominadores son no nulas para x>0.');
    }},
    {id:'hopital-repeat',topic:'hopital',level:3,make:r=>{
      const a=r(2,9),b=r(1,5);
      return problem('Aplicación iterada','Calcula el límite verificando la forma en cada paso.',lim(x,zero,frac(minus(one,fn('cos',coeff(a,x))),coeff(b,supX(2)))),answer(a*a,2*b),
        ['Es 0/0. Deriva numerador y denominador.','Queda '+a+' sen('+a+'x)/('+2*b+'x), todavía 0/0.'],
        'Se aplica la regla nuevamente y el cociente se convierte en '+a*a+' cos('+a+'x)/'+2*b+', cuyo límite es '+math(rational(a*a,2*b))+'.');
    }},
    {id:'monotone-sign',topic:'monotonicity',level:1,make:r=>{
      const a=r(1,7),p=r(1,5),sign=r(0,1)?1:-1;
      return problem('Signo de la derivada','¿Cuál es el signo de f′('+p+')? Responde 1 si es positivo o −1 si es negativo.',equal(func('f',x),coeff(sign*a,supX(2))),answer(sign),
        ['Responde con 1 si es positiva y −1 si es negativa.','f′(x)='+2*sign*a+'x.'],
        'En el punto positivo dado, la derivada tiene signo '+(sign>0?'positivo (1)':'negativo (−1)')+'.');
    }},
    {id:'monotone-cubic',topic:'monotonicity',level:2,make:r=>{
      const a=r(1,5);
      return problem('Intervalos de monotonía','Para f(x)=x³−'+3*a*a+'x, ¿cuál es la abscisa positiva donde cambia el signo de f′?',equal(func('f',x),minus(supX(3),coeff(3*a*a,x))),answer(a),
        ['f′(x)=3x²−'+3*a*a+'.','Resuelve x²='+a*a+'. El punto positivo es una de las raíces.'],
        'f′(x)=3(x−'+a+')(x+'+a+'); crece fuera de [−'+a+','+a+'] y decrece en el interior.');
    }},
    {id:'monotone-global',topic:'monotonicity',level:3,make:r=>{
      const a=r(1,4),c=r(0,7),b=2*a;
      return problem('Signos y extremo absoluto','En ['+(-b)+','+b+'], calcula el valor mínimo global de f.',equal(func('f',x),plus(minus(supX(4),coeff(2*a*a,supX(2))),n(c))),answer(c-a**4),
        ['Factoriza f′(x)=4x(x²−'+a*a+').','Los mínimos locales ocurren en x=±'+a+'. Compara además los extremos del intervalo.'],
        'f(±'+a+')='+c+'−'+a**4+'='+ (c-a**4)+'. La derivada cambia de negativa a positiva en ambos puntos y f(0) y los valores extremos son mayores.');
    }}
  ];
  let state, exercise;
  const stats = {solved:0,tried:0,streak:0};
  const form = $('generator-form');
  const safeInteger=(value,max)=>Number.isInteger(value)&&value>=0&&value<=max?value:0;
  function parseNumber(value) {
    const clean=value.trim().replaceAll('−','-').replaceAll(',','.');
    const token='[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)';
    if (new RegExp('^'+token+'$').test(clean)) return Number(clean);
    const parts=clean.match(new RegExp('^('+token+')\\s*/\\s*('+token+')$'));
    return parts&&Number(parts[2])!==0 ? Number(parts[1])/Number(parts[2]) : NaN;
  }
  function notifyChange() {
    section.dispatchEvent(new Event('practicechange',{bubbles:true}));
  }
  function renderStats() {
    $('generator-solved').textContent=String(stats.solved);
    $('generator-tried').textContent=String(stats.tried);
    $('generator-streak').textContent=String(stats.streak);
  }
  function create(topic=$('generator-topic').value,level=Number($('generator-level').value)) {
    const eligible=families.filter(family=>(topic==='mixed'||family.topic===topic)&&family.level===level);
    if (!eligible.length) return;
    let seed=seedNew();
    let candidates=eligible;
    if (eligible.length>1&&state) candidates=eligible.filter(family=>family.id!==state.family);
    const family=candidates[random(seed ^ 0x9e3779b9)(0,candidates.length-1)];
    let next=family.make(random(seed));
    for(let attempts=0;exercise&&next.formula===exercise.formula&&next.prompt===exercise.prompt&&attempts<8;attempts++){
      seed=seedNew();next=family.make(random(seed));
    }
    state={family:family.id,seed,topic,level,value:'',work:'',hints:0,solution:false,attempted:false,solved:false,feedback:''};
    exercise=next;
    render();
    section.dispatchEvent(new Event('practiceexercisechange',{bubbles:true}));
    notifyChange();
  }
  function setFeedback(status, content) {
    const element=$('generator-feedback');
    element.dataset.state=status;
    element.textContent=content;
    element.hidden=!status;
  }
  function renderFeedback() {
    const message=state.feedback==='correct'?'¡Correcto! Revisa el desarrollo para confirmar tu razonamiento.':
      state.feedback==='incorrect'?(exercise.feedback||'Revisa el cálculo. Puedes revelar una pista e intentarlo de nuevo.'):
      state.feedback==='neutral'?(exercise.result.type==='number'?'Escribe un número o una fracción válida.':'Selecciona una alternativa.'):'';
    setFeedback(state.feedback,message);
  }
  function renderHints() {
    $('generator-hints').innerHTML=exercise.hints.slice(0,state.hints).map(hint=>'<li>'+hint+'</li>').join('');
    $('generator-hints').hidden=state.hints===0;
    $('generator-hint').disabled=state.hints>=exercise.hints.length;
    $('generator-hint').textContent=state.hints>=exercise.hints.length?'Todas las pistas visibles':state.hints===0?'Ver primera pista':'Ver pista '+(state.hints+1)+' de '+exercise.hints.length;
  }
  function renderSolution() {
    $('generator-explanation').innerHTML='<h4>Solución desarrollada</h4><div>'+exercise.solution+'</div>';
    $('generator-explanation').hidden=!state.solution;
    $('generator-solution').textContent=state.solution?'Ocultar solución':'Ver solución';
  }
  function render() {
    const family=families.find(item=>item.id===state.family);
    $('generator-topic').value=state.topic;
    $('generator-level').value=String(state.level);
    $('generator-tag').textContent=topics[family.topic];
    $('generator-difficulty').textContent=levels[state.level];
    $('generator-problem-title').textContent=exercise.title;
    $('generator-statement').innerHTML='<p>'+exercise.prompt+'</p>'+display(exercise.formula);
    $('generator-work').value=state.work;
    const result=exercise.result;
    if (result.type==='number') {
      $('generator-answer').innerHTML='<div class="generator-number"><label for="generator-value">Tu respuesta</label><input id="generator-value" name="answer" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej.: −3/4"><small>Admite números, decimales y fracciones. Redondea a cuatro decimales si es necesario.</small></div>';
      $('generator-value').value=state.value;
    } else {
      $('generator-answer').innerHTML='<div class="generator-options">'+result.options.map((option,index)=>'<label><input type="radio" name="generated-answer" value="'+index+'"><span>'+option+'</span></label>').join('')+'</div>';
      $('generator-answer').querySelectorAll('input').forEach(radio=>radio.checked=radio.value===state.value);
    }
    renderHints();
    renderSolution();
    renderFeedback();
    renderStats();
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const result=exercise.result;
    let value,correct;
    if (result.type==='number') {
      state.value=$('generator-value').value;
      value=parseNumber(state.value);
      correct=Math.abs(value-result.num/result.den)<=.000055+1e-12;
    } else {
      state.value=$('generator-answer').querySelector('input:checked')?.value??'';
      value=state.value===''?NaN:Number(state.value);
      correct=value===result.correct;
    }
    if (!Number.isFinite(value)) {
      state.feedback='neutral';
      renderFeedback(); notifyChange(); return;
    }
    if(!state.attempted){state.attempted=true;stats.tried++;}
    if (correct&&!state.solved) {state.solved=true;stats.solved++;stats.streak++;}
    if (!correct&&!state.solved) stats.streak=0;
    state.feedback=correct?'correct':'incorrect';
    renderFeedback(); renderStats();notifyChange();
  });
  $('generator-answer').addEventListener('input',event=>{
    state.value=event.target.value;
    state.feedback='';
    renderFeedback();
    notifyChange();
  });
  $('generator-work').addEventListener('input',event=>{state.work=event.target.value;notifyChange();});
  $('generator-hint').addEventListener('click',()=>{
    state.hints=Math.min(exercise.hints.length,state.hints+1);renderHints();notifyChange();
  });
  $('generator-solution').addEventListener('click',()=>{
    state.solution=!state.solution;renderSolution();notifyChange();
  });
  $('generator-new').addEventListener('click',()=>create());
  $('generator-topic').addEventListener('change',()=>create());
  $('generator-level').addEventListener('change',()=>create());
  $('map-practice-link').addEventListener('click',event=>{
    const topic=event.currentTarget.dataset.topic;
    if(topic in topics){$('generator-topic').value=topic;create(topic,Number($('generator-level').value));}
  });

  window.week4Practice = {
    capture:()=>({...state, stats:{...stats}}),
    reset:()=>{
      stats.solved=0;stats.tried=0;stats.streak=0;
      create('mixed',1);
    },
    restore:saved=>{
      if(!saved||typeof saved!=='object')return;
      const family=families.find(item=>item.id===saved.family);
      if(!family||!Number.isInteger(saved.seed)||saved.seed<0||saved.seed>4294967295)return;
      const topic=(saved.topic==='mixed'||saved.topic===family.topic)?saved.topic:family.topic;
      exercise=family.make(random(saved.seed));
      const value=typeof saved.value==='string'?saved.value.slice(0,100):'';
      const validResult=exercise.result.type==='number'?parseNumber(value):value===''?NaN:Number(value);
      const correct=exercise.result.type==='number'?Math.abs(validResult-exercise.result.num/exercise.result.den)<=.000055+1e-12:validResult===exercise.result.correct;
      const feedback=saved.feedback==='correct'&&correct?'correct':saved.feedback==='incorrect'&&Number.isFinite(validResult)&&!correct?'incorrect':saved.feedback==='neutral'?'neutral':'';
      state={family:family.id,seed:saved.seed,topic,level:family.level,value,work:typeof saved.work==='string'?saved.work.slice(0,12000):'',hints:Math.min(exercise.hints.length,safeInteger(saved.hints,exercise.hints.length)),solution:Boolean(saved.solution),attempted:Boolean(saved.attempted),solved:Boolean(saved.solved),feedback};
      stats.tried=safeInteger(saved.stats?.tried,1000000);
      stats.solved=Math.min(stats.tried,safeInteger(saved.stats?.solved,1000000));
      stats.streak=Math.min(stats.solved,safeInteger(saved.stats?.streak,1000000));
      render();
    }
  };
  create();
})();
