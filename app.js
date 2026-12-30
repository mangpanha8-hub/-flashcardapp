(function () {
  'use strict';

  const STORAGE_KEY = 'flashcard_sets';
  const THEME_KEY = 'flashcard_theme';

  // ---------- State ----------
  let sets = loadSets();
  let currentSetId = null;
  let editingSetId = null;
  let tempCards = [];

  // ---------- Flashcard mode state ----------
  let flashOrder = [];
  let flashIndex = 0;
  let isFlipped = false;

  // ---------- Quiz mode state ----------
  let quizCards = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizCurrentQuestion = null;

  // ---------- DOM ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // ---------- Storage ----------
  function loadSets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = seedData();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : seedData();
    } catch (e) {
      return seedData();
    }
  }

  function saveSets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function seedData() {
    const science = {
      id: uid(),
      title: 'Basic Science Terms',
      description: 'Core terminology from biology, chemistry, and physics.',
      createdAt: Date.now(),
      cards: [
        { term: 'Photosynthesis', definition: 'The process by which plants convert light energy into chemical energy.' },
        { term: 'Atom', definition: 'The smallest unit of a chemical element.' },
        { term: 'Gravity', definition: 'The attractive force between masses.' },
        { term: 'DNA', definition: 'The molecule that carries genetic instructions.' },
        { term: 'Erosion', definition: 'The process by which wind or water wears away rock and soil.' },
      ],
    };
    const spanish = {
      id: uid(),
      title: 'Common Spanish Words',
      description: 'Everyday vocabulary to build your Spanish fluency.',
      createdAt: Date.now(),
      cards: [
        { term: 'Hola', definition: 'Hello' },
        { term: 'Gracias', definition: 'Thank you' },
        { term: 'Adiós', definition: 'Goodbye' },
        { term: 'Casa', definition: 'House' },
        { term: 'Amigo', definition: 'Friend' },
        { term: 'Comer', definition: 'To eat' },
      ],
    };
    return [science, spanish];
  }

  // ---------- Theme ----------
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    $('#themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  // ---------- Routing / Views ----------
  function showView(name) {
    $$('.view').forEach((view) => {
      const isActive = view.id === 'view-' + name;
      view.classList.toggle('active', isActive);
      view.classList.toggle('hidden', !isActive);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Rendering: Dashboard ----------
  function renderDashboard() {
    const searchTerm = $('#setSearch').value.trim().toLowerCase();
    const grid = $('#setsGrid');
    grid.innerHTML = '';

    const filtered = sets.filter((s) => !searchTerm || s.title.toLowerCase().includes(searchTerm));
    $('#emptyState').classList.toggle('hidden', filtered.length > 0);
    if (filtered.length === 0) return;

    filtered.forEach((set) => {
      const card = document.createElement('div');
      card.className = 'set-card';
      const count = set.cards.length;

      const title = document.createElement('h3');
      title.textContent = set.title;

      const desc = document.createElement('p');
      desc.textContent = set.description || 'No description provided.';

      const meta = document.createElement('div');
      meta.className = 'card-meta';
      meta.innerHTML = `<span>${count} card${count === 1 ? '' : 's'}</span><span>${new Date(set.createdAt).toLocaleDateString()}</span>`;

      const actions = document.createElement('div');
      actions.className = 'set-actions';
      const studyBtn = document.createElement('button');
      studyBtn.className = 'btn btn-sm btn-primary';
      studyBtn.textContent = 'Study';
      studyBtn.addEventListener('click', (e) => { e.stopPropagation(); startSetStudy(set.id); });
      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-sm btn-outline';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', (e) => { e.stopPropagation(); openEditor(set.id); });
      actions.appendChild(studyBtn);
      actions.appendChild(editBtn);

      card.append(title, desc, meta, actions);
      card.addEventListener('click', () => startSetStudy(set.id));
      grid.appendChild(card);
    });
  }

  // ---------- Editor ----------
  function openEditor(setId) {
    editingSetId = setId || null;
    const set = setId ? sets.find((s) => s.id === setId) : null;

    $('#editorTitle').textContent = set ? 'Edit Study Set' : 'Create New Set';
    $('#setForm').reset();
    $('#setTitle').value = set ? set.title : '';
    $('#setDesc').value = set ? set.description || '' : '';
    $('#deleteSetBtn').style.display = set ? '' : 'none';

    tempCards = set ? set.cards.map((c) => ({ term: c.term, definition: c.definition })) : [{ term: '', definition: '' }];
    renderTempCards();
    showView('editor');
  }

  function renderTempCards() {
    const list = $('#cardsList');
    list.innerHTML = '';
    if (tempCards.length === 0) {
      tempCards.push({ term: '', definition: '' });
    }

    tempCards.forEach((card, index) => {
      const item = document.createElement('div');
      item.className = 'card-item';

      const termInput = document.createElement('input');
      termInput.type = 'text';
      termInput.placeholder = 'Term';
      termInput.value = card.term;
      termInput.addEventListener('input', () => { card.term = termInput.value; });

      const defInput = document.createElement('input');
      defInput.type = 'text';
      defInput.placeholder = 'Definition';
      defInput.value = card.definition;
      defInput.addEventListener('input', () => { card.definition = defInput.value; });

      const actions = document.createElement('div');
      actions.className = 'card-actions';

      const dupBtn = document.createElement('button');
      dupBtn.className = 'btn btn-sm btn-ghost';
      dupBtn.textContent = 'Duplicate';
      dupBtn.title = 'Duplicate card';
      dupBtn.addEventListener('click', () => {
        tempCards.splice(index, 0, { term: card.term, definition: card.definition });
        renderTempCards();
      });

      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-sm btn-danger';
      delBtn.textContent = 'Delete';
      delBtn.title = 'Delete card';
      delBtn.addEventListener('click', () => {
        tempCards.splice(index, 1);
        if (tempCards.length === 0) tempCards.push({ term: '', definition: '' });
        renderTempCards();
      });

      actions.appendChild(dupBtn);
      actions.appendChild(delBtn);

      item.append(termInput, defInput, actions);
      list.appendChild(item);
    });
  }

  $('#setForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = $('#setTitle').value.trim();
    const description = $('#setDesc').value.trim();
    const cards = tempCards.filter((c) => c.term.trim() && c.definition.trim());
    if (cards.length === 0) {
      alert('Please add at least one complete flashcard (term and definition).');
      return;
    }
    if (!title) {
      alert('Please enter a set title.');
      return;
    }

    if (editingSetId) {
      const set = sets.find((s) => s.id === editingSetId);
      if (set) {
        set.title = title;
        set.description = description;
        set.cards = cards;
      }
    } else {
      sets.push({ id: uid(), title, description, cards, createdAt: Date.now() });
    }

    saveSets();
    renderDashboard();
    showView('dashboard');
  });

  $('#cancelEditor').addEventListener('click', () => {
    if (!editingSetId) {
      tempCards = [];
    }
    showView('dashboard');
  });

  $('#deleteSetBtn').addEventListener('click', () => {
    if (!editingSetId) return;
    const set = sets.find((s) => s.id === editingSetId);
    if (!set) return;
    if (confirm(`Delete "${set.title}" and all its cards?`)) {
      sets = sets.filter((s) => s.id !== editingSetId);
      saveSets();
      editingSetId = null;
      renderDashboard();
      showView('dashboard');
    }
  });

  $('#addCard').addEventListener('click', () => {
    tempCards.push({ term: '', definition: '' });
    renderTempCards();
  });

  // ---------- Study Mode ----------
  function startSetStudy(setId) {
    const set = sets.find((s) => s.id === setId);
    if (!set) return;
    currentSetId = setId;

    $('#studySetTitle').textContent = set.title;
    $('#studySetDesc').textContent = set.description || '';
    $('#studyDeleteBtn').style.display = '';

    initFlashcards(set);
    initQuiz(set);

    // Reset to flashcard tab
    activateMode('flashcard');
    showView('study');
  }

  function initFlashcards(set) {
    flashOrder = set.cards.map((_, i) => i);
    shuffleArray(flashOrder);
    flashIndex = 0;
    isFlipped = false;
    $('#flipCard').classList.remove('flipped');
    updateFlashDisplay();
  }

  function updateFlashDisplay() {
    const set = sets.find((s) => s.id === currentSetId);
    if (!set) return;
    const idx = flashOrder[flashIndex];
    const card = set.cards[idx];
    if (!card) return;
    $('#cardTerm').textContent = card.term;
    $('#cardDef').textContent = card.definition;
    $('#cardCounter').textContent = `Card ${flashIndex + 1} of ${flashOrder.length}`;
  }

  function flipFlashcard() {
    $('#flipCard').classList.toggle('flipped');
    isFlipped = $('#flipCard').classList.contains('flipped');
  }

  function goFlash(direction) {
    const set = sets.find((s) => s.id === currentSetId);
    if (!set || set.cards.length === 0) return;
    if (direction === 'prev') {
      flashIndex = (flashIndex - 1 + flashOrder.length) % flashOrder.length;
    } else {
      flashIndex = (flashIndex + 1) % flashOrder.length;
    }
    isFlipped = false;
    $('#flipCard').classList.remove('flipped');
    updateFlashDisplay();
  }

  function shuffleFlashcards() {
    shuffleArray(flashOrder);
    flashIndex = 0;
    isFlipped = false;
    $('#flipCard').classList.remove('flipped');
    updateFlashDisplay();
  }

  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // ---------- Quiz Mode ----------
  function initQuiz(set) {
    quizCards = set.cards.slice();
    shuffleArray(quizCards);
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;
    quizCurrentQuestion = null;

    $('#quizSummary').classList.add('hidden');
    $('#quizQuestion').classList.remove('hidden');
    $('#quizNext').classList.add('hidden');

    if (quizCards.length === 0) {
      $('#quizQuestion').classList.add('hidden');
      $('#quizSummary').classList.remove('hidden');
      $('#quizFinalScore').textContent = '0';
      $('#quizFinalTotal').textContent = '0';
      return;
    }

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const set = sets.find((s) => s.id === currentSetId);
    if (!set) return;

    quizAnswered = false;
    $('#quizFeedback').classList.add('hidden');
    $('#quizNext').classList.add('hidden');
    $('#quizFeedback').textContent = '';

    const total = quizCards.length;
    $('#quizTotal').textContent = total;
    $('#quizScore').textContent = quizScore;
    $('#quizProgressFill').style.width = `${(quizIndex / total) * 100}%`;

    const current = quizCards[quizIndex];
    const correct = current.definition;

    // Build options: 1 correct + 3 wrong (or fewer if not enough cards)
    const wrongCandidates = quizCards.filter((c) => c.id !== current.id && c.definition !== correct);
    shuffleArray(wrongCandidates);
    let wrong = wrongCandidates.slice(0, 3).map((c) => c.definition);
    if (wrong.length < 3 && quizCards.length > 1) {
      // Fallback: include all unique definitions
      const uniqueDefs = new Set(quizCards.map((c) => c.definition));
      wrong = wrong.concat(
        Array.from(uniqueDefs).filter((d) => d !== correct && !wrong.includes(d)).slice(0, 3)
      );
    }
    // If still not enough options (very small set), pad with a generic distractor
    if (wrong.length < 3) {
      let i = 1;
      while (wrong.length < 3) {
        const filler = `${correct} (variant ${i++})`;
        if (!wrong.includes(filler)) wrong.push(filler);
      }
    }

    const options = [correct, ...wrong];
    shuffleArray(options);
    quizCurrentQuestion = { current, options };

    $('#quizQuestion .quiz-term').textContent = current.term;
    const optionsEl = $('#quizOptions');
    optionsEl.innerHTML = '';

    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.textContent = opt;
      btn.addEventListener('click', () => answerQuiz(btn, opt));
      optionsEl.appendChild(btn);
    });
  }

  function answerQuiz(btn, choice) {
    if (quizAnswered) return;
    quizAnswered = true;

    const correct = quizCurrentQuestion.current.definition;
    const allButtons = $$('#quizOptions button');

    allButtons.forEach((b) => { b.disabled = true; });

    const correctBtn = allButtons.find((b) => b.textContent === correct);
    if (correctBtn) correctBtn.classList.add('correct');

    if (choice === correct) {
      quizScore += 1;
      $('#quizFeedback').textContent = 'Correct!';
      $('#quizFeedback').className = 'quiz-feedback correct';
    } else {
      btn.classList.add('wrong');
      $('#quizFeedback').textContent = `Not quite. The correct answer is: ${correct}`;
      $('#quizFeedback').className = 'quiz-feedback wrong';
    }

    $('#quizFeedback').classList.remove('hidden');
    $('#quizScore').textContent = quizScore;
    $('#quizNext').classList.remove('hidden');

    const isLast = quizIndex === quizCards.length - 1;
    $('#quizNext').textContent = isLast ? 'See Results →' : 'Next Question →';
  }

  function nextQuizQuestion() {
    if (quizIndex === quizCards.length - 1) {
      showQuizSummary();
      return;
    }
    quizIndex += 1;
    renderQuizQuestion();
  }

  function showQuizSummary() {
    $('#quizQuestion').classList.add('hidden');
    $('#quizSummary').classList.remove('hidden');

    const total = quizCards.length;
    const pct = Math.round((quizScore / total) * 100);
    $('#quizFinalScore').textContent = quizScore;
    $('#quizFinalTotal').textContent = total;
    let message = '';
    if (pct === 100) message = 'Perfect score! You really know your stuff. 🎉';
    else if (pct >= 80) message = 'Great job! Almost perfect.';
    else if (pct >= 60) message = 'Good effort. Keep practicing.';
    else message = 'Keep going — review the cards and try again!';
    $('#quizResultText').textContent = message;
  }

  // ---------- Mode Tabs ----------
  function activateMode(mode) {
    $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === mode));
    $('#mode-flashcard').classList.toggle('active', mode === 'flashcard');
    $('#mode-flashcard').classList.toggle('hidden', mode !== 'flashcard');
    $('#mode-quiz').classList.toggle('active', mode === 'quiz');
    $('#mode-quiz').classList.toggle('hidden', mode !== 'quiz');
  }

  // ---------- Event wiring ----------
  $('#openCreate').addEventListener('click', () => openEditor(null));
  $('#backToDashboard').addEventListener('click', () => showView('dashboard'));
  $('#backFromStudy').addEventListener('click', () => {
    showView('dashboard');
    renderDashboard();
  });

  $('#themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  $('#setSearch').addEventListener('input', renderDashboard);

  // Flashcard controls
  $('#cardNext').addEventListener('click', () => goFlash('next'));
  $('#cardPrev').addEventListener('click', () => goFlash('prev'));
  $('#cardShuffle').addEventListener('click', shuffleFlashcards);
  $('#flipCard').addEventListener('click', flipFlashcard);

  // Quiz controls
  $('#quizNext').addEventListener('click', nextQuizQuestion);
  $('#quizRetake').addEventListener('click', () => {
    const set = sets.find((s) => s.id === currentSetId);
    if (set) initQuiz(set);
  });
  $('#quizBackToCards').addEventListener('click', () => activateMode('flashcard'));

  // Study delete
  $('#studyDeleteBtn').addEventListener('click', () => {
    const set = sets.find((s) => s.id === currentSetId);
    if (!set) return;
    if (confirm(`Delete "${set.title}" and all its cards?`)) {
      sets = sets.filter((s) => s.id !== currentSetId);
      saveSets();
      currentSetId = null;
      showView('dashboard');
      renderDashboard();
    }
  });

  // Mode tabs
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => activateMode(tab.dataset.mode));
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    if (currentSetId) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (document.getElementById('mode-flashcard').classList.contains('active')) flipFlashcard();
      } else if (e.key === 'ArrowRight') {
        if (document.getElementById('mode-flashcard').classList.contains('active')) goFlash('next');
      } else if (e.key === 'ArrowLeft') {
        if (document.getElementById('mode-flashcard').classList.contains('active')) goFlash('prev');
      }
    }

    // Quiz keyboard: 1-4 for options
    if (currentSetId && $('#mode-quiz').classList.contains('active') && !quizAnswered) {
      const digits = ['1', '2', '3', '4'];
      if (digits.includes(e.key)) {
        const idx = digits.indexOf(e.key);
        const btn = $('#quizOptions button');
        if (btn && $('#quizOptions button').children.length > idx) {
          const buttons = Array.from($('#quizOptions button'));
          if (buttons[idx]) buttons[idx].click();
        }
      }
    }
  });

  // ---------- Init ----------
  function init() {
    initTheme();
    renderDashboard();
  }

  init();
})();
