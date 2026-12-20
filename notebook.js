(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const WEEK = Number(document.documentElement.dataset.week || 3);
  const STORAGE_KEY = `calculo-diferencial:semana-${WEEK}:cuaderno:v1`;
  const practice = window[`week${WEEK}Practice`];
  const VERSION = 1;
  const SVG = 'http://www.w3.org/2000/svg';
  const article = $('contenido');
  const questionList = all('.learning-question', article);
  const detailsList = all('details:not(#mapa-conceptual)', article);
  const controlList = all('input[type="range"], input[type="checkbox"], select', article).filter(control => !control.closest('#generador'));
  const challenges = all('.challenge', article);
  let annotations = { strokes: [], notes: [] };
  let undoStack = [], redoStack = [];
  let activeTool = 'read', currentStroke = null, editingNote = null, editingBlock = null;
  let applying = false, saveTimer = 0, storageAvailable = true;
  let initialState = null, expandedWork = null;
  const workEditors = new Map();
  const blocks = new Map();
  const contexts = new Map();
  let dark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Assign identifiers from the existing text and a duplicate counter. Notes stay
  // associated with the same paragraph even when another section is added.
  function hash(text) {
    let value = 2166136261;
    for (let i = 0; i < text.length; i++) {
      value = Math.imul(value ^ text.charCodeAt(i), 16777619);
    }
    return (value >>> 0).toString(36);
  }
  function identifyBlocks() {
    const occurrences = new Map();
    const candidates = all('h2,h3,h4,p,.mathblock,table,figure,.learning-question,summary,li', article);
    for (const element of candidates) {
      if (element.closest('.study-map,.practice-generator,template,.learning-feedback,.learning-hints,.learning-solution,.figure-controls,.figure-actions,.figure-panel,.appendix-values,.appendix-formulas,.figure-result,.learning-options,.learning-actions') ||
          (element.closest('figure,.learning-question,table') && !element.matches('figure,.learning-question,table'))) continue;
      if (element.closest('li') && !element.matches('li')) continue;
      const source = element.textContent.replace(/\s+/g, ' ').trim();
      if (!source) continue;
      const base = hash(element.tagName + ':' + source);
      const count = occurrences.get(base) || 0;
      occurrences.set(base, count + 1);
      const id = base + '-' + count;
      element.classList.add('annotation-block');
      element.dataset.annotationBlock = id;
      blocks.set(id, element);
      contexts.set(id, source.slice(0, 160));
    }
  }

  function svgElement(name, attrs) {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
    return element;
  }
  function overlayFor(element) {
    let overlay = element.querySelector(':scope > .annotation-layer');
    if (!overlay) {
      overlay = svgElement('svg', { class: 'annotation-layer', viewBox: '0 0 1000 1000', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      element.append(overlay);
    }
    return overlay;
  }
  function strokePath(stroke) {
    const points = stroke.mode === 'underline' && stroke.points.length > 1
      ? [stroke.points[0], { x: stroke.points.at(-1).x, y: stroke.points[0].y }]
      : stroke.points;
    const vertices = points.map((point, index) => (index ? 'L' : 'M') + (point.x*1000).toFixed(2) + ' ' + (point.y*1000).toFixed(2));
    if (vertices.length === 1) vertices.push('l 0.1 0.1');
    const marker = stroke.mode === 'highlight';
    return svgElement('path', {
      d: vertices.join(' '), fill: 'none', stroke: stroke.color,
      'stroke-width': marker ? Math.max(11, stroke.width*4) : stroke.width,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'stroke-opacity': marker ? '.31' : '.96', 'vector-effect': 'non-scaling-stroke'
    });
  }
  function renderBlock(id) {
    const element = blocks.get(id);
    if (!element) return;
    const strokes = annotations.strokes.filter(stroke => stroke.block === id);
    const note = annotations.notes.find(note => note.block === id);
    const current = currentStroke?.block === id ? currentStroke : null;
    let overlay = element.querySelector(':scope > .annotation-layer');
    if (strokes.length || current) {
      overlay = overlayFor(element);
      overlay.replaceChildren(...strokes.map(strokePath));
      if (current) overlay.append(strokePath(current));
    } else if (overlay) overlay.remove();

    let marker = element.querySelector(':scope > .annotation-note-marker');
    let printNote = element.querySelector(':scope > .print-note');
    if (note) {
      if (!marker) {
        marker = document.createElement('button');
        marker.className = 'annotation-note-marker';
        marker.type = 'button';
        marker.textContent = '✎';
        marker.title = 'Editar nota personal';
        marker.setAttribute('aria-label', 'Editar nota personal');
        marker.addEventListener('click', event => {
          event.stopPropagation();
          if (activeTool === 'erase') {
            mutateAnnotations(() => { annotations.notes = annotations.notes.filter(item => item.block !== id); });
          } else openNote(id);
        });
        element.append(marker);
      }
      if (!printNote) {
        printNote = document.createElement('span');
        printNote.className = 'print-note';
        element.append(printNote);
      }
      printNote.textContent = 'Nota: ' + note.text;
    } else {
      marker?.remove();
      printNote?.remove();
    }
  }
  function renderAnnotations() {
    for (const id of blocks.keys()) renderBlock(id);
    $('notes-count').textContent = String(annotations.notes.length);
    $('undo-annotation').disabled = !undoStack.length;
    $('redo-annotation').disabled = !redoStack.length;
  }
  const copy = value => JSON.parse(JSON.stringify(value));
  function mutateAnnotations(callback) {
    undoStack.push(copy(annotations));
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
    callback();
    renderAnnotations();
    scheduleSave();
  }
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(copy(annotations));
    annotations = undoStack.pop();
    renderAnnotations();
    scheduleSave();
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(copy(annotations));
    annotations = redoStack.pop();
    renderAnnotations();
    scheduleSave();
  }
  function pointIn(element, event) {
    const rect = element.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX-rect.left)/rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY-rect.top)/rect.height)) };
  }
  function distanceToStroke(stroke, point, rect) {
    const toPixel = p => ({ x: p.x*rect.width, y: p.y*rect.height });
    const target = toPixel(point);
    const points = stroke.mode === 'underline' ? [stroke.points[0], { x: stroke.points.at(-1).x, y: stroke.points[0].y }] : stroke.points;
    let distance = Infinity;
    for (let i = 0; i < points.length; i++) {
      const a = toPixel(points[i]), b = toPixel(points[Math.max(0,i-1)]);
      const dx = b.x-a.x, dy = b.y-a.y, length = dx*dx+dy*dy;
      const t = length ? Math.max(0,Math.min(1,((target.x-a.x)*dx+(target.y-a.y)*dy)/length)) : 0;
      distance = Math.min(distance, Math.hypot(target.x-a.x-t*dx, target.y-a.y-t*dy));
    }
    return distance;
  }
  function eraseAt(id, element, event) {
    const p = pointIn(element,event), rect = element.getBoundingClientRect();
    const nearest = annotations.strokes.filter(stroke => stroke.block === id)
      .map(stroke => ({ stroke, distance: distanceToStroke(stroke,p,rect) }))
      .sort((a,b) => a.distance-b.distance)[0];
    if (nearest && nearest.distance <= Math.max(16, nearest.stroke.width*4)) {
      mutateAnnotations(() => { annotations.strokes = annotations.strokes.filter(stroke => stroke !== nearest.stroke); });
    }
  }
  function chooseTool(tool) {
    activeTool = tool;
    document.body.dataset.tool = tool;
    all('[data-tool]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tool === tool)));
    const instructions = {
      read: 'Modo lectura. Los gráficos y ejercicios están activos.',
      pen: 'Dibuja sobre un párrafo, fórmula o figura.',
      highlight: 'Arrastra sobre el texto para destacarlo.',
      underline: 'Arrastra para subrayar en línea recta.',
      erase: 'Pulsa sobre un trazo o marcador de nota para borrarlo.',
      note: 'Pulsa sobre un bloque del apunte para escribir una nota.'
    };
    $('tool-status').textContent = instructions[tool];
    if (tool !== 'read' && document.body.classList.contains('annotations-hidden')) toggleAnnotations(false);
  }

  article.addEventListener('pointerdown', event => {
    if (activeTool === 'read' || !event.isPrimary || event.button !== 0 || event.target.closest('button,input,textarea,select,label,a,.work-editor')) return;
    const element = event.target.closest('[data-annotation-block]');
    if (!element) return;
    const id = element.dataset.annotationBlock;
    event.preventDefault();
    if (activeTool === 'note') { openNote(id); return; }
    if (activeTool === 'erase') { eraseAt(id, element, event); return; }
    currentStroke = {
      block: id, mode: activeTool, color: $('annotation-color').value,
      width: Number($('annotation-width').value), points: [pointIn(element,event)]
    };
    article.setPointerCapture(event.pointerId);
    renderBlock(id);
  });
  article.addEventListener('pointermove', event => {
    if (!currentStroke) return;
    const element = blocks.get(currentStroke.block);
    const point = pointIn(element,event);
    if (currentStroke.mode === 'underline') {
      currentStroke.points = [currentStroke.points[0], point];
    } else {
      const previous = currentStroke.points.at(-1);
      if (Math.hypot(point.x-previous.x, point.y-previous.y) < .001) return;
      if (currentStroke.points.length >= 4000) return;
      currentStroke.points.push(point);
    }
    renderBlock(currentStroke.block);
  });
  article.addEventListener('pointerup', () => {
    if (!currentStroke) return;
    const stroke = currentStroke;
    currentStroke = null;
    mutateAnnotations(() => annotations.strokes.push(stroke));
  });
  article.addEventListener('pointercancel', () => {
    if (!currentStroke) return;
    const id = currentStroke.block;
    currentStroke = null;
    renderBlock(id);
  });
  article.addEventListener('click', event => {
    if (activeTool !== 'read' && event.target.closest('summary') && !event.target.closest('button')) event.preventDefault();
  });
  all('[data-tool]').forEach(button => button.addEventListener('click', () => chooseTool(button.dataset.tool)));
  $('undo-annotation').addEventListener('click', undo);
  $('redo-annotation').addEventListener('click', redo);
  function toggleAnnotations(hidden) {
    document.body.classList.toggle('annotations-hidden', hidden);
    $('hide-annotations').setAttribute('aria-pressed', String(hidden));
    $('hide-annotations').textContent = hidden ? 'Mostrar' : 'Ocultar';
  }
  $('hide-annotations').addEventListener('click', () => toggleAnnotations(!document.body.classList.contains('annotations-hidden')));

  function openNote(id) {
    editingBlock = id;
    editingNote = annotations.notes.find(note => note.block === id) || null;
    $('note-context').textContent = contexts.get(id) || 'Bloque del apunte';
    $('note-text').value = editingNote?.text || '';
    $('note-delete').hidden = !editingNote;
    if ($('notes-dialog').open) $('notes-dialog').close();
    $('note-dialog').showModal();
    $('note-text').focus();
  }
  $('note-form').addEventListener('submit', event => {
    event.preventDefault();
    const text = $('note-text').value.trim();
    if (!text || !editingBlock) return;
    mutateAnnotations(() => {
      annotations.notes = annotations.notes.filter(note => note.block !== editingBlock);
      annotations.notes.push({ block: editingBlock, text });
    });
    $('note-dialog').close();
  });
  $('note-cancel').addEventListener('click', () => $('note-dialog').close());
  $('note-delete').addEventListener('click', () => {
    mutateAnnotations(() => annotations.notes = annotations.notes.filter(note => note.block !== editingBlock));
    $('note-dialog').close();
  });
  $('notes-list').addEventListener('click', () => {
    const content = $('notes-content');
    content.replaceChildren();
    if (!annotations.notes.length) content.textContent = 'Todavía no hay notas. Elige Nota y pulsa cualquier bloque del apunte.';
    for (const note of annotations.notes) {
      const card = document.createElement('div');
      card.className = 'note-card';
      const context = document.createElement('small');
      context.textContent = contexts.get(note.block) || 'Bloque de otra versión';
      const text = document.createElement('p');
      text.textContent = note.text;
      const go = document.createElement('button');
      go.textContent = 'Ir al bloque';
      go.disabled = !blocks.has(note.block);
      go.addEventListener('click', () => {
        $('notes-dialog').close();
        const element = blocks.get(note.block);
        for (let parent=element.parentElement; parent && parent!==article; parent=parent.parentElement) {
          if (parent.tagName === 'DETAILS') parent.open = true;
        }
        element.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
      const edit = document.createElement('button');
      edit.textContent = 'Editar';
      edit.addEventListener('click', () => openNote(note.block));
      card.append(context,text,go,' ',edit);
      content.append(card);
    }
    $('notes-dialog').showModal();
  });
  $('notes-close').addEventListener('click', () => $('notes-dialog').close());

  function setTheme(value) {
    dark = Boolean(value);
    document.documentElement.classList.toggle('dark',dark);
    $('theme-toggle').setAttribute('aria-pressed',String(dark));
    $('theme-toggle').innerHTML = dark ? '☀ <span>Modo claro</span>' : '☾ <span>Modo oscuro</span>';
  }
  function setReading(value) {
    document.body.classList.toggle('reading-only',Boolean(value));
    $('reading-toggle').setAttribute('aria-pressed',String(Boolean(value)));
    if (value) chooseTool('read');
  }
  $('theme-toggle').addEventListener('click', () => { setTheme(!dark); scheduleSave(); });
  $('reading-toggle').addEventListener('click', () => { setReading(!document.body.classList.contains('reading-only')); scheduleSave(); });

  function createWorkEditor(textarea) {
    const editor = document.createElement('div');
    editor.className = 'work-editor';
    editor.innerHTML = `
      <div class="work-modes" role="group" aria-label="Forma de escribir el desarrollo">
        <button type="button" data-work-mode="text" aria-pressed="true">⌨ Teclado</button>
        <button type="button" data-work-mode="ink" aria-pressed="false">✎ A mano</button>
      </div>
      <div class="work-paper-panel" hidden>
        <div class="work-ink-tools" role="toolbar" aria-label="Herramientas de escritura a mano">
          <button type="button" data-ink-tool="pen" aria-pressed="true">✎ Lápiz</button>
          <button type="button" data-ink-tool="erase" aria-pressed="false">⌫ Goma</button>
          <label class="work-ink-color">Tinta <select aria-label="Color de la tinta"><option value="ink">Normal</option><option value="blue">Azul</option><option value="red">Rojo</option><option value="green">Verde</option></select></label>
          <button type="button" data-ink-action="undo" title="Deshacer trazo" aria-label="Deshacer trazo">↶</button>
          <button type="button" data-ink-action="redo" title="Rehacer trazo" aria-label="Rehacer trazo">↷</button>
          <button type="button" data-ink-action="clear">Limpiar hoja</button>
        </div>
        <div class="work-paper-frame"></div>
        <div class="work-paper-footer"><span>Escribe con el lápiz digital, el dedo o el ratón.</span><button type="button" data-ink-action="more">＋ Más espacio</button></div>
      </div>`;
    textarea.before(editor);
    editor.insertBefore(textarea, editor.querySelector('.work-paper-panel'));
    const panel = editor.querySelector('.work-paper-panel');
    const paper = svgElement('svg',{class:'work-paper',role:'img',tabindex:'0','aria-label':'Hoja cuadriculada para escribir y dibujar a mano'});
    const gridId = 'work-grid-' + textarea.id;
    const defs = svgElement('defs',{});
    const grid = svgElement('pattern',{id:gridId,width:25,height:25,patternUnits:'userSpaceOnUse'});
    grid.append(svgElement('path',{class:'work-grid-line',d:'M25 0 H0 V25',fill:'none','stroke-width':'0.8'}));
    defs.append(grid);
    const background = svgElement('rect',{width:1000,fill:`url(#${gridId})`});
    const inkLayer = svgElement('g',{});
    paper.append(defs,background,inkLayer);
    panel.querySelector('.work-paper-frame').append(paper);

    const colors = ['ink','blue','red','green'];
    const color = panel.querySelector('select');
    const action = name => panel.querySelector(`[data-ink-action="${name}"]`);
    let mode = 'text', tool = 'pen', height = 550, strokes = [], undo = [], redo = [];
    let gesture = null;

    function setMode(value) {
      mode = value === 'ink' ? 'ink' : 'text';
      textarea.hidden = mode === 'ink';
      panel.hidden = mode !== 'ink';
      for (const button of all('[data-work-mode]',editor)) button.setAttribute('aria-pressed',String(button.dataset.workMode===mode));
    }
    function setTool(value) {
      tool = value;
      paper.dataset.inkTool = tool;
      for (const button of all('[data-ink-tool]',panel)) button.setAttribute('aria-pressed',String(button.dataset.inkTool===tool));
    }
    function setHeight(value) {
      height = value;
      paper.setAttribute('viewBox',`0 0 1000 ${height}`);
      paper.setAttribute('width','1000');
      paper.setAttribute('height',String(height));
      background.setAttribute('height',String(height));
      action('more').disabled = height >= 12550;
    }
    function pathData(points) {
      const path = points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');
      return points.length===1 ? path+' l .01 .01' : path;
    }
    function inkPath(stroke) {
      return svgElement('path',{d:pathData(stroke.points),'data-ink-color':stroke.color,fill:'none','stroke-width':'2.5','stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
    }
    function render() {
      inkLayer.replaceChildren(...strokes.map(inkPath));
      action('undo').disabled = !undo.length;
      action('redo').disabled = !redo.length;
      action('clear').disabled = !strokes.length;
      editor.classList.toggle('has-ink',strokes.length>0);
    }
    function remember(before) {
      undo.push(before);
      if (undo.length>40) undo.shift();
      redo=[];
      render();
      scheduleSave();
    }
    function point(event) {
      const rect = paper.getBoundingClientRect();
      return {x:Math.round(Math.max(0,Math.min(1000,(event.clientX-rect.left)*1000/rect.width))),
        y:Math.round(Math.max(0,Math.min(height,(event.clientY-rect.top)*height/rect.height)))};
    }
    function eraseAt(point) {
      const radius = 10 * 1000 / paper.getBoundingClientRect().width;
      let index = -1, nearest = radius;
      strokes.forEach((stroke,i)=>{
        const distance = distanceToStroke(stroke,point,{width:1,height:1});
        if (distance<=nearest) { index=i; nearest=distance; }
      });
      if (index>=0) {
        strokes=strokes.filter((_,i)=>i!==index);
        render();
      }
    }
    paper.addEventListener('pointerdown',event=>{
      if (gesture || !event.isPrimary || (event.button!==0 && event.button!==5)) return;
      event.preventDefault(); event.stopPropagation();
      paper.focus({preventScroll:true});
      paper.setPointerCapture(event.pointerId);
      const start = point(event);
      const erasing = tool==='erase' || event.button===5 || (event.buttons&32)!==0;
      gesture = {id:event.pointerId,before:strokes,erasing};
      if (erasing) eraseAt(start);
      else {
        gesture.stroke={color:color.value,points:[start]};
        gesture.path=inkPath(gesture.stroke);
        inkLayer.append(gesture.path);
      }
    });
    paper.addEventListener('pointermove',event=>{
      if (gesture?.id!==event.pointerId) return;
      event.stopPropagation();
      const events = event.getCoalescedEvents?.();
      for (const sample of events?.length ? events : [event]) {
        const next=point(sample);
        if (gesture.erasing) eraseAt(next);
        else {
          const points=gesture.stroke.points, last=points.at(-1);
          if (Math.hypot(next.x-last.x,next.y-last.y)>=1.5) points.push(next);
        }
      }
      if (!gesture.erasing) gesture.path.setAttribute('d',pathData(gesture.stroke.points));
    });
    function finish(event) {
      if (gesture?.id!==event.pointerId) return;
      event.stopPropagation();
      const {before,stroke}=gesture;
      gesture=null;
      if (stroke) strokes=[...strokes,stroke];
      if (strokes!==before) remember(before);
    }
    for (const name of ['pointerup','pointercancel','lostpointercapture']) paper.addEventListener(name,finish);

    for (const button of all('[data-work-mode]',editor)) button.addEventListener('click',()=>{
      setMode(button.dataset.workMode);
      if (mode==='ink' && activeTool!=='read') chooseTool('read');
      scheduleSave();
    });
    for (const button of all('[data-ink-tool]',panel)) button.addEventListener('click',()=>setTool(button.dataset.inkTool));
    action('undo').addEventListener('click',()=>{
      if (!undo.length) return;
      redo.push(strokes); strokes=undo.pop(); render(); scheduleSave();
    });
    action('redo').addEventListener('click',()=>{
      if (!redo.length) return;
      undo.push(strokes); strokes=redo.pop(); render(); scheduleSave();
    });
    action('clear').addEventListener('click',()=>{
      if (!strokes.length) return;
      const before=strokes; strokes=[]; remember(before);
    });
    action('more').addEventListener('click',()=>{setHeight(Math.min(height+400,12550));scheduleSave();});
    editor.addEventListener('keydown',event=>{
      if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='z' && !event.target.closest('textarea,input,select')) {
        event.preventDefault(); event.stopPropagation(); action(event.shiftKey?'redo':'undo').click();
      }
    });
    textarea.addEventListener('input',()=>{
      editor.classList.toggle('has-text',Boolean(textarea.value));
      scheduleSave();
    });
    function restore(saved) {
      setHeight(Number.isInteger(saved?.height) ? Math.max(550,Math.min(12550,saved.height)) : 550);
      strokes = Array.isArray(saved?.strokes) ? saved.strokes.filter(stroke=>
        stroke && colors.includes(stroke.color) && Array.isArray(stroke.points) && stroke.points.length>0 &&
        stroke.points.every(p=>p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x>=0 && p.x<=1000 && p.y>=0 && p.y<=height)
      ) : [];
      undo=[]; redo=[]; gesture=null;
      editor.classList.toggle('has-text',Boolean(textarea.value));
      setTool('pen'); setMode(saved?.mode); render();
    }
    restore();
    return {element:editor,textarea,capture:()=>({mode,height,strokes}),restore,
      focus:()=>mode==='ink'?paper.focus({preventScroll:true}):textarea.focus({preventScroll:true})};
  }

  function setupWork() {
    challenges.forEach((challenge,index) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'student-work';
      const label = document.createElement('label');
      const textarea = document.createElement('textarea');
      textarea.id = 'work-' + index;
      textarea.rows = 7;
      textarea.maxLength = 20000;
      textarea.placeholder = 'Escribe tu desarrollo, dudas o ideas…';
      label.htmlFor = textarea.id;
      label.textContent = 'Mi desarrollo';
      wrapper.append(label,textarea);
      challenge.insertBefore(wrapper, challenge.querySelector('.challenge-hint'));
    });
    for (const textarea of all('.student-work textarea,.generator-work textarea',article)) {
      const wrapper = textarea.parentElement;
      const label = wrapper.querySelector('label');
      const heading = document.createElement('div');
      heading.className = 'work-heading';
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'expand-work';
      expand.textContent = '⤢ Ampliar';
      expand.setAttribute('aria-label','Ampliar área de desarrollo');
      label.before(heading);
      heading.append(label,expand);
      textarea.setAttribute('aria-label',label.textContent);
      const work = createWorkEditor(textarea);
      workEditors.set(textarea.id,work);
      expand.addEventListener('click',() => {
        expandedWork={work,wrapper};
        const context=textarea.closest('.challenge')?.querySelector('h3')?.textContent ||
          $('generator-problem-title').textContent || 'Ejercicio aleatorio';
        $('work-dialog-context').textContent=context;
        $('work-dialog-body').append(work.element);
        $('work-dialog').showModal();
        work.focus();
      });
    }
  }
  $('work-dialog-close').addEventListener('click',() => $('work-dialog').close());
  $('work-dialog').addEventListener('close',() => {
    if (expandedWork) expandedWork.wrapper.append(expandedWork.work.element);
    expandedWork=null;
    save();
  });

  $('clear-page').addEventListener('click',() => $('clear-dialog').showModal());
  $('clear-cancel').addEventListener('click',() => $('clear-dialog').close());
  $('clear-annotations-confirm').addEventListener('click',() => {
    $('clear-dialog').close();
    if (annotations.strokes.length || annotations.notes.length) {
      mutateAnnotations(() => { annotations={strokes:[],notes:[]}; });
      toggleAnnotations(false);
    }
    save();
    if(storageAvailable) $('save-status').textContent='✓ Anotaciones borradas';
  });
  $('clear-session-confirm').addEventListener('click',() => {
    $('clear-dialog').close();
    if (!initialState) return;
    const fresh = copy(initialState);
    fresh.dark = dark;
    fresh.reading = document.body.classList.contains('reading-only');
    fresh.scroll = window.scrollY;
    currentStroke = null;
    applyState(fresh);
    practice?.reset();
    if ($('feedback')) $('feedback').textContent='';
    chooseTool('read');
    toggleAnnotations(false);
    save();
    if(storageAvailable) $('save-status').textContent='✓ Sesión reiniciada';
  });
  function capture() {
    return {
      version: VERSION, week: WEEK, savedAt: new Date().toISOString(),
      dark, reading: document.body.classList.contains('reading-only'),
      annotations: copy(annotations),
      mapOpen: $('mapa-conceptual').open,
      details: detailsList.map(detail => detail.open),
      controls: controlList.map(control => control.type === 'checkbox' ? control.checked : control.value),
      work: challenges.map((_,index) => $('work-'+index).value),
      handwriting: Object.fromEntries([...workEditors].map(([id,work])=>[id,work.capture()])),
      questions: questionList.map(question => {
        const feedback = question.querySelector('.learning-feedback');
        return {
          value: question.querySelector('input[type=text]')?.value ?? question.querySelector('input[type=radio]:checked')?.value ?? '',
          checked: !feedback.hidden && ['correct','incorrect'].includes(feedback.dataset.state),
          hints: all('.learning-hints li',question).filter(hint=>!hint.hidden).length,
          solution: !question.querySelector('.learning-solution').hidden
        };
      }),
      practice: practice?.capture(),
      scroll: window.scrollY
    };
  }
  function updateProgress() {
    const solved = questionList.filter(question => question.dataset.solved === 'true').length;
    $('progress-label').textContent = solved + ' / ' + questionList.length;
    $('progress-meter').max = questionList.length;
    $('progress-meter').value = solved;
  }
  function save() {
    if (applying) return;
    clearTimeout(saveTimer);
    updateProgress();
    try {
      localStorage.setItem(STORAGE_KEY,JSON.stringify(capture()));
      storageAvailable = true;
      $('save-status').textContent = '✓ Guardado en este dispositivo';
      $('save-status').dataset.error = 'false';
    } catch {
      storageAvailable = false;
      $('save-status').textContent = 'Guardado local no disponible · descarga tu sesión';
      $('save-status').dataset.error = 'true';
    }
  }
  function scheduleSave() {
    if (applying) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save,350);
  }
  function validPoint(point) {
    return point && Number.isFinite(point.x) && Number.isFinite(point.y) && point.x>=0 && point.x<=1 && point.y>=0 && point.y<=1;
  }
  function validatedAnnotations(value) {
    const clean = { strokes: [], notes: [] };
    if (!value || !Array.isArray(value.strokes) || !Array.isArray(value.notes)) return clean;
    clean.strokes = value.strokes.slice(0,4000).filter(stroke =>
      stroke && typeof stroke.block === 'string' && ['pen','highlight','underline'].includes(stroke.mode) &&
      /^#[a-f0-9]{6}$/i.test(stroke.color) && Number.isFinite(stroke.width) && stroke.width>=1 && stroke.width<=12 &&
      Array.isArray(stroke.points) && stroke.points.length>0 && stroke.points.length<=4000 && stroke.points.every(validPoint)
    ).map(stroke => ({block:stroke.block,mode:stroke.mode,color:stroke.color,width:stroke.width,points:stroke.points.map(p=>({x:p.x,y:p.y}))}));
    const noteMap = new Map();
    for (const note of value.notes.slice(0,1000)) {
      if (note && typeof note.block === 'string' && typeof note.text === 'string') {
        noteMap.set(note.block, {block:note.block,text:note.text.slice(0,12000)});
      }
    }
    clean.notes = [...noteMap.values()];
    return clean;
  }
  function applyState(state) {
    if (!state || state.version !== VERSION || state.week !== WEEK) throw new Error(`El archivo no corresponde a una sesión de la semana ${WEEK}.`);
    applying = true;
    try {
      annotations = validatedAnnotations(state.annotations);
      undoStack = []; redoStack = [];
      setTheme(state.dark);
      setReading(state.reading);
      all('[data-reset-activity]',article).forEach(button=>button.click());
      for (let i=0;i<questionList.length;i++) {
        const q = questionList[i], saved = state.questions?.[i];
        if (!saved) continue;
        const number = q.querySelector('input[type=text]');
        const radios = all('input[type=radio]',q);
        if (number) number.value = String(saved.value ?? '').slice(0,100);
        else radios.forEach(radio => radio.checked = radio.value === String(saved.value));
        if (saved.checked) q.querySelector('[data-check]').click();
        const hints = Math.max(0,Math.min(all('.learning-hints li',q).length,Number(saved.hints)||0));
        for (let j=0;j<hints;j++) q.querySelector('[data-hint]').click();
        if (saved.solution) q.querySelector('[data-solution]').click();
      }
      detailsList.forEach((detail,index) => { if (typeof state.details?.[index] === 'boolean') detail.open = state.details[index]; });
      $('mapa-conceptual').open = state.mapOpen === true;
      // Select functions before setting their ranges: a function change resets its controls.
      for (let i=0;i<controlList.length;i++) {
        const control = controlList[i], value = state.controls?.[i];
        if (control.tagName==='SELECT' && typeof value==='string' && all('option',control).some(option=>option.value===value)) {
          control.value = value; control.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }
      for (let i=0;i<controlList.length;i++) {
        const control=controlList[i],value=state.controls?.[i];
        if (control.type==='range' && typeof value==='string' && Number.isFinite(Number(value))) {
          control.value = value; control.dispatchEvent(new Event('input',{bubbles:true}));
        } else if (control.type==='checkbox' && typeof value==='boolean') {
          control.checked=value; control.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }
      challenges.forEach((_,index)=>{ $('work-'+index).value=typeof state.work?.[index]==='string'?state.work[index].slice(0,20000):''; });
      if (state.practice) practice?.restore(state.practice);
      for (const [id,work] of workEditors) work.restore(state.handwriting?.[id]);
      renderAnnotations();
      updateProgress();
      if (!location.hash && Number.isFinite(state.scroll) && state.scroll>=0) requestAnimationFrame(()=>window.scrollTo(0,state.scroll));
    } finally { applying = false; }
  }
  $('save-session').addEventListener('click', () => {
    save();
    const file = new Blob([JSON.stringify(capture(),null,2)],{type:'application/json'});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href=url; link.download=`calculo-semana-${WEEK}-sesion.json`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
  $('load-session').addEventListener('click', () => $('session-file').click());
  $('session-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size>20*1024*1024) throw new Error('El archivo es demasiado grande.');
      const state=JSON.parse(await file.text());
      if (!state || state.version!==VERSION || state.week!==WEEK) throw new Error(`El archivo no corresponde a una sesión de la semana ${WEEK}.`);
      applyState(state);
      save();
      $('save-status').textContent=storageAvailable?'✓ Sesión cargada y guardada':'Sesión cargada · descarga para conservarla';
    } catch (error) {
      $('save-status').textContent='No se pudo cargar la sesión. '+error.message;
      $('save-status').dataset.error='true';
    } finally { event.target.value=''; }
  });
  $('print-notebook').addEventListener('click', () => window.print());
  document.addEventListener('keydown',event=>{
    if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='z' && !event.target.closest('textarea,input,select,[contenteditable]')) {
      event.preventDefault();
      event.shiftKey?redo():undo();
    }
    if (event.key==='Escape' && !document.querySelector('dialog[open]')) chooseTool('read');
  });

  function mount() {
    identifyBlocks();
    setupWork();
    chooseTool('read');
    setTheme(dark);
    initialState = capture();
    try {
      const saved=localStorage.getItem(STORAGE_KEY);
      if (saved) applyState(JSON.parse(saved));
    } catch { storageAvailable=false; }
    article.addEventListener('input',scheduleSave);
    article.addEventListener('change',scheduleSave);
    article.addEventListener('click',scheduleSave);
    article.addEventListener('toggle',scheduleSave,true);
    article.addEventListener('practicechange',scheduleSave);
    article.addEventListener('practiceexercisechange',()=>{
      const work=workEditors.get('generator-work');
      work.restore({mode:work.capture().mode});
      scheduleSave();
    });
    window.addEventListener('scroll',scheduleSave,{passive:true});
    window.addEventListener('pagehide',save);
    save();
    if (window.self!==window.top) {
      const direct=document.createElement('a');
      direct.href=location.href; direct.target='_blank'; direct.rel='noopener';
      direct.textContent='Abrir en otra pestaña';
      direct.className='direct-link';
      document.querySelector('.notebook-top-actions').append(direct);
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount);
  else mount();
})();
