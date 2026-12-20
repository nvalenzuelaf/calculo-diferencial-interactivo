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
    definicion:{title:'Derivada en un punto',ref:'Definición 3.1 · Observación 3.3',description:'La derivada es el límite finito de las pendientes secantes cuando el otro punto se acerca a p. El punto debe ser interior al dominio.',formula:equal(derivative('f',p),lim(h,zero,frac(minus(func('f',plus(p,h)),func('f',p)),h))),anchor:'s1',topic:'definition'},
    continuidad:{title:'Derivabilidad y continuidad',ref:'Proposición 3.6',description:'La derivabilidad en p garantiza continuidad en ese punto. El valor absoluto en cero muestra que la continuidad sola no garantiza derivabilidad.',formula:row(i('f'),op(' '),'<mtext>derivable en</mtext>',p,op('⇒'),i('f'),'<mtext> continua en </mtext>',p),anchor:'s2',topic:'continuity'},
    local:{title:'La derivada es local',ref:'Proposición 3.8',description:'Reducir el dominio a un conjunto que contiene un entorno de p conserva la derivabilidad y el valor de la derivada. Solo importa el comportamiento cerca de p.',formula:row(derivative('f',p),op('='),pow(group(row(i('f'),op('|'),i('B'))),op('′')),group(p)),anchor:'s3',topic:'definition'},
    tasa:{title:'Tasa de cambio instantánea',ref:'Sección 3.2.1',description:'La variación dividida por el desplazamiento es una tasa media. El límite al reducir el desplazamiento mide la tasa instantánea, por ejemplo la velocidad.',formula:equal(derivative('f',p),lim(h,zero,frac(minus(func('f',plus(p,h)),func('f',p)),h))),anchor:'s5',topic:'geometry'},
    tangente:{title:'Pendiente de la recta tangente',ref:'Sección 3.2.2',description:'Las rectas secantes tienden a una recta tangente. Su pendiente es f′(p) y pasa por (p,f(p)).',formula:equal(func('L',x),plus(func('f',p),row(derivative('f',p),group(minus(x,p))))),anchor:'s6',topic:'geometry'},
    afin:{title:'Mejor aproximación afín',ref:'Sección 3.2.3',description:'La pendiente de la tangente es la única que hace que el resto de la aproximación, dividido por el desplazamiento, tienda a cero.',formula:row(equal(func('L',x),plus(func('f',p),row(derivative('f',p),group(minus(x,p))))),op(','),equal(lim(h,zero,frac(func('R',plus(p,h)),h)),zero)),anchor:'s7',topic:'geometry'},
    linealidad:{title:'Linealidad',ref:'Proposición 3.13',description:'Las sumas de funciones derivables y los múltiplos constantes son derivables. La derivada respeta ambas operaciones.',formula:equal(row(pow(group(plus(i('f'),i('g'))),op('′')),group(p)),plus(derivative('f',p),derivative('g',p))),anchor:'regla-linealidad',topic:'rules'},
    producto:{title:'Regla del producto',ref:'Proposición 3.14',description:'En el producto, el cambio de cada factor contribuye multiplicado por el valor del otro factor. Ambos deben ser derivables en p.',formula:equal(row(pow(group(row(i('f'),i('g'))),op('′')),group(p)),plus(row(derivative('f',p),func('g',p)),row(func('f',p),derivative('g',p)))),anchor:'regla-producto',topic:'rules'},
    cociente:{title:'Regla del cociente',ref:'Proposición 3.15',description:'Se aplica cuando ambas funciones son derivables en p y el denominador g(p) no es cero.',formula:equal(row(pow(group(frac(i('f'),i('g'))),op('′')),group(p)),frac(minus(row(derivative('f',p),func('g',p)),row(func('f',p),derivative('g',p))),pow(func('g',p),n(2)))),anchor:'regla-cociente',topic:'rules'},
    cadena:{title:'Regla de la cadena',ref:'Proposición 3.16',description:'Para la composición g∘f, deriva la exterior en f(p) y multiplica por la derivada de la interior en p.',formula:equal(row(pow(group(row(i('g'),op('∘'),i('f'))),op('′')),group(p)),row(derivative('g',func('f',p)),derivative('f',p))),anchor:'regla-cadena',topic:'chain'},
    inversa:{title:'Derivada de la función inversa',ref:'Proposición 3.18',description:'Para una biyección continua entre intervalos abiertos, si f es derivable en p y f′(p)≠0, la inversa es derivable en f(p). Las pendientes son recíprocas.',formula:equal(row(pow(group(pow(i('f'),n(-1))),op('′')),group(func('f',p))),frac(one,derivative('f',p))),anchor:'regla-inversa',topic:'inverse'},
    comunes:{title:'Derivadas comunes',ref:'Apéndice',description:'Las fórmulas de las funciones elementales y sus dominios son los ingredientes de las reglas de cálculo. Explora las gráficas para asociar una función con su derivada.',formula:row(equal(derivative('exp',x),fn('exp',x)),op(','),equal(derivative('sen',x),fn('cos',x))),anchor:'s11',topic:'common'}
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
  const conceptsByTitle = {'Linealidad de la derivada':'regla-linealidad','Regla del producto':'regla-producto','Regla del cociente':'regla-cociente','Regla de la cadena':'regla-cadena','Derivada de la función inversa':'regla-inversa'};
  document.querySelectorAll('article h4').forEach(heading => {
    for (const [name,id] of Object.entries(conceptsByTitle)) if (heading.textContent.includes('Proposición') && heading.textContent.includes(name)) heading.id=id;
  });
  document.querySelectorAll('[data-concept]').forEach(button=>button.addEventListener('click',()=>selectConcept(button.dataset.concept)));
  selectConcept('definicion');

  // Each family generates a new mathematical instance deterministically from a
  // seed, so the saved session can reconstruct the exact exercise and solution.
  const topics = {
    definition:'Definición',continuity:'Derivabilidad y continuidad',geometry:'Interpretaciones',rules:'Reglas de cálculo',chain:'Regla de la cadena',inverse:'Función inversa',common:'Derivadas comunes'
  };
  const levels = {1:'Inicial',2:'Intermedia',3:'Desafío'};
  const kinds = {polynomial:'Polinómicas',rational:'Racionales',radical:'Radicales',trig:'Trigonométricas e hiperbólicas',exponential:'Exponenciales',logarithmic:'Logarítmicas',piecewise:'Valor absoluto y por tramos',mixed:'Compuestas y mixtas'};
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
    {id:'definition-quadratic',topic:'definition',level:1,kind:'polynomial',make:r=>{
      const a=r(1,5),b=r(-5,5),c=r(-6,6),p0=r(-3,3),value=2*a*p0+b;
      return problem('Cociente incremental de un polinomio','Calcula '+math(derivative('f',n(p0)))+' usando la definición de derivada.',equal(func('f',x),quad(a,b,c)),answer(value),
        ['Escribe el cociente '+math(frac(minus(func('f',plus(n(p0),h)),func('f',n(p0))),h))+'.',
         'Expande el cuadrado y cancela los términos constantes. El cociente se simplifica a '+math(plus(n(value),coeff(a,h)))+'.'],
        'Para h≠0, el cociente incremental es '+math(plus(n(value),coeff(a,h)))+'. Su límite cuando h→0 es '+math(n(value))+'.');
    }},
    {id:'definition-reciprocal',topic:'definition',level:2,kind:'rational',make:r=>{
      const a=r(1,7),b=r(1,5),p0=r(1,5),d=p0+b;
      return problem('Definición y fracciones','Calcula '+math(derivative('f',n(p0)))+' a partir del límite del cociente incremental.',equal(func('f',x),frac(n(a),plus(x,n(b)))),answer(-a,d*d),
        ['Reduce la diferencia a un denominador común antes de dividir por h.',
         'El numerador de la diferencia es '+math(coeff(-a,h))+'; cancela h en el cociente incremental.'],
        'Para h≠0 suficientemente pequeño, obtenemos '+math(frac(n(-a),row(group(plus(n(d),h)),n(d))))+'. Al hacer h→0 se obtiene '+math(rational(-a,d*d))+'.');
    }},
    {id:'definition-sine-limit',topic:'definition',level:3,kind:'trig',make:r=>{
      const a=r(2,7),b=r(-5,5);
      return problem('Límite mediante una derivada','Calcula el siguiente límite a partir de los límites conocidos de esta semana. Identifica el cociente incremental de una función.',lim(x,zero,frac(plus(fn('sen',coeff(a,x)),coeff(b,x)),x)),answer(a+b),
        ['Separa los dos sumandos del numerador.',
         'Haz el cambio de variable '+math(equal(u,coeff(a,x)))+' en el término con seno y usa el límite conocido del seno en cero.'],
        'El límite es '+math(plus(times(n(a),lim(u,zero,frac(fn('sen',u),u))),n(b)))+'='+math(n(a+b))+'.');
    }},
    {id:'definition-radical',topic:'definition',level:3,kind:'radical',make:r=>{
      const k=r(2,5),a=r(1,7),d=k*k;
      return problem('Racionalizar el cociente incremental','Calcula la derivada de f en 0 mediante la definición. Trabaja en un entorno de 0 donde el radicando es positivo.',equal(func('f',x),root(plus(n(d),coeff(a,x)))),answer(a,2*k),
        ['Multiplica y divide la diferencia de raíces por su conjugada.',
         'Tras racionalizar, cancela h y evalúa el límite del denominador.'],
        'El cociente incremental queda '+math(frac(n(a),plus(root(plus(n(d),coeff(a,h))),n(k))))+'. Cuando h→0 ambos términos del denominador tienden a '+k+' y '+math(derivative('f',zero))+'='+math(rational(a,2*k))+'.');
    }},
    {id:'definition-functional',topic:'definition',level:3,kind:'mixed',make:r=>{
      const k=r(-5,5);
      return problem('Derivar una ecuación funcional','Sean f y g derivables en ℝ y supón que g(x+y)=g(x)g(y) para todo x,y. Además, g(x)=1+xf(x) y f(0)='+k+'. Calcula g′(p)/g(p) para cualquier p real.',row(equal(func('g',x),plus(one,row(x,func('f',x)))),op(','),equal(func('f',zero),n(k))),answer(k),
        ['De g(0)=1 y la ecuación funcional con y=−x se deduce g(p)g(−p)=1, de modo que g(p)≠0.',
         'Reescribe g(p+h)−g(p) utilizando la propiedad multiplicativa. Luego sustituye g(h)=1+hf(h).',
         'Por derivabilidad, f es continua en cero. Pasa al límite en el cociente g(p)f(h).'],
        display(equal(frac(minus(func('g',plus(p,h)),func('g',p)),h),row(func('g',p),func('f',h))))+'Al tomar h→0, resulta g′(p)=g(p)f(0)='+k+'g(p). Dado que g(p)≠0, el cociente solicitado es '+math(n(k))+'.');
    }},
    {id:'continuity-corner',topic:'continuity',level:1,kind:'piecewise',make:r=>{
      const a=r(1,6),b=r(-4,4),p0=r(-3,3);
      return problem('Una esquina en la gráfica','En el punto x=p indicado, ¿qué afirmación es verdadera?',row(equal(func('f',x),plus(coeff(a,row(op('|'),minus(x,n(p0)),op('|'))),n(b))),op(','),equal(p,n(p0))),choice(['f es continua y derivable en p.','f es continua, pero no derivable en p.','f no es continua en p.'],1),
        ['La función valor absoluto es continua. Observa sus pendientes a ambos lados de p.',
         'Las pendientes izquierda y derecha son −'+a+' y '+a+', respectivamente.'],
        'La función es continua en p porque ambas ramas llegan a '+math(n(b))+'. Las pendientes laterales son distintas, por lo que la derivada no existe allí.');
    }},
    {id:'continuity-piecewise',topic:'continuity',level:2,kind:'piecewise',make:r=>{
      const a=r(-4,4),b=r(2,6),p0=r(1,4),v=a*p0+b;
      return problem('Completar la continuidad','La función vale '+math(coeff(a,x))+'+'+math(n(b))+' si x≠'+p0+' y vale c si x='+p0+'. Determina c para que sea derivable en ese punto.',row(equal(func('f',n(p0)),i('c')),op(','),equal(p,n(p0))),answer(v),
        ['Si es derivable, necesariamente es continua en p.',
         'La recta fuera del punto tiene límite '+math(plus(times(n(a),n(p0)),n(b)))+'.'],
        'La continuidad exige c='+v+'. Con ese valor, la función coincide con la recta en todo su dominio, por lo que también es derivable allí.');
    }},
    {id:'continuity-oscillation',topic:'continuity',level:3,kind:'mixed',make:r=>{
      const m=r(1,3),k=r(1,6);
      const result=m===1?0:m===2?1:2;
      return problem('Oscilaciones cerca de cero','Para '+math(equal(func('f',zero),zero))+' y la fórmula indicada cuando x≠0, selecciona lo que ocurre en el origen.',equal(func('f',x),row(supX(m),fn('sen',frac(n(k),x)))),choice(['f es continua pero no derivable.','f es derivable y f′ no es continua en cero.','f es derivable y f′ es continua en cero.'],result),
        ['Usa |sen(t)|≤1. El cociente incremental en cero es '+math(row(pow(h,n(m-1)),fn('sen',frac(n(k),h))))+'.',
         'Fuera de cero, deriva por producto y cadena: '+math(minus(row(n(m),pow(x,n(m-1)),fn('sen',frac(n(k),x))),row(n(k),pow(x,n(m-2)),fn('cos',frac(n(k),x)))))+'.'],
        m===1?'La cota |f(x)|≤|x| garantiza continuidad. El cociente incremental oscila entre valores ±1 a lo largo de sucesiones que tienden a 0; no hay derivada.':m===2?'La cota |f(h)/h|≤|h| da f′(0)=0. Fuera de cero, el término −'+k+' cos('+k+'/x) no converge y el otro tiende a 0.':'La cota |f(h)/h|≤h² da f′(0)=0. La derivada fuera de 0 tiene valor absoluto acotado por 3x²+'+k+'|x|, que tiende a 0.');
    }},
    {id:'continuity-rational-exponential',topic:'continuity',level:3,kind:'mixed',make:r=>{
      const p0=r(1,4),b=r(-4,6),c=r(1,5),t=group(minus(x,n(p0))),left=frac(plus(plus(pow(t,n(2)),coeff(b,t)),n(c)),plus(one,t)),right=plus(row(i('a'),fn('exp',minus(x,n(p0)))),minus(n(c),i('a')));
      return problem('Empalmar dos funciones','En un entorno de p='+p0+', la rama izquierda se usa cuando x&lt;p y la derecha cuando x≥p. Determina a para que f sea derivable en p.',row(i('f'),group(x),op('='),op('{'),'<mtable><mtr><mtd>'+left+'</mtd><mtd><mtext>si x &lt; p</mtext></mtd></mtr><mtr><mtd>'+right+'</mtd><mtd><mtext>si x ≥ p</mtext></mtd></mtr></mtable>'),answer(b-c),
        ['Ambas ramas tienen límite '+c+' en p, incluida la rama derecha que define f(p). La continuidad está garantizada.',
         'Llama h=x−p. Para la rama racional, calcula el cociente incremental con L(h)=(h²+bh+c)/(1+h) y L(0)=c.',
         'La pendiente izquierda es b−c, y la derecha es a porque exp′(0)=1.'],
        'A la izquierda, (f(p+h)−c)/h=(h+b−c)/(1+h), cuyo límite es b−c='+math(n(b-c))+'. A la derecha, el cociente es a(exp(h)−1)/h y su límite es a. Igualando ambos límites resulta a='+math(n(b-c))+'.');
    }},
    {id:'geometry-tangent',topic:'geometry',level:1,kind:'polynomial',make:r=>{
      const a=r(1,4),b=r(-3,3),c=r(-5,5),p0=r(-3,3),d=2*a*p0+b;
      return problem('Pendiente de una tangente','¿Cuál es la pendiente de la recta tangente al grafo de f en x='+p0+'?',equal(func('f',x),quad(a,b,c)),answer(d),
        ['La pendiente tangente es f′(p).','Deriva el polinomio: '+math(equal(derivative('f',x),plus(coeff(2*a,x),n(b))))+'.'],
        'Evaluando en x='+p0+' resulta '+math(equal(derivative('f',n(p0)),n(d)))+'.');
    }},
    {id:'geometry-affine',topic:'geometry',level:2,kind:'polynomial',make:r=>{
      const a=r(1,4),b=r(-4,4),p0=r(-3,3),delta=r(1,3),v=a*p0*p0+b*p0,d=2*a*p0+b;
      return problem('Aproximar usando la tangente','Usa la mejor aproximación afín alrededor de '+math(equal(p,n(p0)))+' para estimar '+math(func('f',n(p0+delta/10)))+'.',equal(func('f',x),quad(a,b,0)),answer(10*v+d*delta,10),
        ['Escribe L(x)=f(p)+f′(p)(x−p).','Aquí f(p)='+v+', f′(p)='+d+' y el desplazamiento es '+math(rational(delta,10))+'.'],
        'La estimación es '+math(plus(n(v),times(n(d),rational(delta,10))))+'='+math(rational(10*v+d*delta,10))+'.');
    }},
    {id:'geometry-remainder',topic:'geometry',level:3,kind:'polynomial',make:r=>{
      const a=r(1,7),b=r(-4,4),p0=r(-3,3),alpha=r(-5,5),d=2*a*p0+b;
      return problem('Comparar una aproximación afín','Sea L la recta que pasa por el punto (p,f(p)) con pendiente α. Calcula el límite del resto dividido por x−p.',row(equal(func('f',x),quad(a,b,0)),op(','),equal(p,n(p0)),op(','),equal(i('α'),n(alpha))),answer(d-alpha),
        ['Escribe R(x)=f(x)−f(p)−α(x−p).','Divide por x−p antes de pasar al límite: el límite es f′(p)−α.'],
        display(equal(lim(x,n(p0),frac(minus(func('f',x),func('L',x)),minus(x,n(p0)))),minus(n(d),n(alpha))))+'El resultado es '+math(n(d-alpha))+'. La aproximación es la mejor exactamente cuando este límite es cero.');
    }},
    {id:'rules-linear',topic:'rules',level:1,kind:'polynomial',make:r=>{
      const a=r(1,5),b=r(-4,4),c=r(1,5),p0=r(-3,3),d=2*a*p0+b*c;
      return problem('Linealidad y polinomios','Calcula '+math(derivative('f',n(p0)))+'.',equal(func('f',x),plus(coeff(a,supX(2)),row(n(b),group(coeff(c,x))))),answer(d),
        ['Usa que la derivada de x² es 2x y la de cx es c.','Por linealidad, f′(p)=2ap+bc, con los coeficientes de la expresión.'],
        'La función se simplifica a '+math(quad(a,b*c,0))+'. Derivando en el punto se obtiene '+math(n(d))+'.');
    }},
    {id:'rules-trig-product',topic:'rules',level:2,kind:'trig',make:r=>{
      const a=r(1,6),b=r(1,6);
      return problem('Producto de funciones trigonométricas','Calcula '+math(derivative('f',zero))+' aplicando la regla del producto y la cadena.',equal(func('f',x),row(fn('sen',coeff(a,x)),fn('cos',coeff(b,x)))),answer(a),
        ['Diferencia ambos factores por separado usando la cadena.','Usa sen(0)=0 y cos(0)=1 al evaluar los dos términos del producto.'],
        'Por el producto, la derivada es '+math(minus(row(n(a),fn('cos',coeff(a,x)),fn('cos',coeff(b,x))),row(n(b),fn('sen',coeff(a,x)),fn('sen',coeff(b,x)))))+'. En cero resulta '+a+'.');
    }},
    {id:'rules-rational',topic:'rules',level:2,kind:'rational',make:r=>{
      const a=r(1,6),b=r(1,6),p0=r(1,4),den=(p0*p0+b)**2,num=2*p0*(b-a);
      return problem('Cociente racional','Calcula '+math(derivative('f',n(p0)))+'.',equal(func('f',x),frac(plus(supX(2),n(a)),plus(supX(2),n(b)))),answer(num,den),
        ['Diferencia numerador y denominador; ambas derivadas son 2x.','En la regla del cociente, el numerador se simplifica a '+math(row(n(2),x,group(minus(n(b),n(a)))))+'.'],
        'La derivada es '+math(frac(coeff(2*(b-a),x),pow(group(plus(supX(2),n(b))),n(2))))+'. Evaluando en el punto se obtiene '+math(rational(num,den))+'.');
    }},
    {id:'rules-exp-log',topic:'rules',level:3,kind:'mixed',make:r=>{
      const a=r(1,4),b=r(1,5),c=r(1,4);
      return problem('Producto, cociente y logaritmo','Calcula el valor de '+math(frac(derivative('f',one),fn('exp',n(a))))+' en x=1. El dominio considerado es x>0.',equal(func('f',x),frac(row(fn('exp',coeff(a,x)),plus(fn('log',x),n(b))),supX(c))),answer((a-c)*b+1),
        ['Llama N(x) al numerador. Usa la regla del producto para obtener N′(x).','Evalúa N(1)=b·exp(a), N′(1)=exp(a)(ab+1); el denominador vale 1 y su derivada vale c.'],
        'La regla del cociente da f′(1)=exp(a)(ab+1−bc). Dividiendo por exp(a) resulta '+math(n((a-c)*b+1))+'.');
    }},
    {id:'rules-variable-power',topic:'rules',level:3,kind:'mixed',make:r=>{
      const a=r(1,5),b=r(1,5),c=r(1,4),d=r(1,6);
      return problem('Potencia de exponente variable','Calcula '+math(derivative('F',zero))+'. La expresión está definida en un entorno de cero.',equal(func('F',x),frac(pow(group(plus(one,coeff(a,x))),group(plus(coeff(b,x),n(c)))),plus(one,coeff(d,x)))),answer(a*c-d),
        ['Expresa la potencia como exp(G(x)), con G(x)=(bx+c)log(1+ax).','En cero G(0)=0 y G′(0)=ca; usa la regla de la cadena y luego la del cociente.'],
        'El numerador vale 1 y su derivada vale '+a*c+' en cero. El denominador vale 1 y su derivada vale '+d+'. Por tanto, F′(0)='+math(n(a*c-d))+'.');
    }},
    {id:'chain-power',topic:'chain',level:1,kind:'polynomial',make:r=>{
      const a=r(1,4),b=r(-3,3),m=r(2,4),p0=r(-1,2),inner=a*p0+b;
      return problem('Potencia de una función afín','Calcula '+math(derivative('f',n(p0)))+'.',equal(func('f',x),pow(group(axb(a,b)),n(m))),answer(m*a*inner**(m-1)),
        ['La función exterior es u↦u^'+m+' y la interior es ax+b.','La regla de la cadena da '+math(row(n(m),pow(group(axb(a,b)),n(m-1)),n(a)))+'.'],
        'Al sustituir x='+p0+', la expresión vale '+math(n(m*a*inner**(m-1)))+'.');
    }},
    {id:'chain-log',topic:'chain',level:2,kind:'logarithmic',make:r=>{
      const a=r(1,5),b=r(1,6),d=1+a+b;
      return problem('Logaritmo de un polinomio','Calcula '+math(derivative('f',one))+'.',equal(func('f',x),fn('log',quad(a,b,1))),answer(2*a+b,d),
        ['La derivada de log(u) es 1/u. Multiplica por la derivada de la función interior.',
         'En x=1, la función interior vale '+d+' y su derivada vale '+(2*a+b)+'.'],
        'Aplicando la cadena resulta '+math(equal(derivative('f',x),frac(plus(coeff(2*a,x),n(b)),quad(a,b,1))))+'. En x=1: '+math(rational(2*a+b,d))+'.');
    }},
    {id:'chain-root',topic:'chain',level:3,kind:'radical',make:r=>{
      const k=r(2,6),a=k*k-1;
      return problem('Radical y composición','Calcula '+math(derivative('f',one))+' usando la regla de la cadena.',equal(func('f',x),root(plus(one,coeff(a,supX(2))))),answer(a,k),
        ['La derivada de la raíz es 1/(2√u) para u>0; la del interior es 2ax.','En x=1, la raíz vale '+k+' porque 1+a='+k*k+'.'],
        'La derivada es '+math(frac(coeff(a,x),root(plus(one,coeff(a,supX(2))))))+' y al evaluar resulta '+math(rational(a,k))+'.');
    }},
    {id:'inverse-affine',topic:'inverse',level:1,kind:'polynomial',make:r=>{
      const a=r(2,8),b=r(-4,4),p0=r(-3,3),value=a*p0+b;
      return problem('Pendiente de la inversa','Calcula la derivada de la función inversa en u='+value+'. La función f es biyectiva en ℝ.',equal(func('f',x),axb(a,b)),answer(1,a),
        ['Por la Proposición 3.18, (f⁻¹)′(f(p))=1/f′(p).','La pendiente de f es constante e igual a '+a+'.'],
        'La pendiente de la inversa es la recíproca de '+a+', es decir '+math(rational(1,a))+'.');
    }},
    {id:'inverse-cubic',topic:'inverse',level:2,kind:'polynomial',make:r=>{
      const a=r(1,6),p0=r(-3,3),value=p0**3+a*p0,d=3*p0*p0+a;
      return problem('Función inversa sin fórmula explícita','La función f es continua y biyectiva de ℝ en ℝ. Calcula la derivada de f⁻¹ en u='+value+'.',equal(func('f',x),plus(supX(3),coeff(a,x))),answer(1,d),
        ['Encuentra p tal que f(p)='+value+'.','Prueba p='+p0+' y calcula f′(p)=3p²+'+a+'.'],
        'Como f('+p0+')='+value+' y f′('+p0+')='+d+'≠0, la derivada de la inversa es '+math(rational(1,d))+'.');
    }},
    {id:'inverse-approximation',topic:'inverse',level:3,kind:'polynomial',make:r=>{
      const a=r(1,6),p0=r(1,3),u0=p0**3+a*p0,d=3*p0*p0+a,h0=r(1,4);
      return problem('Aproximación afín de la inversa','Supón f continua y biyectiva en ℝ. Mediante la mejor aproximación afín alrededor de u='+u0+', aproxima f⁻¹('+Number((u0+h0/10).toFixed(1))+').',equal(func('f',x),plus(supX(3),coeff(a,x))),answer(10*d*p0+h0,10*d),
        ['Como f('+p0+')='+u0+', se tiene f⁻¹('+u0+')='+p0+'.','La derivada de la inversa allí es 1/('+d+'). Escribe L(u)=p+(u−f(p))/f′(p).'],
        'La estimación es '+math(plus(n(p0),frac(rational(h0,10),n(d))))+'='+math(rational(10*d*p0+h0,10*d))+'.');
    }},
    {id:'common-trig',topic:'common',level:1,kind:'trig',make:r=>{
      const options=[['sen',1,'cos(x)'],['cos',0,'−sen(x)'],['tan',1,'sec²(x)'],['sec',0,'sec(x)·tan(x)'],['senh',1,'cosh(x)'],['cosh',0,'senh(x)'],['tanh',1,'sech²(x)']];
      const [name,value,derivation]=options[r(0,options.length-1)],a=r(1,8);
      return problem('Reconocer una derivada común','Calcula '+math(derivative('f',zero))+' usando la fórmula del apéndice.',equal(func('f',x),coeff(a,fn(name,x))),answer(a*value),
        ['La derivada de un múltiplo constante es ese mismo múltiplo por la derivada de la función.','La derivada de '+name+'(x) es '+derivation+'. Evalúa en cero.'],
        'La fórmula es f′(x)='+a+'·('+derivation+'). Por tanto, f′(0)='+a*value+'.');
    }},
    {id:'common-log',topic:'common',level:2,kind:'logarithmic',make:r=>{
      const a=r(1,8),p0=r(1,7);
      return problem('Derivada del logaritmo','Calcula '+math(derivative('f',n(p0)))+'.',equal(func('f',x),coeff(a,fn('log',x))),answer(a,p0),
        ['El dominio del logaritmo natural es x>0.','La derivada de log(x) es 1/x; multiplica por la constante.'],
        'La derivada es '+math(frac(n(a),x))+'. Al evaluar se obtiene '+math(rational(a,p0))+'.');
    }},
    {id:'common-inverse-trig',topic:'common',level:3,kind:'trig',make:r=>{
      const a=r(1,5),b=r(1,5),p0=r(1,3),den=1+(b*p0)**2;
      return problem('Trigonométrica inversa y cadena','Calcula '+math(derivative('f',n(p0)))+'.',equal(func('f',x),coeff(a,fn('arctan',coeff(b,x)))),answer(a*b,den),
        ['La derivada de arctan(u) es 1/(1+u²).','Aplica la cadena al argumento bx y conserva el múltiplo a.'],
        'Se obtiene '+math(frac(n(a*b),plus(one,pow(group(coeff(b,x)),n(2)))))+'. Evaluando en x='+p0+': '+math(rational(a*b,den))+'.');
    }},
    {id:'definition-exponential',topic:'definition',level:1,kind:'exponential',make:r=>{
      const a=r(1,7),b=r(1,5);
      return problem('Definición con una exponencial','Calcula f′(0) utilizando el cociente incremental y el límite conocido de la exponencial.',equal(func('f',x),coeff(b,fn('exp',coeff(a,x)))),answer(a*b),
        ['Escribe (f(h)−f(0))/h.','Haz t='+a+'h y usa lim (exp(t)−1)/t=1 cuando t→0.'],
        'El cociente es '+a*b+'·(exp('+a+'h)−1)/('+a+'h). Su límite es '+a*b+'.');
    }},
    {id:'definition-root-simple',topic:'definition',level:2,kind:'radical',make:r=>{
      const a=r(1,9),k=r(2,7);
      return problem('Derivada de una raíz por definición','Calcula f′(0) a partir del límite del cociente incremental.',equal(func('f',x),root(plus(n(k*k),coeff(a,x)))),answer(a,2*k),
        ['Multiplica por el conjugado de la diferencia de raíces.','Cancela h antes de tomar el límite.'],
        'El cociente es '+math(frac(n(a),plus(root(plus(n(k*k),coeff(a,h))),n(k))))+'. El límite vale '+math(rational(a,2*k))+'.');
    }},
    {id:'definition-exp-quotient',topic:'definition',level:3,kind:'mixed',make:r=>{
      const a=r(1,8),b=r(1,8);
      return problem('Cociente incremental con exponencial y fracción','Calcula f′(0) por definición, en el entorno donde el denominador es distinto de cero.',equal(func('f',x),frac(fn('exp',coeff(a,x)),plus(one,coeff(b,x)))),answer(a-b),
        ['f(0)=1. Reduce f(h)−1 a un denominador común.','Separa (exp(ah)−1)/h de −b en el numerador.'],
        'El cociente es '+math(frac(minus(frac(minus(fn('exp',coeff(a,h)),one),h),n(b)),plus(one,coeff(b,h))))+'. Su límite es '+a+'−'+b+'='+ (a-b)+'.');
    }},
    {id:'continuity-sine-corner',topic:'continuity',level:1,kind:'piecewise',make:r=>{
      const a=r(1,7),b=r(1,5);
      return problem('Esquina con una función trigonométrica','¿Qué sucede en x=0?',equal(func('f',x),coeff(b,row(op('|'),fn('sen',coeff(a,x)),op('|')))),choice(['La función es continua y derivable.','La función es continua, pero no derivable.','La función no es continua.'],1),
        ['El seno y el valor absoluto son continuos.','Para x cercano a cero, sen(ax) tiene el mismo signo que x, pues a>0.'],
        'La función es continua. El cociente incremental tiende a '+a*b+' por la derecha y a −'+a*b+' por la izquierda, de modo que no es derivable.');
    }},
    {id:'continuity-exp-sine',topic:'continuity',level:2,kind:'mixed',make:r=>{
      const a=r(1,8),b=r(1,5);
      const left=plus(n(b),row(i('c'),fn('sen',x))),right=plus(n(b),minus(fn('exp',coeff(a,x)),one));
      return problem('Empalme entre seno y exponencial','Encuentra c para que f sea derivable en 0. Las ramas se usan en los intervalos indicados.',row(func('f',x),op('='),op('{'),'<mtable><mtr><mtd>'+left+'</mtd><mtd><mtext>si x &lt; 0</mtext></mtd></mtr><mtr><mtd>'+right+'</mtd><mtd><mtext>si x ≥ 0</mtext></mtd></mtr></mtable>'),answer(a),
        ['Ambas ramas son continuas en 0 y coinciden en '+b+'.','Calcula las pendientes laterales: sen′(0)=1 y exp′(0)=1.'],
        'La pendiente izquierda es c y la derecha es '+a+'. La derivabilidad exige c='+a+'.');
    }},
    {id:'continuity-log-root',topic:'continuity',level:3,kind:'mixed',make:r=>{
      const a=r(1,6),b=r(1,6),k=r(2,5);
      const left=row(i('c'),fn('log',plus(one,coeff(a,x)))),right=minus(root(plus(n(k*k),coeff(b,x))),n(k));
      return problem('Empalme de logaritmo y radical','Determina c para que estas ramas formen una función derivable en 0. Considera un entorno común del origen.',row(func('f',x),op('='),op('{'),'<mtable><mtr><mtd>'+left+'</mtd><mtd><mtext>si x &lt; 0</mtext></mtd></mtr><mtr><mtd>'+right+'</mtd><mtd><mtext>si x ≥ 0</mtext></mtd></mtr></mtable>'),answer(b,2*k*a),
        ['Las dos ramas tienden a cero. Estudia sus derivadas laterales.','La izquierda tiene pendiente '+a+'c y la derecha tiene pendiente '+b+'/(2·'+k+').'],
        'La igualdad de pendientes da c='+math(rational(b,2*k*a))+'. Las ramas son continuas y sus pendientes laterales coinciden, por lo que existe la derivada.');
    }},
    {id:'geometry-log-tangent',topic:'geometry',level:1,kind:'logarithmic',make:r=>{
      const a=r(1,9),p0=r(1,7);
      return problem('Tangente a una curva logarítmica','Encuentra la pendiente de la recta tangente en x='+p0+'.',equal(func('f',x),coeff(a,fn('log',x))),answer(a,p0),
        ['La función está definida para x>0.','La pendiente de la tangente es f′(p), y log′(x)=1/x.'],
        'f′(x)='+a+'/x. En x='+p0+' la pendiente vale '+math(rational(a,p0))+'.');
    }},
    {id:'geometry-root-affine',topic:'geometry',level:2,kind:'radical',make:r=>{
      const k=r(2,8),b=r(1,7),delta=r(1,9);
      return problem('Aproximación afín de una raíz','Usa la mejor aproximación afín en p=0 para estimar f('+delta/10+').',equal(func('f',x),root(plus(n(k*k),coeff(b,x)))),answer(20*k*k+b*delta,20*k),
        ['Calcula f(0) y f′(0).','La aproximación es L(x)=f(0)+f′(0)x.'],
        'f(0)='+k+', f′(0)='+math(rational(b,2*k))+'. Así L('+delta/10+')='+math(rational(20*k*k+b*delta,20*k))+'.');
    }},
    {id:'geometry-exp-remainder',topic:'geometry',level:3,kind:'exponential',make:r=>{
      const a=r(1,8),b=r(1,7),s=r(-6,6);
      return problem('Error relativo de una aproximación exponencial','Sea L(x)=f(0)+αx. Calcula el límite indicado para la pendiente α dada.',row(equal(func('f',x),coeff(b,fn('exp',coeff(a,x)))),op(','),equal(i('α'),n(s)),op(','),lim(x,zero,frac(minus(func('f',x),func('L',x)),x))),answer(a*b-s),
        ['Reescribe el cociente como (f(x)−f(0))/x−α.','La primera parte tiende a f′(0).'],
        'f′(0)='+a*b+'. El límite del resto dividido por x vale '+a*b+'−('+s+')='+ (a*b-s)+'.');
    }},
    {id:'rules-sine-cosh-linear',topic:'rules',level:1,kind:'trig',make:r=>{
      const a=r(1,8),b=r(1,8),c=r(1,6);
      return problem('Linealidad con funciones trigonométricas e hiperbólicas','Calcula f′(0).',equal(func('f',x),plus(coeff(a,fn('sen',coeff(c,x))),coeff(b,fn('cosh',x)))),answer(a*c),
        ['Deriva cada sumando.','cos(0)=1 y senh(0)=0.'],
        'f′(x)='+a*c+'cos('+c+'x)+'+b+'senh(x). Al evaluar en cero resulta '+a*c+'.');
    }},
    {id:'rules-log-reciprocal',topic:'rules',level:2,kind:'logarithmic',make:r=>{
      const a=r(1,8),b=r(1,8),c=r(1,6);
      return problem('Cociente con un logaritmo','Calcula f′(1), considerando x>0.',equal(func('f',x),frac(plus(fn('log',x),n(a)),plus(coeff(b,x),n(c)))),answer(b+c-a*b,(b+c)**2),
        ['Deriva numerador y denominador.','El numerador de la derivada en 1 es (b+c)−ab.'],
        'La regla del cociente da f′(1)='+math(rational(b+c-a*b,(b+c)**2))+'.');
    }},
    {id:'rules-oscillating-power',topic:'rules',level:3,kind:'mixed',make:r=>{
      const a=r(1,6),b=r(2,7),c=r(1,6),d=r(1,6);
      return problem('Exponente variable con seno y exponencial','Calcula f′(0). Considera un entorno de cero en que la base de la potencia sea positiva.',equal(func('f',x),frac(pow(group(plus(one,fn('sen',coeff(a,x)))),group(plus(n(b),coeff(c,x)))),fn('exp',coeff(d,x)))),answer(a*b-d),
        ['Escribe el numerador como exp((b+cx)log(1+sen(ax))).','En 0, el exponente del numerador vale 0 y su derivada vale ab. El denominador vale 1 y su derivada es d.'],
        'Aplicando cadena y cociente, f′(0)='+a*b+'−'+d+'='+ (a*b-d)+'.');
    }},
    {id:'chain-exp-sine',topic:'chain',level:1,kind:'exponential',make:r=>{
      const a=r(1,8),b=r(1,7);
      return problem('Exponencial de un seno','Calcula f′(0).',equal(func('f',x),fn('exp',coeff(a,fn('sen',coeff(b,x))))),answer(a*b),
        ['La exterior es exp y la interior es a sen(bx).','La derivada interior en cero es ab.'],
        'Por la cadena, f′(x)=ab cos(bx)exp(a sen(bx)); al evaluar en cero se obtiene '+a*b+'.');
    }},
    {id:'chain-arctan-sine',topic:'chain',level:2,kind:'trig',make:r=>{
      const a=r(1,8),b=r(1,7);
      return problem('Arctangente de una función trigonométrica','Calcula f′(0).',equal(func('f',x),fn('arctan',coeff(a,fn('sen',coeff(b,x))))),answer(a*b),
        ['Usa la derivada de arctan(u) y la cadena.','El argumento interior vale 0 y su derivada vale ab en 0.'],
        'f′(0)=ab/(1+0²)='+a*b+'.');
    }},
    {id:'chain-tanh-log',topic:'chain',level:3,kind:'mixed',make:r=>{
      const a=r(1,8),b=r(1,7),c=r(1,5);
      return problem('Tres funciones compuestas','Calcula f′(0). El logaritmo se considera en un entorno donde 1+ax>0.',equal(func('f',x),coeff(c,fn('tanh',coeff(b,fn('log',plus(one,coeff(a,x))))))),answer(a*b*c),
        ['Identifica log, multiplicación y tanh. La derivada de tanh(u) es 1/cosh²(u).','En x=0 el argumento de tanh vale cero.'],
        'La cadena da c·1·b·a='+a*b*c+'.');
    }},
    {id:'inverse-exponential',topic:'inverse',level:1,kind:'exponential',make:r=>{
      const a=r(1,9);
      return problem('Derivada de la inversa de una exponencial','Sea f una biyección de ℝ en (0,∞). Calcula (f⁻¹)′(1).',equal(func('f',x),fn('exp',coeff(a,x))),answer(1,a),
        ['f(0)=1.','Aplica (f⁻¹)′(f(p))=1/f′(p).'],
        'f′(0)='+a+'. Por lo tanto, (f⁻¹)′(1)='+math(rational(1,a))+'.');
    }},
    {id:'inverse-log-linear',topic:'inverse',level:2,kind:'logarithmic',make:r=>{
      const a=r(1,9),b=r(1,5);
      return problem('Inversa de una función logarítmica y afín','Supón que f:(0,∞)→ℝ es una biyección continua. Calcula (f⁻¹)′(0).',equal(func('f',x),plus(coeff(b,fn('log',x)),coeff(a,group(minus(x,one))))),answer(1,a+b),
        ['Encuentra p>0 tal que f(p)=0: prueba p=1.','f′(x)=b/x+a.'],
        'f(1)=0 y f′(1)='+ (a+b)+', por lo que (f⁻¹)′(0)='+math(rational(1,a+b))+'.');
    }},
    {id:'inverse-sinh-affine',topic:'inverse',level:3,kind:'trig',make:r=>{
      const a=r(1,7),b=r(1,6),d=r(1,9);
      return problem('Aproximar una inversa hiperbólica','Supón que f:ℝ→ℝ es continua y biyectiva. Usa la mejor aproximación afín en u=0 para estimar f⁻¹('+d/10+').',equal(func('f',x),plus(coeff(a,fn('senh',x)),coeff(b,x))),answer(d,10*(a+b)),
        ['f(0)=0. Calcula f′(0).','La derivada de la inversa en 0 es 1/(a+b).'],
        'La recta de aproximación a la inversa es L(u)=u/'+ (a+b)+'. Evaluando resulta '+math(rational(d,10*(a+b)))+'.');
    }},
    {id:'common-cotangent',topic:'common',level:1,kind:'trig',make:r=>{
      const a=r(1,8);
      return problem('Derivada de la cotangente','Calcula f′(π/2).',equal(func('f',x),coeff(a,fn('cot',x))),answer(-a),
        ['Busca la fórmula de cot′(x) en el apéndice.','csc(π/2)=1.'],
        'cot′(x)=−csc²(x). Por lo tanto f′(π/2)=−'+a+'.');
    }},
    {id:'common-inverse-hyperbolic',topic:'common',level:2,kind:'trig',make:r=>{
      const a=r(1,8),b=r(1,8);
      return problem('Derivada de la tangente hiperbólica inversa','Calcula f′('+b/10+'). El argumento pertenece al intervalo (−1,1).',equal(func('f',x),coeff(a,fn('arctanh',x))),answer(100*a,100-b*b),
        ['arctanh′(x)=1/(1−x²).','Sustituye x='+b/10+'.'],
        'f′(x)='+a+'/(1−x²). El valor es '+math(rational(100*a,100-b*b))+'.');
    }},
    {id:'common-arccos-rational',topic:'common',level:3,kind:'mixed',make:r=>{
      const a=r(1,7),b=r(1,7),inner=frac(coeff(a,group(minus(x,one))),plus(one,coeff(b,supX(2))));
      return problem('Arcocoseno de una función racional','Calcula f′(1). El argumento está en (−1,1) cerca de 1.',equal(func('f',x),fn('arccos',inner)),answer(-a,1+b),
        ['La derivada de arccos(u) es −u′/√(1−u²).','En x=1, u=0 y u′=a/(1+b), pues el numerador de u se anula.'],
        'El radical vale 1, y f′(1)='+math(rational(-a,1+b))+'.');
    }},
    {id:'common-radical-power',topic:'common',level:1,kind:'radical',make:r=>{
      const a=r(1,8),k=r(2,7);
      return problem('Derivada de una raíz cuadrada','Calcula f′('+k*k+').',equal(func('f',x),coeff(a,root(x))),answer(a,2*k),
        ['La derivada de √x es 1/(2√x).','En el punto indicado, √x='+k+'.'],
        'f′('+k*k+')='+math(rational(a,2*k))+'.');
    }},
    {id:'geometry-reciprocal-tangent',topic:'geometry',level:1,kind:'rational',make:r=>{
      const a=r(1,9),p0=r(1,6);
      return problem('Tangente a una hipérbola','Calcula la pendiente de la tangente en x='+p0+'.',equal(func('f',x),frac(n(a),x)),answer(-a,p0*p0),
        ['La pendiente es la derivada de f en el punto.','La derivada de x⁻¹ es −x⁻².'],
        'f′(x)=−'+a+'/x². En el punto dado es '+math(rational(-a,p0*p0))+'.');
    }},
    {id:'definition-sine-simple',topic:'definition',level:1,kind:'trig',make:r=>{
      const a=r(1,9),b=r(1,6);
      return problem('Cociente incremental del seno','Calcula la derivada en 0 usando el límite conocido del seno.',equal(func('f',x),plus(coeff(a,fn('sen',coeff(b,x))),one)),answer(a*b),
        ['f(0)=1.','Haz el cambio t=bh en el cociente incremental.'],
        'El cociente es ab·sen(bh)/(bh). Por el límite conocido, f′(0)='+a*b+'.');
    }},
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
  function eligibleFamilies(topic,level) {
    return families.filter(family=>(topic==='mixed'||family.topic===topic)&&family.level===level);
  }
  function availableKinds(eligible) {
    return Object.keys(kinds).filter(kind=>eligible.some(family=>family.kind===kind));
  }
  function renderKindChoice(topic,level,kind) {
    const options=availableKinds(eligibleFamilies(topic,level));
    const select=$('generator-kind');
    select.replaceChildren(new Option('Todas las funciones','all'),...options.map(key=>new Option(kinds[key],key)));
    select.value=options.includes(kind)?kind:'all';
    return select.value;
  }
  function chooseFamily(eligible,kind,previous,seed) {
    const pick=random(seed ^ 0x9e3779b9);
    let candidates=eligible.filter(family=>kind==='all'||family.kind===kind);
    if (kind==='all') {
      const choices=availableKinds(candidates);
      const alternatives=choices.filter(key=>key!==previous?.kind);
      const pool=alternatives.length?alternatives:choices;
      const selected=pool[pick(0,pool.length-1)];
      candidates=candidates.filter(family=>family.kind===selected);
    }
    const different=candidates.filter(family=>family.id!==previous?.id);
    if (different.length) candidates=different;
    return candidates[pick(0,candidates.length-1)];
  }
  function create(topic=$('generator-topic').value,level=Number($('generator-level').value),kind=$('generator-kind').value) {
    const eligible=eligibleFamilies(topic,level);
    if (!eligible.length) return;
    kind=renderKindChoice(topic,level,kind);
    let seed=seedNew();
    const previous=state&&families.find(item=>item.id===state.family);
    const family=chooseFamily(eligible,kind,previous,seed);
    let next=family.make(random(seed));
    for(let attempts=0;exercise&&next.formula===exercise.formula&&next.prompt===exercise.prompt&&attempts<8;attempts++){
      seed=seedNew();next=family.make(random(seed));
    }
    state={family:family.id,seed,topic,level,kind,value:'',work:'',hints:0,solution:false,attempted:false,solved:false,feedback:''};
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
    renderKindChoice(state.topic,state.level,state.kind);
    $('generator-tag').textContent=topics[family.topic];
    $('generator-difficulty').textContent=levels[state.level];
    $('generator-kind-tag').textContent=kinds[family.kind];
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
  $('generator-kind').addEventListener('change',()=>create());
  $('map-practice-link').addEventListener('click',event=>{
    const topic=event.currentTarget.dataset.topic;
    if(topic in topics){$('generator-topic').value=topic;create(topic,Number($('generator-level').value),'all');}
  });

  window.week3Practice = {
    capture:()=>({...state, stats:{...stats}}),
    reset:()=>{
      stats.solved=0;stats.tried=0;stats.streak=0;
      create('mixed',1,'all');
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
      const kind=saved.kind===family.kind?family.kind:'all';
      state={family:family.id,seed:saved.seed,topic,level:family.level,kind,value,work:typeof saved.work==='string'?saved.work.slice(0,12000):'',hints:Math.min(exercise.hints.length,safeInteger(saved.hints,exercise.hints.length)),solution:Boolean(saved.solution),attempted:Boolean(saved.attempted),solved:Boolean(saved.solved),feedback};
      stats.tried=safeInteger(saved.stats?.tried,1000000);
      stats.solved=Math.min(stats.tried,safeInteger(saved.stats?.solved,1000000));
      stats.streak=Math.min(stats.solved,safeInteger(saved.stats?.streak,1000000));
      render();
    }
  };
  create();
})();
