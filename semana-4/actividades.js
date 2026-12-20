(() => {
  function parseNumber(value) {
    const text = value.trim().replace(/−/g, '-').replace(/,/g, '.');
    const number = '[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)';
    if (new RegExp('^' + number + '$').test(text)) return Number(text);
    const fraction = text.match(new RegExp('^(' + number + ')\\s*/\\s*(' + number + ')$'));
    return fraction && Number(fraction[2]) !== 0 ? Number(fraction[1]) / Number(fraction[2]) : NaN;
  }

  function mountActivity(activity) {
    const questions = [...activity.querySelectorAll('.learning-question')];
    const progress = activity.querySelector('[data-progress]');
    const visual = activity.querySelector('#prediction-visual');
    function updateProgress() {
      const solved = questions.filter(question => question.dataset.solved === 'true').length;
      progress.textContent = solved + ' de ' + questions.length + ' resueltas' +
        (solved === questions.length ? ' · ¡Actividad completada!' : '');
    }
    function revealPrediction() {
      if (visual) visual.hidden = false;
    }
    for (const question of questions) {
      const feedback = question.querySelector('.learning-feedback');
      const solution = question.querySelector('.learning-solution');
      const solutionButton = question.querySelector('[data-solution]');
      const hintButton = question.querySelector('[data-hint]');
      const hints = [...question.querySelectorAll('.learning-hints li')];
      const hintList = question.querySelector('.learning-hints');
      const input = question.querySelector('input[type="text"]');
      let shownHints = 0;
      function showFeedback(state, message, template) {
        feedback.dataset.state = state;
        feedback.textContent = message;
        if (template) feedback.append(template.content.cloneNode(true));
        feedback.hidden = false;
      }
      function check() {
        const selected = question.querySelector('input[type="radio"]:checked');
        const answer = input ? parseNumber(input.value) : selected ? Number(selected.value) : NaN;
        if (!Number.isFinite(answer)) {
          showFeedback('neutral', input ? 'Ingresa un número o una fracción válida.' : 'Selecciona una alternativa antes de comprobar.');
          return;
        }
        const expected = Number(question.dataset.answer);
        const correct = input ? Math.abs(answer - expected) <= .001 : answer === expected;
        question.dataset.solved = String(correct);
        if (input) {
          showFeedback(correct ? 'correct' : 'incorrect', correct ? '¡Correcto! ' : 'Revisa el cálculo y comprueba cada paso. Puedes pedir una pista e intentarlo de nuevo.');
          if (correct) {
            const explanation = solution.cloneNode(true);
            explanation.hidden = false;
            feedback.append(explanation);
          }
        } else {
          const template = question.querySelector('template[data-option-feedback="' + answer + '"]');
          showFeedback(correct ? 'correct' : 'incorrect', correct ? '¡Correcto! ' : 'Inténtalo de nuevo. ', template);
        }
        revealPrediction();
        updateProgress();
      }
      question.querySelector('[data-check]').addEventListener('click', check);
      if (input) input.addEventListener('keydown', event => {
        if (event.key === 'Enter') { event.preventDefault(); check(); }
      });
      hintButton.addEventListener('click', () => {
        if (shownHints >= hints.length) return;
        hintList.hidden = false;
        hints[shownHints++].hidden = false;
        hintButton.disabled = shownHints === hints.length;
        hintButton.textContent = hintButton.disabled ? 'Todas las pistas visibles' : 'Ver pista ' + (shownHints + 1) + ' de ' + hints.length;
      });
      solutionButton.addEventListener('click', () => {
        solution.hidden = !solution.hidden;
        solutionButton.textContent = solution.hidden ? 'Ver solución' : 'Ocultar solución';
        revealPrediction();
      });
      activity.querySelector('[data-reset-activity]').addEventListener('click', () => {
        question.querySelectorAll('input[type="radio"]').forEach(radio => { radio.checked = false; });
        if (input) input.value = '';
        delete question.dataset.solved;
        feedback.hidden = true;
        feedback.textContent = '';
        solution.hidden = true;
        solutionButton.textContent = 'Ver solución';
        hintList.hidden = true;
        hints.forEach(hint => { hint.hidden = true; });
        shownHints = 0;
        hintButton.disabled = false;
        hintButton.textContent = 'Ver pista 1 de ' + hints.length;
        if (visual) visual.hidden = true;
        updateProgress();
      });
    }
  }
  function mount() {
    document.querySelectorAll('.learning-activity').forEach(mountActivity);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
