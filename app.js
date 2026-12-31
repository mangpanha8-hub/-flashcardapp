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
      let sets = [];
      if (!raw) {
        sets = seedData();
      } else {
        const parsed = JSON.parse(raw);
        sets = Array.isArray(parsed) ? parsed : seedData();
      }

      // Merge default sets so both always have 50 cards, even if an older
      // version is already saved in localStorage. Custom user sets are kept.
      const defaults = seedData();
      const result = [];
      defaults.forEach((def) => {
        const existing = sets.find((s) => s.title === def.title);
        if (!existing) {
          result.push(def);
        } else if (
          !existing.cards ||
          existing.cards.length !== def.cards.length ||
          !existing.notes
        ) {
          // Upgrade an outdated default set, preserving its id.
          result.push({
            ...existing,
            title: def.title,
            description: def.description,
            notes: def.notes,
            cards: def.cards,
          });
        } else {
          result.push(existing);
        }
      });
      // Keep any custom sets that are not one of the two defaults.
      sets.forEach((s) => {
        if (!defaults.some((d) => d.title === s.title)) {
          result.push(s);
        }
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
      return result;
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
      description: 'Core terminology across biology, physics, chemistry, and Earth/space science.',
      notes: "Biology: cells are life's basic units; DNA carries genetic instructions; photosynthesis converts light to chemical energy. Physics: gravity attracts masses; velocity is speed with direction; kinetic energy is energy of motion. Chemistry: atoms are the smallest units of elements; the periodic table orders elements by atomic number; acids have pH below 7. Earth/space: the water cycle moves water via evaporation and condensation; the solar system is the Sun plus orbiting planets.",
      createdAt: Date.now(),
      cards: [
        { id: uid(), term: 'Photosynthesis', definition: 'The process by which plants convert light energy into chemical energy.' },
        { id: uid(), term: 'Cell', definition: 'The basic structural and functional unit of life.' },
        { id: uid(), term: 'DNA', definition: 'The molecule that carries genetic instructions in all living organisms.' },
        { id: uid(), term: 'Mitochondria', definition: 'The organelle known as the powerhouse of the cell, producing ATP.' },
        { id: uid(), term: 'Chloroplast', definition: 'The organelle in plant cells where photosynthesis takes place.' },
        { id: uid(), term: 'Ecosystem', definition: 'A community of living organisms interacting with their physical environment.' },
        { id: uid(), term: 'Mitosis', definition: 'Cell division that produces two genetically identical daughter cells.' },
        { id: uid(), term: 'Osmosis', definition: 'The diffusion of water across a selectively permeable membrane.' },
        { id: uid(), term: 'Prokaryote', definition: 'A single-celled organism without a nucleus or membrane-bound organelles.' },
        { id: uid(), term: 'Eukaryote', definition: 'An organism whose cells contain a nucleus and membrane-bound organelles.' },
        { id: uid(), term: 'Gene', definition: 'A segment of DNA that codes for a specific protein or trait.' },
        { id: uid(), term: 'Chromosome', definition: 'A thread-like structure of DNA and proteins found in the nucleus.' },
        { id: uid(), term: 'Enzyme', definition: 'A biological catalyst that speeds up chemical reactions in living organisms.' },
        { id: uid(), term: 'Aerobic Respiration', definition: 'The process cells use to convert glucose and oxygen into ATP, carbon dioxide, and water.' },
        { id: uid(), term: 'Food Chain', definition: 'A linear sequence showing how energy and nutrients pass from one organism to another.' },
        { id: uid(), term: 'Gravity', definition: 'The attractive force between two masses.' },
        { id: uid(), term: 'Velocity', definition: 'The speed of an object in a specific direction.' },
        { id: uid(), term: 'Acceleration', definition: 'The rate of change of velocity over time.' },
        { id: uid(), term: 'Kinetic Energy', definition: 'The energy an object possesses due to its motion.' },
        { id: uid(), term: 'Potential Energy', definition: 'Stored energy based on an object\'s position or state.' },
        { id: uid(), term: "Newton's First Law", definition: 'An object at rest stays at rest, and an object in motion stays in motion unless acted on by an unbalanced force.' },
        { id: uid(), term: 'Force', definition: 'A push or pull acting on an object, measured in newtons.' },
        { id: uid(), term: 'Light', definition: 'Electromagnetic radiation visible to the human eye.' },
        { id: uid(), term: 'Sound', definition: 'A vibration that travels as a wave through a medium such as air.' },
        { id: uid(), term: 'Refraction', definition: 'The bending of light as it passes from one medium to another.' },
        { id: uid(), term: 'Atom', definition: 'The smallest unit of a chemical element.' },
        { id: uid(), term: 'Molecule', definition: 'Two or more atoms chemically bonded together.' },
        { id: uid(), term: 'Element', definition: 'A pure substance consisting of only one type of atom.' },
        { id: uid(), term: 'Compound', definition: 'A substance formed when two or more different elements chemically bond.' },
        { id: uid(), term: 'Periodic Table', definition: 'A tabular arrangement of chemical elements ordered by atomic number.' },
        { id: uid(), term: 'Solid', definition: 'A state of matter with definite shape and volume.' },
        { id: uid(), term: 'Liquid', definition: 'A state of matter with definite volume but no fixed shape.' },
        { id: uid(), term: 'Gas', definition: 'A state of matter with no fixed shape or volume, expanding to fill its container.' },
        { id: uid(), term: 'Chemical Reaction', definition: 'A process where reactants transform into new products.' },
        { id: uid(), term: 'Acid', definition: 'A substance that donates protons or accepts electrons, with pH below 7.' },
        { id: uid(), term: 'Base', definition: 'A substance that accepts protons or donates hydroxide ions, with pH above 7.' },
        { id: uid(), term: 'Catalyst', definition: 'A substance that speeds up a chemical reaction without being consumed.' },
        { id: uid(), term: 'Isotope', definition: 'Variants of a chemical element with the same protons but different neutrons.' },
        { id: uid(), term: 'Water Cycle', definition: 'The continuous movement of water through evaporation, condensation, and precipitation.' },
        { id: uid(), term: 'Evaporation', definition: 'The process by which liquid water turns into water vapor.' },
        { id: uid(), term: 'Solar System', definition: 'The Sun and all objects gravitationally bound to it, including planets and moons.' },
        { id: uid(), term: 'Galaxy', definition: 'A massive system of stars, gas, dust, and dark matter bound by gravity.' },
        { id: uid(), term: 'Igneous Rock', definition: 'Rock formed from cooled and solidified magma or lava.' },
        { id: uid(), term: 'Sedimentary Rock', definition: 'Rock formed from accumulated and compacted mineral or organic particles.' },
        { id: uid(), term: 'Metamorphic Rock', definition: 'Rock transformed by heat, pressure, or chemical processes deep underground.' },
        { id: uid(), term: 'Weather', definition: 'The short-term atmospheric conditions in a specific place and time.' },
        { id: uid(), term: 'Climate', definition: 'The long-term average of weather patterns in a region.' },
        { id: uid(), term: 'Atmosphere', definition: 'The layer of gases surrounding Earth, held in place by gravity.' },
        { id: uid(), term: 'Tides', definition: 'The rise and fall of sea levels caused by the gravitational pull of the Moon and Sun.' },
        { id: uid(), term: 'Constellation', definition: 'A recognized pattern of stars in the night sky.' },
      ],
    };
    const french = {
      id: uid(),
      title: 'Common French Words',
      description: 'Practical, everyday French vocabulary for greetings, travel, food, and daily life.',
      notes: "Greetings: Bonjour (hello), Bonsoir (good evening), Salut (hi/bye), Au revoir (goodbye), Bonne nuit (good night). Polite: S'il vous plaît (please), Merci (thank you), De rien (you're welcome), Excusez-moi (excuse me). Key verbs: Être (to be), Avoir (to have), Aller (to go), Faire (to do/make). Useful travel: L'aéroport (airport), Un billet (a ticket), L'hôtel (hotel), Où est... (where is...).",
      createdAt: Date.now(),
      cards: [
        { id: uid(), term: 'Bonjour', definition: 'Hello / Good day' },
        { id: uid(), term: 'Bonsoir', definition: 'Good evening' },
        { id: uid(), term: 'Salut', definition: 'Hi / Bye (informal)' },
        { id: uid(), term: 'Au revoir', definition: 'Goodbye' },
        { id: uid(), term: 'Bonne nuit', definition: 'Good night' },
        { id: uid(), term: "S'il vous plaît", definition: 'Please' },
        { id: uid(), term: 'Merci', definition: 'Thank you' },
        { id: uid(), term: 'Merci beaucoup', definition: 'Thank you very much' },
        { id: uid(), term: 'De rien', definition: 'You\'re welcome / It\'s nothing' },
        { id: uid(), term: 'Je vous en prie', definition: 'You\'re welcome (formal)' },
        { id: uid(), term: 'Excusez-moi', definition: 'Excuse me' },
        { id: uid(), term: 'Pardon', definition: 'Sorry / Pardon me' },
        { id: uid(), term: 'Je suis désolé(e)', definition: 'I am sorry' },
        { id: uid(), term: 'Enchanté(e)', definition: 'Nice to meet you' },
        { id: uid(), term: 'Être', definition: 'To be' },
        { id: uid(), term: 'Avoir', definition: 'To have' },
        { id: uid(), term: 'Aller', definition: 'To go' },
        { id: uid(), term: 'Faire', definition: 'To do / To make' },
        { id: uid(), term: 'Dire', definition: 'To say / To tell' },
        { id: uid(), term: 'Vouloir', definition: 'To want' },
        { id: uid(), term: 'Pouvoir', definition: 'To be able to / Can' },
        { id: uid(), term: 'Savoir', definition: 'To know (a fact)' },
        { id: uid(), term: 'Connaître', definition: 'To know (a person or place)' },
        { id: uid(), term: 'Prendre', definition: 'To take / To have (food or drink)' },
        { id: uid(), term: 'Venir', definition: 'To come' },
        { id: uid(), term: 'Zéro', definition: 'Zero' },
        { id: uid(), term: 'Un / Une', definition: 'One' },
        { id: uid(), term: 'Deux', definition: 'Two' },
        { id: uid(), term: 'Trois', definition: 'Three' },
        { id: uid(), term: 'Dix', definition: 'Ten' },
        { id: uid(), term: 'Vingt', definition: 'Twenty' },
        { id: uid(), term: 'Cent', definition: 'One hundred' },
        { id: uid(), term: 'Mille', definition: 'One thousand' },
        { id: uid(), term: 'Lundi', definition: 'Monday' },
        { id: uid(), term: 'Mardi', definition: 'Tuesday' },
        { id: uid(), term: 'Mercredi', definition: 'Wednesday' },
        { id: uid(), term: 'Janvier', definition: 'January' },
        { id: uid(), term: 'Février', definition: 'February' },
        { id: uid(), term: 'Mars', definition: 'March' },
        { id: uid(), term: 'Avril', definition: 'April' },
        { id: uid(), term: 'Mai', definition: 'May' },
        { id: uid(), term: 'Juin', definition: 'June' },
        { id: uid(), term: 'Juillet', definition: 'July' },
        { id: uid(), term: 'Le pain', definition: 'Bread' },
        { id: uid(), term: "L'eau", definition: 'Water' },
        { id: uid(), term: 'Le café', definition: 'Coffee' },
        { id: uid(), term: 'Le fromage', definition: 'Cheese' },
        { id: uid(), term: 'Une pomme', definition: 'An apple' },
        { id: uid(), term: 'Le vin', definition: 'Wine' },
        { id: uid(), term: 'La famille', definition: 'Family' },
        { id: uid(), term: 'Le père', definition: 'Father' },
        { id: uid(), term: 'La mère', definition: 'Mother' },
        { id: uid(), term: 'Un ami / Une amie', definition: 'A friend' },
        { id: uid(), term: "L'école", definition: 'School' },
        { id: uid(), term: "L'étudiant / L'étudiante", definition: 'Student' },
        { id: uid(), term: 'Le professeur', definition: 'Teacher' },
        { id: uid(), term: 'Un livre', definition: 'A book' },
        { id: uid(), term: "L'aéroport", definition: 'Airport' },
        { id: uid(), term: 'Un billet', definition: 'A ticket' },
        { id: uid(), term: "L'hôtel", definition: 'Hotel' },
        { id: uid(), term: 'Où est...', definition: 'Where is...' },
        { id: uid(), term: 'Une chambre', definition: 'A room' },
        { id: uid(), term: 'Je voudrais...', definition: 'I would like...' },
      ],
    };
    return [science, french];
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
    $('#setNotes').value = set ? set.notes || '' : '';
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
    const notes = $('#setNotes').value.trim();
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
        set.notes = notes;
        set.cards = cards;
      }
    } else {
      sets.push({ id: uid(), title, description, notes, cards, createdAt: Date.now() });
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

    // Study Notes
    const notesEl = $('#studyNotes');
    const notesText = $('#studyNotesText');
    const notesToggle = $('#notesToggle');
    const notesToggleText = $('#notesToggleText');
    const notesContent = $('#notesContent');

    if (set.notes && set.notes.trim()) {
      notesText.textContent = set.notes;
      notesEl.classList.remove('hidden');
      notesContent.hidden = true;
      notesToggle.classList.remove('hidden');
      notesToggleText.textContent = 'Show Study Notes';
      notesToggle.setAttribute('aria-expanded', 'false');
    } else {
      notesEl.classList.add('hidden');
      notesToggle.classList.add('hidden');
    }

    notesToggle.onclick = (e) => {
      e.stopPropagation();
      const expanded = notesToggle.getAttribute('aria-expanded') === 'true';
      notesToggle.setAttribute('aria-expanded', String(!expanded));
      notesToggleText.textContent = !expanded ? 'Hide Study Notes' : 'Show Study Notes';
      notesContent.hidden = expanded;
    };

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

  // Flip card: supports click (desktop) and pointer/tap (mobile)
  let lastTouchTime = 0;
  const handleFlip = (e) => {
    const now = Date.now();
    if (e.type === 'touchstart') {
      if (now - lastTouchTime < 300) return; // suppress duplicated touch
      lastTouchTime = now;
      e.preventDefault();
    }
    flipFlashcard();
  };
  $('#flipCard').addEventListener('click', handleFlip);
  $('#flipCard').addEventListener('touchstart', handleFlip, { passive: false });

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
