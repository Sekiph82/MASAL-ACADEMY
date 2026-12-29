// First MEB-mapped prototype: connect familiar school knowledge to visual clues.
// This is the preparation/model stage; it does not claim independent mastery.
export function installLearning(ctx, academy) {
  const deskLamp = ctx.interactables.find((item) => item.id === 'deskLamp');
  if (!deskLamp || typeof deskLamp.onUse !== 'function' || !academy?.api) return false;
  const worldActionSurface = ctx.renderer.domElement;
  worldActionSurface.addEventListener('keydown', (event) => {
    if (worldActionSurface.dataset.gaAction !== 'use-desk-lamp' ||
        !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    const rect = worldActionSurface.getBoundingClientRect();
    ctx.controls.interactAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  const panel = document.createElement('section');
  const worldView = document.getElementById('world-view');
  const worldFirstCue = document.createElement('div');
  worldFirstCue.className = 'world-first-cue';
  worldFirstCue.hidden = true;
  worldFirstCue.setAttribute('role', 'status');
  worldView.append(worldFirstCue);
  const announcementAudio = new Audio('assets/audio/school-assembly-announcement.wav');
  const transferAudio = new Audio('assets/audio/republic-day-assembly-announcement.wav');
  const meaningAudio = new Audio('assets/audio/republic-day-meaning-announcement.wav');
  const responsibilityAudio = new Audio('assets/audio/class-helper-book-duty-announcement.wav');
  const leaderAudio = new Audio('assets/audio/class-leader-assembly-announcement.wav');
  const quietEntryAudio = new Audio('assets/audio/quiet-entry-announcement.wav');
  const visitorGuideAudio = new Audio('assets/audio/visitor-guide-announcement.wav');
  const permissionRequestAudio = new Audio('assets/audio/permission-request-model.wav');
  const positiveStatementAudio = new Audio('assets/audio/positive-statement-model.wav');
  const classLeaderDutyAudio = new Audio('assets/audio/class-leader-duty-model.wav');
  announcementAudio.preload = 'auto';
  transferAudio.preload = 'auto';
  meaningAudio.preload = 'auto';
  responsibilityAudio.preload = 'auto';
  leaderAudio.preload = 'auto';
  quietEntryAudio.preload = 'auto';
  visitorGuideAudio.preload = 'auto';
  permissionRequestAudio.preload = 'auto';
  positiveStatementAudio.preload = 'auto';
  classLeaderDutyAudio.preload = 'auto';
  ctx.lessonAnnouncementAudio = announcementAudio;
  ctx.lessonTransferAudio = transferAudio;
  ctx.lessonMeaningAudio = meaningAudio;
  ctx.lessonResponsibilityAudio = responsibilityAudio;
  ctx.lessonLeaderAudio = leaderAudio;
  ctx.lessonQuietEntryAudio = quietEntryAudio;
  ctx.lessonVisitorGuideAudio = visitorGuideAudio;
  ctx.lessonPermissionRequestAudio = permissionRequestAudio;
  ctx.lessonPositiveStatementAudio = positiveStatementAudio;
  ctx.lessonClassLeaderDutyAudio = classLeaderDutyAudio;
  announcementAudio.addEventListener('ended', () => {
    const stage = academy.api.state().stage;
    if (stage === 'listening-topic-playing') academy.api.step('school-announcement-heard');
    else if (stage === 'listening-details-playing') academy.api.step('details-announcement-heard');
  });
  transferAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'listening-transfer-playing') academy.api.step('republic-day-announcement-heard');
  });
  meaningAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'listening-meaning-playing') academy.api.step('republic-day-meaning-announcement-heard');
  });
  responsibilityAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'responsibility-playing') academy.api.step('responsibility-announcement-heard');
  });
  leaderAudio.addEventListener('ended', () => {
    const stage = academy.api.state().stage;
    if (stage === 'leader-playing') academy.api.step('class-leader-announcement-heard');
    else if (stage === 'reflection-playing') academy.api.step('listening-reflection-announcement-heard');
  });
  quietEntryAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'quiet-entry-playing') academy.api.step('quiet-entry-announcement-heard');
  });
  visitorGuideAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'visitor-guide-playing') academy.api.step('visitor-guide-announcement-heard');
  });
  permissionRequestAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'permission-request-playing') academy.api.step('permission-request-model-heard');
  });
  positiveStatementAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'statement-intonation-playing') academy.api.step('positive-statement-model-heard');
  });
  classLeaderDutyAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'duty-sentence-playing') academy.api.step('class-leader-duty-model-heard');
  });
  panel.className = 'lesson-panel lesson-panel-school';
  panel.setAttribute('aria-label', 'İngilizce öğrenme');
  panel.dataset.gaLearning = '';
  panel.hidden = true;
  const badge = document.createElement('div');
  badge.className = 'lesson-badge';
  badge.textContent = 'İngilizce · School Life';
  const goal = document.createElement('p');
  goal.className = 'lesson-goal';
  goal.dataset.gaGoal = '';
  goal.textContent = 'Hedef: Okul yaşamı ipuçlarını keşfet ve bilgini yeni görevlerde kullan.';
  const model = document.createElement('div');
  model.id = 'lesson-model';
  model.className = 'lesson-model';
  model.setAttribute('aria-label', 'Çalışılmış görsel ipucu örneği');
  const prompt = document.createElement('p');
  prompt.setAttribute('aria-live', 'polite');
  ctx.lessonPlayAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    announcementAudio.currentTime = 0;
    const playback = announcementAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  ctx.lessonPlayTransferAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    transferAudio.currentTime = 0;
    const playback = transferAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  ctx.lessonPlayMeaningAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    meaningAudio.currentTime = 0;
    const playback = meaningAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinleme düğmesine dokun.'; });
  };
  ctx.lessonPlayResponsibilityAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    responsibilityAudio.currentTime = 0;
    const playback = responsibilityAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Duyuruyu yeniden dinle düğmesine dokun.'; });
  };
  ctx.lessonPlayLeaderAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    leaderAudio.currentTime = 0;
    const playback = leaderAudio.play();
    playback?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Duyuruyu yeniden dinle düğmesine dokun.'; });
  };
  ctx.lessonPlayReflectionAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    leaderAudio.currentTime = 0;
    const playback = leaderAudio.play();
    playback?.catch?.(() => {
      if (academy.api.state().stage === 'reflection-playing') prompt.textContent = 'Ses oynatılamadı. Duyuruyu yeniden dinle düğmesine dokun.';
    });
  };
  ctx.lessonPlayQuietEntryAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    quietEntryAudio.currentTime = 0;
    quietEntryAudio.play()?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Duyuruyu yeniden dinle düğmesine dokun.'; });
  };
  ctx.lessonPlayVisitorGuideAnnouncement = () => {
    if (ctx.game.audio.isMuted) return;
    visitorGuideAudio.currentTime = 0;
    visitorGuideAudio.play()?.catch?.(() => { prompt.textContent = 'Audio could not play. Tap replay announcement.'; });
  };
  ctx.lessonPlayPermissionRequest = () => {
    if (ctx.game.audio.isMuted) return;
    permissionRequestAudio.currentTime = 0;
    permissionRequestAudio.play()?.catch?.(() => { prompt.textContent = 'Audio could not play. Tap replay.'; });
  };
  ctx.lessonPlayPositiveStatement = () => {
    if (ctx.game.audio.isMuted) return;
    positiveStatementAudio.currentTime = 0;
    positiveStatementAudio.play()?.catch?.(() => { prompt.textContent = 'Audio could not play. Tap replay.'; });
  };
  ctx.lessonPlayClassLeaderDuty = () => {
    if (ctx.game.audio.isMuted) return;
    classLeaderDutyAudio.currentTime = 0;
    classLeaderDutyAudio.play()?.catch?.(() => { prompt.textContent = 'Audio could not play. Tap replay.'; });
  };
  const choices = document.createElement('div');
  choices.className = 'lesson-actions lesson-choice-grid';
  const workbench = document.createElement('section');
  workbench.className = 'lesson-workbench';
  workbench.hidden = true;
  workbench.setAttribute('aria-live', 'polite');
  const workbenchTitle = document.createElement('strong');
  const workbenchItems = document.createElement('div');
  workbenchItems.className = 'lesson-workbench-items';
  workbench.append(workbenchTitle, workbenchItems);
  let workbenchFamily = '';
  let workbenchParts = [];
  let sequenceOptions = [];
  let sequenceBuildQueued = false;
  const meaningCompareClues = new Set();
  const responsibilityEvidenceClues = new Set();
  const reflectionEvidenceClues = new Set();
  const quietEntryEvidenceClues = new Set();
  const visitorGuideEvidenceClues = new Set();
  ctx.onMeaningClueTap = (clue) => {
    const stage = academy.api.state().stage;
    const action = stage === 'listening-meaning-classify-flag'
      ? clue === 'flag' ? 'classify-meaning-flag-team' : 'classify-meaning-library-group'
      : stage === 'listening-meaning-classify-anthem'
        ? clue === 'choir' ? 'classify-meaning-national-anthem' : 'classify-meaning-lunch-tray'
        : null;
    if (action) { academy.api.step(action); return; }
    if (stage !== 'listening-meaning-compare') return;
    meaningCompareClues.add(clue);
    if (meaningCompareClues.size === 2) academy.api.step('compare-meaning-celebration-clues');
    else prompt.textContent = 'Bir kanıtı buldun. Şimdi diğer görsel kanıtı da seç; birlikte aynı okul olayını anlatıp anlatmadıklarını karşılaştır.';
  };
  ctx.onResponsibilityClueTap = (clue) => {
    const stage = academy.api.state().stage;
    if (stage === 'responsibility-evidence') {
      responsibilityEvidenceClues.add(clue);
      if (responsibilityEvidenceClues.size < 2) {
        prompt.textContent = clue === 'books'
          ? 'Masa üstündeki kitap ipucunu buldun. Şimdi kitapların dönebileceği boş raf yerini de seç.'
          : 'Boş rafı gördün. Şimdi duyurudaki kitapların masada kaldığı kanıtını da bul.';
        return;
      }
      responsibilityEvidenceClues.clear();
      academy.api.step('connect-responsibility-book-and-shelf-clues');
      return;
    }
    if (stage === 'responsibility-infer' && clue === 'shelf') {
      academy.api.step('infer-class-helper-next-action');
    }
  };
  ctx.onClassLeaderClueTap = (clue) => {
    const stage = academy.api.state().stage;
    if (clue === 'class-list' && stage === 'leader-class-list') {
      academy.api.step('class-leader-check-class-list');
      return;
    }
    if (clue === 'flag' && stage === 'leader-flag') {
      academy.api.step('class-leader-take-school-flag');
      return;
    }
    if (stage === 'reflection-evidence') {
      if (clue === 'flag') {
        reflectionEvidenceClues.clear();
        academy.api.step('reflection-flag-colour-only');
        return;
      }
      if (clue === 'class-list' || clue === 'ready-group') {
        reflectionEvidenceClues.add(clue);
        if (reflectionEvidenceClues.has('class-list') && reflectionEvidenceClues.has('ready-group')) {
          reflectionEvidenceClues.clear();
          academy.api.step('identify-reflection-changing-evidence');
        } else {
          prompt.textContent = clue === 'class-list'
            ? 'Sınıf listesini kontrol etme kanıtını buldun. Şimdi herkesin hazır olmasına yardım edildiğini gösteren kanıtı da seç.'
            : 'Grubun hazır oluşuyla ilgili kanıtı buldun. Şimdi liderin önce neyi kontrol ettiğini gösteren sınıf listesi ipucunu da seç.';
        }
      }
    }
  };
  ctx.onQuietEntryClueTap = (clue) => {
    if (academy.api.state().stage !== 'quiet-entry-evidence') return;
    const wrongAction = clue === 'assembly-time' ? 'quiet-entry-assembly-time-only'
      : clue === 'flag' ? 'quiet-entry-flag-colour-only' : null;
    if (wrongAction) {
      quietEntryEvidenceClues.clear();
      ctx.setQuietEntryBoard?.(true, []);
      academy.api.step(wrongAction);
      ctx.setQuietEntryFeedback?.(clue, false);
      return;
    }
    quietEntryEvidenceClues.add(clue);
    ctx.setQuietEntryFeedback?.(clue, true);
    if (quietEntryEvidenceClues.has('quiet-entry') && quietEntryEvidenceClues.has('class-list')) {
      quietEntryEvidenceClues.clear();
      academy.api.step('identify-quiet-entry-announcement-clue');
      return;
    }
    ctx.setQuietEntryBoard?.(true, [...quietEntryEvidenceClues]);
    prompt.textContent = clue === 'quiet-entry'
      ? 'Sessiz giriş yönergesini buldun. Şimdi konuşmacının sınıf listesini kontrol etme yönergesini de işaretle.'
      : 'Sınıf listesi yönergesini buldun. Şimdi sessiz giriş davranışını gösteren kartı da seç.';
  };
  ctx.onVisitorGuideClueTap = (clue) => {
    const stage = academy.api.state().stage;
    if (stage === 'visitor-guide-role') {
      const action = clue === 'role-guide' ? 'choose-visitor-guide-responsibility'
        : clue === 'role-flag' ? 'visitor-guide-carry-flag'
          : clue === 'role-lunch' ? 'visitor-guide-take-lunch' : null;
      if (!action) return;
      academy.api.step(action);
      ctx.setVisitorGuideFeedback?.(clue, action === 'choose-visitor-guide-responsibility');
      return;
    }
    if (stage !== 'visitor-guide-evidence') return;
    const wrongAction = clue === 'evidence-front-door' ? 'visitor-guide-front-door-only'
      : clue === 'evidence-class-banner' ? 'visitor-guide-class-banner-only' : null;
    if (wrongAction) {
      visitorGuideEvidenceClues.clear();
      academy.api.step(wrongAction);
      ctx.setVisitorGuideFeedback?.(clue, false);
      return;
    }
    if (clue !== 'evidence-new-student' && clue !== 'evidence-garden-map') return;
    visitorGuideEvidenceClues.add(clue);
    ctx.setVisitorGuideFeedback?.(clue, true);
    if (visitorGuideEvidenceClues.has('evidence-new-student') && visitorGuideEvidenceClues.has('evidence-garden-map')) {
      visitorGuideEvidenceClues.clear();
      academy.api.step('choose-visitor-guide-supporting-clue');
      return;
    }
    ctx.setVisitorGuideStage?.(stage, [...visitorGuideEvidenceClues]);
    prompt.textContent = clue === 'evidence-new-student'
      ? 'Yeni öğrenciyi gösteren kanıtı buldun. Şimdi okul bahçesinin yeni toplanma yeri olduğunu gösteren haritayı seç.'
      : 'Yeni toplanma yerini gösteren haritayı buldun. Şimdi duyurudaki yeni öğrenciyi gösteren rozeti de seç.';
  };
  const permissionRequestWorldIdByAction = new Map([
    ['identify-polite-pair-work-permission-request', 'pair-request'],
    ['permission-request-i-work-in-pairs', 'routine-statement'],
    ['permission-request-can-we-eat-lunch', 'lunch-request'],
  ]);
  ctx.onPermissionRequestCardTap = (action) => {
    if (academy.api.state().stage !== 'permission-request-choose' || !permissionRequestWorldIdByAction.has(action)) return;
    academy.api.step(action);
    ctx.setPermissionRequestFeedback?.(permissionRequestWorldIdByAction.get(action), action === 'identify-polite-pair-work-permission-request');
  };
  const statementIntonationActions = new Set([
    'choose-falling-positive-statement-contour', 'choose-rising-question-contour',
    'match-positive-statement-to-classroom-rule', 'match-rising-classroom-question', 'match-permission-question',
  ]);
  ctx.onStatementIntonationCardTap = (action) => {
    if (!statementIntonationActions.has(action)) return;
    const stage = academy.api.state().stage;
    if (stage !== 'statement-intonation-contour' && stage !== 'statement-intonation-match') return;
    academy.api.step(action);
  };
  ctx.onTopicDispatchTap = (topic) => {
    const stage = academy.api.state().stage;
    const actionByTopic = stage === 'match-event'
      ? { assembly: 'choose-assembly', library: 'choose-library', lunch: 'choose-lunch' }
      : stage === 'listening-topic-answer'
        ? { assembly: 'pick-topic-assembly', library: 'pick-topic-library', lunch: 'pick-topic-lunch' }
        : null;
    if (!actionByTopic) return;
    const action = actionByTopic[topic];
    if (!action) return;
    academy.api.step(action);
    const result = academy.api.state();
    ctx.setTopicDispatchFeedback?.(topic, stage === 'match-event'
      ? result.stage === 'match-evidence'
      : result.stage === 'listening-topic-complete');
  };
  ctx.onListeningDetailTap = (kind, value) => {
    const stage = academy.api.state().stage;
    const action = kind === 'time'
      ? ({ '8': 'pick-time-eight', '9': 'pick-time-nine', '10': 'pick-time-ten' })[value]
      : kind === 'place'
        ? ({ classroom: 'pick-place-classroom', hall: 'pick-place-main-hall', library: 'pick-place-library' })[value]
        : null;
    if (!action || (kind === 'time' && stage !== 'listening-details-time') || (kind === 'place' && stage !== 'listening-details-place')) return;
    academy.api.step(action);
    const after = academy.api.state();
    ctx.setListeningDetailFeedback?.(kind, value, after.stage !== stage);
  };
  ctx.onListeningTransferTap = (kind, value) => {
    const stage = academy.api.state().stage;
    const action = kind === 'time'
      ? ({ '10': 'pick-transfer-time-ten', '9': 'pick-transfer-time-nine', '11': 'pick-transfer-time-eleven' })[value]
      : kind === 'place'
        ? ({ garden: 'pick-transfer-place-garden', hall: 'pick-transfer-place-main-hall', classroom: 'pick-transfer-place-classroom' })[value]
        : kind === 'item'
          ? ({ banner: 'pick-transfer-item-banner', notebook: 'pick-transfer-item-notebook', 'lunch-tray': 'pick-transfer-item-lunch-tray' })[value]
          : null;
    const expectedStage = `listening-transfer-${kind}`;
    if (!action || stage !== expectedStage) return;
    academy.api.step(action);
    const after = academy.api.state();
    ctx.setListeningDetailFeedback?.(`transfer-${kind}`, value, after.stage !== stage);
  };
  const audioToggle = document.createElement('button');
  audioToggle.type = 'button';
  audioToggle.className = 'lesson-audio-toggle';
  audioToggle.addEventListener('click', () => {
    ctx.game.toggleMute();
    audioToggle.textContent = ctx.game.audio.isMuted ? '🔇 Sesi aç' : '🔊 Sesi kapat';
    audioToggle.setAttribute('aria-pressed', ctx.game.audio.isMuted ? 'true' : 'false');
  });
  const controlNote = document.createElement('p');
  controlNote.className = 'lesson-control-note';
  controlNote.textContent = 'Dünyada: sürükle ve etrafa bak · nesneye dokun veya tıkla · yön tuşları/WASD ile hareket et.';
  panel.append(badge, audioToggle, goal, model, prompt, workbench, choices, controlNote);
  document.getElementById('lesson-scroll')?.append(panel);

  let visibleWorldPromptStage = 'find-lamp';
  ctx.onFrame(() => {
    const state = ctx.game.state, ui = ctx.game.ui;
    if (ui.pauseOpen && !announcementAudio.paused) announcementAudio.pause();
    if (ui.pauseOpen && !transferAudio.paused) transferAudio.pause();
    if (ui.pauseOpen && !meaningAudio.paused) meaningAudio.pause();
    if (ui.pauseOpen && !responsibilityAudio.paused) responsibilityAudio.pause();
    if (ui.pauseOpen && !leaderAudio.paused) leaderAudio.pause();
    if (ui.pauseOpen && !quietEntryAudio.paused) quietEntryAudio.pause();
    if (ui.pauseOpen && !visitorGuideAudio.paused) visitorGuideAudio.pause();
    if (ui.pauseOpen && !permissionRequestAudio.paused) permissionRequestAudio.pause();
    if (ui.pauseOpen && !positiveStatementAudio.paused) positiveStatementAudio.pause();
    if (ui.pauseOpen && !classLeaderDutyAudio.paused) classLeaderDutyAudio.pause();
    panel.hidden = !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    worldFirstCue.hidden = !['find-lamp', 'match-event'].includes(visibleWorldPromptStage) || !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    const runHistory = document.querySelector('[data-ga-run-history]');
    if (runHistory) runHistory.hidden = !ui.completeOpen;
  });

  function addAction(label, id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-choice';
    // Native emoji vary by OS and do not match the Cozy Room art direction.
    // Keep option labels typographic; the authored 3D scene carries the clue art.
    button.textContent = label.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]/gu, '').replace(/\s+/g, ' ').trim();
    button.dataset.gaAction = id;
    if (id === 'use-desk-lamp') {
      const cue = document.createElement('span');
      cue.className = 'lesson-first-cue';
      cue.dataset.gaFirstCue = id;
      cue.setAttribute('aria-hidden', 'true');
      cue.textContent = '✦';
      button.prepend(cue);
    }
    if (/(order|sequence|before)/i.test(id) && /(?:→|\bthen\b|\bbefore\b|\bfirst\b)/i.test(label)) {
      sequenceOptions.push({ label: button.textContent, id });
      if (!sequenceBuildQueued) {
        sequenceBuildQueued = true;
        queueMicrotask(() => { sequenceBuildQueued = false; renderSequenceBuilder(); });
      }
    }
    button.addEventListener('click', () => {
      const beforeStage = academy.api.state().stage;
      if (id === 'use-desk-lamp') deskLamp.onUse?.(ctx);
      else if (permissionRequestWorldIdByAction.has(id)) ctx.onPermissionRequestCardTap?.(id);
      else if (statementIntonationActions.has(id)) ctx.onStatementIntonationCardTap?.(id);
      else if (id === 'play-school-announcement' || id === 'play-details-announcement' || id === 'play-republic-day-announcement' || id === 'play-republic-day-meaning-announcement' || id === 'play-responsibility-announcement' || id === 'play-class-leader-assembly-announcement' || id === 'replay-class-leader-assembly-announcement' || id === 'play-listening-reflection-announcement' || id === 'play-quiet-entry-announcement' || id === 'play-visitor-guide-announcement' || id === 'play-permission-request-model' || id === 'play-positive-statement-model' || id === 'play-class-leader-duty-model') {
        if (ctx.game.audio.isMuted) {
          prompt.textContent = 'Duyuruyu dinlemek için oyunun sesini aç; bu seviye dinleme becerisini çalıştırıyor.';
          return;
        }
        academy.api.step(id);
      } else academy.api.step(id);
      const afterStage = academy.api.state().stage;
      if (beforeStage !== afterStage && /^(match|listening|reading|classroom|visitor|responsibility|leader|reflection|grammar|writing|speaking)-/.test(beforeStage)
        && !/^(start|inspect|play|replay|show|continue|open|use)-/.test(id)) {
        const family = beforeStage.startsWith('match-') ? 'match' : beforeStage.split('-').slice(0, 2).join('-');
        if (workbenchFamily !== family) { workbenchFamily = family; workbenchParts = []; }
        workbenchParts.push(button.textContent);
      }
    });
    choices.append(button);
  }

  function renderSequenceBuilder() {
    if (sequenceOptions.length < 2) return;
    const splitOrder = (text) => text.replace(/[.]$/, '').split(/\s*→\s*|\s+first,\s*then\s+|,?\s+then\s+|\s+before\s+/i).map((part) => part.trim()).filter(Boolean);
    const candidates = sequenceOptions.map((option) => ({ ...option, parts: splitOrder(option.label) }));
    const lengths = candidates.map((option) => option.parts.length);
    const targetLength = Math.max(...lengths);
    if (targetLength < 2 || candidates.some((option) => option.parts.length !== targetLength)) return;

    const root = document.createElement('section');
    root.className = 'lesson-sequence-builder';
    const title = document.createElement('strong');
    title.textContent = 'Sıralama atölyesi';
    const help = document.createElement('p');
    help.textContent = `Parçaları sıraya ekle (${targetLength} adım), sonra düzeni kontrol et.`;
    const bank = document.createElement('div');
    bank.className = 'lesson-sequence-bank';
    const sequence = document.createElement('div');
    sequence.className = 'lesson-sequence-slots';
    sequence.setAttribute('aria-label', 'Oluşturduğun sıra');
    const status = document.createElement('p');
    status.className = 'lesson-sequence-status';
    status.setAttribute('aria-live', 'polite');
    const check = document.createElement('button');
    check.type = 'button';
    check.className = 'lesson-sequence-check';
    check.textContent = 'Sıramı kontrol et';
    check.disabled = true;
    const selected = [];
    const pool = [...new Set(candidates.flatMap((option) => option.parts))];
    const clean = (value) => value.toLocaleLowerCase('tr').replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim();
    const paint = () => {
      sequence.replaceChildren();
      selected.forEach((part, index) => {
        const row = document.createElement('div');
        row.className = 'lesson-sequence-row';
        const text = document.createElement('span');
        text.textContent = `${index + 1}. ${part}`;
        const earlier = document.createElement('button');
        earlier.type = 'button'; earlier.textContent = '↑'; earlier.setAttribute('aria-label', `${part} parçasını öne al`); earlier.disabled = index === 0;
        earlier.addEventListener('click', () => { [selected[index - 1], selected[index]] = [selected[index], selected[index - 1]]; paint(); });
        const later = document.createElement('button');
        later.type = 'button'; later.textContent = '↓'; later.setAttribute('aria-label', `${part} parçasını sona al`); later.disabled = index === selected.length - 1;
        later.addEventListener('click', () => { [selected[index + 1], selected[index]] = [selected[index], selected[index + 1]]; paint(); });
        const remove = document.createElement('button');
        remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `${part} parçasını kaldır`);
        remove.addEventListener('click', () => { selected.splice(index, 1); paint(); });
        row.append(text, earlier, later, remove);
        sequence.append(row);
      });
      check.disabled = selected.length !== targetLength;
      status.textContent = selected.length === targetLength ? 'Sıra hazır. Kontrol ederek kanıtı doğrula.' : `${selected.length}/${targetLength} adım yerleştirildi.`;
      for (const item of bank.querySelectorAll('button')) item.disabled = selected.length >= targetLength;
    };
    for (const part of pool) {
      const tile = document.createElement('button');
      tile.type = 'button'; tile.className = 'lesson-sequence-tile'; tile.textContent = part;
      tile.addEventListener('click', () => { if (selected.length < targetLength) { selected.push(part); paint(); } });
      bank.append(tile);
    }
    check.addEventListener('click', () => {
      const built = selected.map(clean);
      const candidate = candidates.find((option) => option.parts.map(clean).every((part, index) => part === built[index]));
      const action = candidate || candidates[1];
      const beforeStage = academy.api.state().stage;
      academy.api.step(action.id);
      if (academy.api.state().stage !== beforeStage) {
        const family = beforeStage.split('-').slice(0, 2).join('-');
        if (workbenchFamily !== family) { workbenchFamily = family; workbenchParts = []; }
        workbenchParts.push(selected.join(' → '));
      }
    });
    root.append(title, help, bank, sequence, status, check);
    choices.prepend(root);
    paint();
  }

  function showModel(html) {
    model.innerHTML = html;
    // Avoid platform emoji in the lesson card; scene props are the visual evidence.
    model.querySelector('.lesson-model-icon')?.remove();
  }

  function render(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    visibleWorldPromptStage = state.stage;
    const useControl = document.querySelector('[data-touch-action="use"]');
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    worldFirstCue.hidden = !gameState.started || state.stage !== 'find-lamp' || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    goal.hidden = state.stage !== 'find-lamp';
    if (state.stage === 'find-lamp') {
      model.removeAttribute('data-ga-prompt');
      worldFirstCue.dataset.gaPrompt = 'use-desk-lamp';
      worldFirstCue.textContent = 'Masa lambasına dokun veya tıkla. Tablette Use düğmesini kullan.';
      worldActionSurface.dataset.gaAction = 'use-desk-lamp';
      worldActionSurface.setAttribute('role', 'button');
      worldActionSurface.setAttribute('tabindex', '0');
      worldActionSurface.setAttribute('aria-label', 'Turn on the desk lamp');
      worldActionSurface.setAttribute('aria-describedby', 'lesson-model');
      useControl?.removeAttribute('data-ga-action');
      useControl?.removeAttribute('data-ga-prompt');
      useControl?.setAttribute('aria-label', 'Use nearby object');
    } else {
      model.removeAttribute('data-ga-prompt');
      // The first-action cue sits over the lamp in the home room. Once the
      // learner arrives at the classroom board, keep that world unobstructed.
      worldFirstCue.hidden = true;
      if (state.stage === 'match-event') {
        worldFirstCue.removeAttribute('data-ga-prompt');
        worldFirstCue.removeAttribute('data-ga-confirmed');
        worldFirstCue.textContent = '';
        prompt.dataset.gaPrompt = 'choose-assembly';
      } else {
        worldFirstCue.removeAttribute('data-ga-confirmed');
        worldFirstCue.textContent = '';
        prompt.removeAttribute('data-ga-prompt');
      }
      worldActionSurface.removeAttribute('data-ga-action');
      worldActionSurface.removeAttribute('role');
      worldActionSurface.removeAttribute('tabindex');
      worldActionSurface.setAttribute('aria-label', 'Etkileşimli 3D okul dünyası');
      worldActionSurface.removeAttribute('aria-describedby');
      useControl?.removeAttribute('data-ga-prompt');
      if (useControl) useControl.setAttribute('aria-label', 'Use nearby object');
    }
    const inClassroom = state.stage.startsWith('classroom-') || state.stage.startsWith('responsibility-') || state.stage.startsWith('leader-') || state.stage.startsWith('reflection-') || state.stage.startsWith('quiet-entry-') || state.stage.startsWith('permission-request-') || state.stage.startsWith('statement-intonation-') || state.stage.startsWith('duty-sentence-') || state.stage.startsWith('reading-notice-') || state.stage.startsWith('reading-role-') || state.stage.startsWith('reading-transfer-') || state.stage.startsWith('reading-skim-model-') || state.stage.startsWith('reading-scan-guided-') || state.stage.startsWith('reading-detail-') || state.stage.startsWith('reading-meaning-model-') || state.stage.startsWith('reading-relation-guided-') || state.stage.startsWith('reading-inference-') || state.stage.startsWith('reading-reflection-model-') || state.stage.startsWith('reading-share-guided-') || state.stage.startsWith('reading-revision-') || state.stage.startsWith('vocabulary-model-') || state.stage.startsWith('vocabulary-guided-') || state.stage.startsWith('vocabulary-transfer-') || state.stage.startsWith('grammar-model-') || state.stage.startsWith('grammar-guided-') || state.stage.startsWith('grammar-transfer-') || state.stage.startsWith('writing-prep-') || state.stage.startsWith('writing-duty-') || state.stage.startsWith('writing-transfer-') || state.stage.startsWith('writing-model-') || state.stage.startsWith('writing-guided-model-') || state.stage.startsWith('writing-model-transfer-') || state.stage.startsWith('writing-content-') || state.stage.startsWith('writing-guided-content-') || state.stage.startsWith('writing-content-transfer-') || state.stage.startsWith('writing-compose-') || state.stage.startsWith('writing-responsibility-') || state.stage.startsWith('writing-leader-transfer-') || state.stage.startsWith('writing-reorganize-') || state.stage.startsWith('writing-quiet-reorg-') || state.stage.startsWith('writing-assembly-transfer-') || state.stage.startsWith('writing-revision-model-') || state.stage.startsWith('writing-revision-transfer-') || state.stage.startsWith('speaking-prep-model-') || state.stage.startsWith('speaking-prep-guided-') || state.stage.startsWith('speaking-prep-transfer-') || state.stage.startsWith('speaking-expression-model-') || state.stage.startsWith('speaking-expression-guided-') || state.stage.startsWith('speaking-expression-transfer-') || state.stage.startsWith('speaking-content-model-') || state.stage.startsWith('speaking-content-guided-') || state.stage.startsWith('speaking-content-transfer-');
    const inVisitorHall = state.stage.startsWith('visitor-') || state.stage.startsWith('writing-revision-guided-');
    const inListening = state.stage.startsWith('listening-');
    const inSpeakingContent = state.stage.startsWith('speaking-content-');
    const openingEventBoard = ['match-event', 'match-evidence', 'complete'].includes(state.stage);
    ctx.setLessonLocation?.(inVisitorHall ? 'visitor' : inClassroom || inListening || inSpeakingContent || openingEventBoard ? 'classroom' : 'home');
    ctx.setPermissionRequestStage?.(state.stage);
    ctx.setStatementIntonationStage?.(state.stage);
    ctx.setTopicDispatchReady?.(state.stage === 'match-event' || state.stage === 'listening-topic-answer');
    ctx.setListeningDetailStage?.(state.stage);
    ctx.setMeaningClueBoard?.(state.stage.startsWith('listening-meaning-'));
    const responsibilityStage = state.stage.startsWith('responsibility-');
    if (!responsibilityStage || state.stage !== 'responsibility-evidence') responsibilityEvidenceClues.clear();
    ctx.setResponsibilityBoard?.(responsibilityStage, state.stage);
    ctx.setResponsibilityBooksReturned?.(state.stage === 'responsibility-complete');
    const leaderStage = state.stage.startsWith('leader-');
    const reflectionStage = state.stage.startsWith('reflection-');
    if (state.stage !== 'reflection-evidence') reflectionEvidenceClues.clear();
    ctx.setClassLeaderBoard?.(leaderStage || reflectionStage, state.stage);
    ctx.setClassLeaderReady?.(['leader-complete', 'reflection-evidence', 'reflection-complete'].includes(state.stage));
    if (state.stage !== 'quiet-entry-evidence') quietEntryEvidenceClues.clear();
    ctx.setQuietEntryBoard?.(state.stage === 'quiet-entry-evidence', [...quietEntryEvidenceClues]);
    if (state.stage !== 'visitor-guide-evidence') visitorGuideEvidenceClues.clear();
    ctx.setVisitorGuideStage?.(state.stage, [...visitorGuideEvidenceClues]);
    if (state.stage.endsWith('-ready')) { workbenchFamily = ''; workbenchParts = []; }
    const workbenchType = state.stage === 'complete' && workbenchParts.length ? 'Kanıt panon'
      : /^(grammar)-/.test(state.stage) ? 'Cümle atölyesi'
      : /^(writing|speaking)-/.test(state.stage) ? 'Mesaj taslağın'
      : /^(match|listening|reading|classroom|visitor|responsibility|leader|reflection)-/.test(state.stage) ? 'Kanıt panon'
      : '';
    workbench.hidden = !workbenchType || workbenchParts.length === 0;
    if (!workbench.hidden) {
      workbenchTitle.textContent = workbenchType;
      workbenchItems.replaceChildren(...workbenchParts.map((part, index) => {
        const item = document.createElement('span');
        item.className = 'lesson-workbench-item';
        item.textContent = `${index + 1}. ${part}`;
        return item;
      }));
    }
    ctx.lessonAnswerOpen = state.stage !== 'find-lamp' && !state.stage.endsWith('-ready') && !state.stage.endsWith('-complete') && legalActions.length > 0;
    audioToggle.textContent = ctx.game.audio.isMuted ? '🔇 Sesi aç' : '🔊 Sesi kapat';
    audioToggle.setAttribute('aria-pressed', ctx.game.audio.isMuted ? 'true' : 'false');
    choices.replaceChildren();
    sequenceOptions = [];

    if (state.stage === 'find-lamp') {
      showModel('<span class="lesson-model-icon">💡</span><span>Turn on the desk lamp to reveal clues. Tablet: tap Use.</span>');
      prompt.textContent = 'Odadaki masa lambasını bulup dokun veya tıkla. Tablette Use düğmesini kullanabilirsin.';
      return;
    }
    useControl?.removeAttribute('data-ga-action');

    if (state.stage === 'match-event') {
      showModel('<span class="lesson-model-icon">📚</span><span><b>Örnek:</b> Kitaplar, <i>library visit</i> (kütüphane ziyareti) fikrini hatırlatır. Tahtadaki bayrak, kitap ve yemek ipuçlarını incele; bir okul bağlamı seç.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: Tahtadaki bayrak, school assembly (okul toplantısı/töreni) ipucudur.'
        : state.mistakes
        ? 'Bu seçim olmadı. Kitaplar kütüphaneyi, yemek tabağı öğün molasını düşündürür. Bayrak hangi okul bağlamını hatırlatıyor?'
        : 'Masa lambası okul ipuçlarını açtı. Tahtadaki üç ipucunu incele: bayrak, kitaplar ve yemek tabağından hangisi duyurudaki okul bağlamını gösteriyor? Tahtaya dokun veya soldaki seçeneklerden birini kullan.';
      for (const action of legalActions) {
        if (action.id === 'choose-assembly') addAction('🏫 School assembly', action.id);
        if (action.id === 'choose-library') addAction('📚 Library visit', action.id);
        if (action.id === 'choose-lunch') addAction('🍽️ Lunch break', action.id);
        if (action.id === 'show-clue-hint') addAction('İpucu göster', action.id);
      }
      return;
    }
    if (state.stage === 'match-evidence') {
      showModel('<span class="lesson-model-icon">🏳️ + 👥</span><span>Görsel ipuçları aynı bağlama ait olmalı. Bayrak ve bir araya gelmiş öğrenciler birlikte bir okul etkinliğini gösteriyor.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: bayrak + birlikte duran öğrenciler, seçtiğin school assembly bağlamını destekliyor.'
        : state.mistakes
        ? 'Dikkat: kitaplar kütüphane, tepsi ve çatal öğün molası ipuçlarıdır. Hangi iki ipucu birlikte okul toplantısını anlatıyor?'
        : 'School assembly bağlamını seçtin. Bu seçimini destekleyen ipucu çiftini işaretle.';
      for (const action of legalActions) {
        if (action.id === 'choose-flag-evidence') addAction('🏳️ Bayrak + birlikte duran öğrenciler', action.id);
        if (action.id === 'choose-book-evidence') addAction('📚 Kitaplar + sessiz raflar', action.id);
        if (action.id === 'choose-tray-evidence') addAction('🍽️ Tepsi + çatal', action.id);
        if (action.id === 'show-clue-hint') addAction('Örnek bağlantıyı tekrar gör', action.id);
      }
      return;
    }

    if (state.stage === 'complete') {
      showModel('<span class="lesson-model-icon">✨</span><span>İki görsel ipucunu okul yaşamı hakkında bildiklerinle bağladın.</span>');
      prompt.textContent = 'Şimdi sınıfta yeni bir tahmin görevi açılıyor. Önceki örnekte olduğu gibi konuşman veya mikrofon kullanman gerekmiyor.';
      addAction('Open the classroom prediction', 'start-classroom-prediction');
      return;
    }

    if (state.stage === 'classroom-clues') {
      showModel('<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏</span><span><b>Sınıf ipuçları:</b> Karşılıklı iki sıra ve etkinlik soru kartları, birlikte yapılacak bir çalışmayı düşündürür. Bayrak ve raflar başka bağlamlara aittir.</span>');
      prompt.textContent = state.hintShown
        ? 'İpucu: Birbirine bakan iki sıra ile soru kartları aynı sınıf etkinliğini destekliyor. Bu iki ipucunu seç.'
        : state.classroomMistakes
          ? 'Bu ipucu çifti uyuşmadı. Bayrak kutlama hazırlığını, kitap rafı ise sessiz okumayı düşündürür. Birbirine bakan sıraları ve soru kartlarını bul.'
          : 'Sınıf panosunu incele. Bir etkinlik tahmini yapmak için birbiriyle ilişkili iki ipucunu seç.';
      for (const action of legalActions) {
        if (action.id === 'select-paired-desks') addAction('🪑 İki sıra karşılıklı', action.id);
        if (action.id === 'select-question-cards') addAction('🃏 Etkinlik soru kartları', action.id);
        if (action.id === 'select-national-day-flag') addAction('🏳️ Kutlama bayrağı', action.id);
        if (action.id === 'select-library-books') addAction('📚 Sessiz okuma rafı', action.id);
        if (action.id === 'show-classroom-clue-hint') addAction('İpuçlarını göster', action.id);
      }
      return;
    }

    if (state.stage === 'classroom-predict') {
      showModel('<span class="lesson-model-icon">🪑 ↔️ 🪑 + 🃏❓</span><span>İki sıra karşılıklı; soru kartları masada. Bu düzen, öğrencilerin birbirine soru soracağı bir çalışmayı düşündürüyor.</span>');
      prompt.textContent = state.hintShown
        ? 'Tahminini tamamla: karşılıklı sıralar ve soru kartları hangi etkinlikle en iyi eşleşiyor?'
        : state.classroomMistakes
          ? 'Tahmin bu ipuçlarıyla eşleşmedi. Raflar görünmüyor ve öğrenciler bayrak töreninde toplanmıyor; soru kartları karşılıklı çalışmayı destekliyor.'
          : 'İki seçtiğin ipucuna göre sıradaki sınıf etkinliği ne olabilir? En iyi tahmini seç.';
      for (const action of legalActions) {
        if (action.id === 'predict-pair-survey') addAction('🧑‍🤝‍🧑 Ask and answer in pairs', action.id);
        if (action.id === 'predict-quiet-reading') addAction('📚 Read quietly alone', action.id);
        if (action.id === 'predict-assembly') addAction('🏫 Prepare a school assembly', action.id);
        if (action.id === 'show-classroom-clue-hint') addAction('İpuçlarını tekrar göster', action.id);
      }
      return;
    }

    if (state.stage === 'classroom-complete') {
      showModel('<span class="lesson-model-icon">🎉</span><span>İki karşılıklı sıra ve soru kartları, “ask and answer in pairs” tahminini destekledi.</span>');
      prompt.textContent = 'Tahminin görsel ipuçlarıyla eşleşti. Okul girişinde şimdi yeni bir görevi tek başına dene.';
      addAction('Start the visitor guide challenge', 'start-visitor-prediction');
      return;
    }

    if (state.stage === 'visitor-clues') {
      showModel('<span class="lesson-model-icon">🔔 + 🗺️ + 🪪</span><span>Yeni okul girişi: zil sesi, ziyaretçi kartı ve yerleşke haritası. Önce dinle, sonra kanıtları kendin seç.</span>');
      prompt.textContent = state.visitorBellHeard
        ? state.visitorMistakes
          ? 'Bayrak tören ipucu, yemek tepsisi öğün molası ipucudur. Ziyaretçi kartı ve okul haritasını birlikte bul.'
          : 'Zil sesini duydun. Ziyaretçiye okulda yardım edileceğini gösteren iki kanıtı seç.'
        : 'Sahne çevresindeki ses ve görüntü ipuçlarını incele. Zil sesini dinlemek için düğmeye dokun.';
      for (const action of legalActions) {
        if (action.id === 'hear-school-bell') addAction('🔔 Hear the school bell', action.id);
        if (action.id === 'select-visitor-badge') addAction('🪪 Visitor badge', action.id);
        if (action.id === 'select-campus-map') addAction('🗺️ School map', action.id);
        if (action.id === 'select-visitor-flag') addAction('🏳️ Celebration flag', action.id);
        if (action.id === 'select-visitor-lunch') addAction('🍽️ Lunch tray', action.id);
      }
      return;
    }

    if (state.stage === 'visitor-predict') {
      showModel('<span class="lesson-model-icon">🔔 + 🪪 + 🗺️</span><span>School bell, visitor badge and a map point to a visitor arriving during the school day.</span>');
      prompt.textContent = state.visitorMistakes
        ? 'Kanıtları yeniden karşılaştır: ziyaretçi kartı ve harita, okulda yön bulmaya yardım edilmesini gösteriyor.'
        : 'İpuçlarını kullanarak içerik başlamadan önce yeni öğrencinin sıradaki okul deneyimini tahmin et.';
      for (const action of legalActions) {
        if (action.id === 'predict-school-tour') addAction('🗺️ A student shows the visitor around school', action.id);
        if (action.id === 'predict-visitor-assembly') addAction('🏫 The visitor joins an assembly', action.id);
        if (action.id === 'predict-visitor-lunch') addAction('🍽️ The visitor joins the lunch line', action.id);
      }
      return;
    }

    if (state.stage === 'visitor-complete') {
      showModel('<span class="lesson-model-icon">✅ 🔔 🪪 🗺️</span><span>İlk üç adım tamamlandı. Şimdi okul anonsunu baştan sona dinleyip ana konusunu bulacaksın; konuşma veya kayıt yok.</span>');
      prompt.textContent = 'Bir okul gününde zil çalar; ardından duyurunun bütününü dinleyerek ne hakkında olduğunu bul.';
      addAction('Start the school announcement level', 'start-listening-main-topic');
      return;
    }

    if (state.stage === 'listening-topic-ready') {
      showModel('<span class="lesson-model-icon">🔊 🏫</span><span><b>Dinleme yolu:</b> Önce duyurunun tamamını dinle. Ana konu, metnin en çok ne hakkında olduğudur; tek bir saati veya yeri seçmek değildir.</span>');
      prompt.textContent = 'Okul anonsunu baştan sona dinle. Dinlerken hangi okul etkinliğinden söz edildiğini düşün.';
      addAction('▶ Listen to the whole announcement', 'play-school-announcement');
      return;
    }

    if (state.stage === 'listening-topic-playing') {
      showModel('<span class="lesson-model-icon">🔊 🎧</span><span>Duyurunun tamamını dinle. Bütün mesajın ana fikrini aklında tut; ayrıntı soruları sonraki adımda gelecek.</span>');
      prompt.textContent = 'Duyuru bitince ana konu seçenekleri açılır.';
      addAction('↻ Replay announcement', 'play-school-announcement');
      return;
    }

    if (state.stage === 'listening-topic-answer') {
      showModel('<span class="lesson-model-icon">🧠 → 🏫</span><span>Ana konu, duyurunun bütününde tekrar eden asıl olaydır. Saat ve yer bilgileri tek başına ana konu değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Seçimin duyurunun bütününü anlatmıyor. Ayrıntı olan saat ve yeri bir kenara bırak; duyurunun asıl etkinliğini bul.' : 'Duyurunun tamamı en çok hangi okul konusu hakkında?';
      addAction('🏫 A school assembly', 'pick-topic-assembly');
      addAction('📚 A library visit', 'pick-topic-library');
      addAction('🍽️ A lunch break', 'pick-topic-lunch');
      return;
    }

    if (state.stage === 'listening-topic-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏫</span><span>Ana konu okul toplantısı/töreni. “Main topic” duyurunun genel olarak ne hakkında olduğuna cevap verir.</span>');
      prompt.textContent = 'Şimdi aynı duyuruyu yeniden dinleyip iki önemli ayrıntıyı bul: saat ve yer.';
      addAction('Continue to the detail clues', 'start-guided-listening-details');
      return;
    }

    if (state.stage === 'listening-details-ready') {
      showModel('<span class="lesson-model-icon">🔁 🕘 📍</span><span><b>Rehberli tekrar:</b> Duyuruyu bir kez daha dikkatle dinle. Sonra önce saati, ardından yeri seç.</span>');
      prompt.textContent = 'Ayrıntı bulmak için duyurunun tamamını tekrar dinle.';
      addAction('▶ Replay the announcement for details', 'play-details-announcement');
      return;
    }

    if (state.stage === 'listening-details-playing') {
      showModel('<span class="lesson-model-icon">🎧 🕘 📍</span><span>Bu kez özellikle “ne zaman?” ve “nerede?” bilgilerini dinle.</span>');
      prompt.textContent = 'Duyuru bitince önce saat, sonra yer seçimi açılacak.';
      addAction('↻ Replay announcement', 'play-details-announcement');
      return;
    }

    if (state.stage === 'listening-details-time') {
      showModel('<span class="lesson-model-icon">🕘</span><span>Duyurudaki sayısal zaman bilgisini bul. Ana konu sorusundan farklı olarak bu, tek bir ayrıntıdır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu saat duyuruda geçmiyor. Zil sonrası verilen zamanı yeniden hatırla.' : 'Okul toplantısı saat kaçta başlayacak?';
      addAction('9 o’clock', 'pick-time-nine');
      addAction('8 o’clock', 'pick-time-eight');
      addAction('10 o’clock', 'pick-time-ten');
      return;
    }

    if (state.stage === 'listening-details-place') {
      showModel('<span class="lesson-model-icon">📍</span><span>Şimdi duyuruda adı geçen yeri bul. Saat ve yer, ana konuyu destekleyen iki ayrı ayrıntıdır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu yer duyuruda söylenmedi. Ana salon ile sınıf ve kütüphaneyi ayırt ederek tekrar seç.' : 'Okul toplantısı nerede yapılacak?';
      addAction('🏛️ Main hall', 'pick-place-main-hall');
      addAction('🪑 Classroom', 'pick-place-classroom');
      addAction('📚 Library', 'pick-place-library');
      return;
    }

    if (state.stage === 'listening-details-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏫 🕘 📍</span><span>Okul toplantısı · 9 o’clock · main hall. Ana konuyu ve iki önemli ayrıntıyı ayırdın.</span>');
      prompt.textContent = 'Bu rehberli örnek bağımsız başarı sayılmaz. Şimdi yeni bir okul anonsunda duyduğun ayrıntıları kendin bul.';
      addAction('Yeni bağımsız anonsa geç', 'start-independent-listening-transfer');
      return;
    }

    if (state.stage === 'listening-transfer-ready') {
      showModel('<span class="lesson-model-icon">🎧 🏳️</span><span><b>Yeni bağımsız görev:</b> Bu kez cevap ipucu yok. Anonsu baştan sona dinle; sonra duyduğun ayrıntıları yeni okul bağlamında seç.</span>');
      prompt.textContent = 'Republic Day hazırlık anonsunu dinlemeye hazır mısın? Konuşmana veya ses kaydetmene gerek yok.';
      addAction('▶ Yeni anonsu dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-playing') {
      showModel('<span class="lesson-model-icon">🔊 🎧</span><span>Mesajın tamamını dinle. Zamanı, yeri ve getirilmesi istenen eşyayı aklında tut.</span>');
      prompt.textContent = 'Anons bittiğinde üç ayrıntıyı sırayla bulacaksın.';
      addAction('↻ Baştan tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-time') {
      showModel('<span class="lesson-model-icon">🕘</span><span>İpucu ve çalışılmış örnek yok. Duyduğun bilgiyi seçeneklerle karşılaştır; istersen anonsu tekrar dinle.</span>');
      prompt.textContent = 'Bağımsız görev · Anons saat kaçta başlayacağını söylüyor?';
      addAction('10 in the morning', 'pick-transfer-time-ten');
      addAction('9 in the morning', 'pick-transfer-time-nine');
      addAction('11 in the morning', 'pick-transfer-time-eleven');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-place') {
      showModel('<span class="lesson-model-icon">📍</span><span>Şimdi yeni bağlamdaki yer ayrıntısını bul. Önceki leveldeki cevapları burada kullanamazsın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu yer seçimi anonsla eşleşmedi. Duyduğun yer adını hatırla veya anonsu yeniden dinle.' : 'Bağımsız görev · Republic Day assembly nerede yapılacak?';
      addAction('School garden', 'pick-transfer-place-garden');
      addAction('Main hall', 'pick-transfer-place-main-hall');
      addAction('Classroom', 'pick-transfer-place-classroom');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-item') {
      showModel('<span class="lesson-model-icon">🎒</span><span>Son olarak, öğrencilerden yanlarında getirmeleri istenen eşyayı duyduğun mesajdan seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu eşya anonsla eşleşmedi. Eşya ayrıntısını yeniden kontrol edebilirsin.' : 'Bağımsız görev · Öğrenciler yanlarında ne getirmeli?';
      addAction('A blue class banner', 'pick-transfer-item-banner');
      addAction('A notebook', 'pick-transfer-item-notebook');
      addAction('A lunch tray', 'pick-transfer-item-lunch-tray');
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏳️ 🕙 🌿</span><span>Yeni anonsun ayrıntılarını bağımsız buldun: 10 in the morning · school garden · blue class banner.</span>');
      prompt.textContent = 'Bu yeni bağlamdaki üç doğru ayrıntı, bağımsız aktarım denemesini tamamladı. Bu otomatik oyun kanıtı öğretmen veya öğrenci kabulü yerine geçmez.';
      addAction('Anlam çıkarma modelini aç', 'start-listening-meaning-model');
      return;
    }

    if (state.stage === 'listening-meaning-prediction') {
      showModel('<span class="lesson-model-icon">🏳️ 🎶</span><span><b>Model · ilk tahmin:</b> Sahnedeki bayrak kurdeleleri ve koro notası bir kutlama hazırlığını düşündürüyor. Anonsu dinleyince bu tahmini kanıtla kontrol edeceğiz.</span>');
      prompt.textContent = 'Sahnedeki ipuçları hangi okul bağlamını düşündürüyor?';
      addAction('🇹🇷 Republic Day preparation', 'predict-meaning-celebration');
      addAction('📚 A quiet library lesson', 'predict-meaning-lesson');
      addAction('🍽️ Lunch break', 'predict-meaning-lunch');
      return;
    }

    if (state.stage === 'listening-meaning-ready') {
      showModel('<span class="lesson-model-icon">🔊 🏳️ 🎶</span><span>Şimdi bütün anonsu dinle. Sonra ilk tahminini bayrak takımı ve koro hakkındaki ayrıntılarla kontrol edip bu iki ayrıntıyı sınıflandıracağız.</span>');
      prompt.textContent = 'Cumhuriyet Bayramı hazırlık anonsunu baştan sona dinle.';
      addAction('▶ Anonsu dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-playing') {
      showModel('<span class="lesson-model-icon">🎧 🏫</span><span>İlk tahminini aklında tut. Bayrak takımı ve koronun yaptığı işleri dinle; istersen anonsu baştan tekrar oynat.</span>');
      prompt.textContent = 'Anons bitince duyduğun ayrıntıları birlikte inceleyeceğiz.';
      addAction('↻ Baştan tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-classify-flag') {
      showModel('<span class="lesson-model-icon">🏳️ 🥪 📚</span><span><b>Sınıflandırma 1/2:</b> Kutlama hazırlığına ait ayrıntıyı ayır. Kütüphane grubu da anons içinde geçiyor; bu, farklı bir etkinliktir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Yanlış seçim. Reading corner sözü kutlama hazırlığı değil; bayrak takımının süsleri asmasını bul.' : 'Anons hangi ayrıntıyı Republic Day hazırlığı olarak veriyor?';
      addAction('🏳️ The flag team hangs decorations', 'classify-meaning-flag-team');
      addAction('📚 The library group meets', 'classify-meaning-library-group');
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-classify-anthem') {
      showModel('<span class="lesson-model-icon">🎶 🥪</span><span><b>Sınıflandırma 2/2:</b> İkinci kutlama ayrıntısını bul. Millî marş provası, bayrak hazırlığıyla aynı kutlama bağlamına aittir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Lunch tray öğün molası ipucudur. Koronun yaptığı işi tekrar dinleyip seç.' : 'Koronun yaptığı iş hangi kutlama ayrıntısıdır?';
      addAction('🎶 The choir practises the national anthem', 'classify-meaning-national-anthem');
      addAction('🍽️ Students carry lunch trays', 'classify-meaning-lunch-tray');
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-compare') {
      meaningCompareClues.clear();
      showModel('<span class="lesson-model-icon">🏳️ + 🎶 → 🇹🇷</span><span>Şimdi karşılaştır: ilk tahmindeki kutlama fikri, bayrak hazırlığı ve millî marş provasıyla destekleniyor. Bu iki ayrıntı aynı ana bağlamda birleşiyor.</span>');
      prompt.textContent = state.listeningMistakes ? 'Reading corner ayrıntısı başka bir gruba ait. Bayrak ve koro ayrıntılarını ilk tahmininle karşılaştır.' : 'Sahne ipuçları ile iki duyulan ayrıntı ilk tahminini nasıl kontrol ediyor?';
      addAction('İkisi de Republic Day hazırlığı tahminimi destekliyor', 'compare-meaning-celebration-clues');
      addAction('Reading corner tahminimi destekliyor', 'compare-meaning-library-clue');
      return;
    }

    if (state.stage === 'listening-meaning-complete') {
      showModel('<span class="lesson-model-icon">✅ 🏳️ 🎶 🇹🇷</span><span>Model yolu: ilk tahmin → duyulan ayrıntıları sınıflandırma → ayrıntıları sahneyle karşılaştırma. Bu adım tek başına bağımsız ustalık kanıtı değildir.</span>');
      prompt.textContent = 'Bayrak ve millî marş ipuçları kutlama tahminini destekledi. Sonraki seviyede bu ipuçları arasındaki ilişkiyi rehberli biçimde kuracağız.';
      addAction('Sınıf yardımcısının görevini çöz', 'start-responsibility-guided-level');
      return;
    }

    if (state.stage === 'responsibility-ready') {
      showModel('<span class="lesson-model-icon">📚</span><span><b>Örnek:</b> Resim dersinden sonra boya kalemleri masada kaldı. Sınıf yardımcısı kalemleri kutuya dizer, böylece sonraki grup temiz masada çalışır. Şimdi yeni bir duyuruda iki ipucu arasındaki bağı kendin bul.</span>');
      prompt.textContent = 'Önce duyurunun tamamını dinle. Ardından biten rutini, ilgili kanıtları ve sınıf yardımcısının yapması gereken işi sırayla seç.';
      addAction('Sınıf duyurusunu dinle', 'play-responsibility-announcement');
      return;
    }

    if (state.stage === 'responsibility-playing') {
      showModel('<span class="lesson-model-icon">📖</span><span>Dinlerken okuma saatinin ne zaman bittiğini, kitapların nerede kaldığını ve sonraki ders için neyin hazır olması gerektiğini aklında tut.</span>');
      prompt.textContent = 'Duyuru tamamlanınca ilk ilişki sorusu açılacak.';
      addAction('Duyuruyu baştan tekrar dinle', 'play-responsibility-announcement');
      return;
    }

    if (state.stage === 'responsibility-routine') {
      showModel('<span class="lesson-model-icon">📖 → 📚</span><span><b>İlişki adımı 1/3:</b> Önce olayın hangi okul rutiniyle bağlantılı olduğunu bul. Bir rutin sona erince sınıf yardımcısının görevi başlayabilir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrak ve öğle yemeği bu duyurudaki zaman ilişkisini açıklamıyor. Kitapların kullanıldığı okul rutinini yeniden dinle.' : 'Duyuruda hangi rutin sona erdi?';
      addAction('Reading time has ended', 'identify-responsibility-ended-routine');
      addAction('The choir is practising', 'responsibility-choir-routine');
      addAction('Students are having lunch', 'responsibility-lunch-routine');
      return;
    }

    if (state.stage === 'responsibility-evidence') {
      showModel('<span class="lesson-model-icon">📚 + ◻</span><span><b>İlişki adımı 2/3:</b> İki ayrı kanıtı eşleştir: ne masalarda kaldı ve rafta nasıl bir yer var? Bu ayrıntılar aynı sınıf yardımcısı görevini açıklamalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Koro veya okul haritası kitapların yerini açıklamıyor. Masa üstündeki kitaplarla raf ipucunu birlikte bul.' : 'Hangi iki duyulan ayrıntı kitapların nereye dönmesi gerektiğini birlikte gösteriyor?';
      addAction('Storybooks remain on group tables; the shelf has spaces', 'connect-responsibility-book-and-shelf-clues');
      addAction('The choir practises; the flag team hangs decorations', 'responsibility-choir-evidence');
      addAction('The campus map shows the lunch room', 'responsibility-map-evidence');
      return;
    }

    if (state.stage === 'responsibility-infer') {
      showModel('<span class="lesson-model-icon">📖 → 🗄</span><span><b>İlişki adımı 3/3:</b> Okuma saati bitti; kitaplar masalarda; rafta yer var. Bu kanıtlar sonraki ders başlamadan önce hangi görevin yapılması gerektiğini düşündürüyor?</span>');
      prompt.textContent = state.listeningMistakes ? 'Kanıtları yeniden birleştir: kitaplar masada, sonraki ders yakında ve rafta boş yer var. Sınıf yardımcısı için en uygun sonucu seç.' : 'Duyuruda doğrudan söylenmeyen, ama bütün ipuçlarının desteklediği görevi çıkar.';
      addAction('Return the storybooks to the shelf and clear the tables', 'infer-class-helper-next-action');
      addAction('Leave the books on the tables for the next class', 'responsibility-leave-books');
      addAction('Carry the books to the assembly hall', 'responsibility-take-books-to-hall');
      return;
    }

    if (state.stage === 'responsibility-complete') {
      showModel('<span class="lesson-model-icon">📚 ✓</span><span>Kanıt zinciri tamamlandı: okuma saati bitti → kitaplar masalarda kaldı ve rafta yer var → sınıf yardımcısı kitapları rafa döndürür, sonraki ders için masaları hazırlar.</span>');
      prompt.textContent = 'Görevin doğru çıkarımı, sahnedeki kitapları da rafa taşıdı. Bu rehberli çalışma bağımsız ustalık sayılmaz; L3.d ilişkileri tanıma ve L3.e çıkarım adımlarını çalıştın.';
      addAction('Bağımsız sınıf lideri görevine geç', 'start-independent-class-leader-transfer');
      return;
    }

    if (state.stage === 'leader-ready') {
      showModel('<span class="lesson-model-icon">🎧</span><span>Yeni bağımsız görev: Bu okul duyurusunu dinle. Sonra duyduğun ayrıntıları sınıflandır, sıraya koy ve yeni bir durum için kendi kararını ver. Çalışılmış örnek veya ipucu yok.</span>');
      prompt.textContent = 'Mikrofon gerekmez. Duyuruyu dinledikten sonra cevapları dokunarak seç; istersen duyuruyu yeniden dinle.';
      addAction('Sınıf lideri duyurusunu dinle', 'play-class-leader-assembly-announcement');
      return;
    }

    if (state.stage === 'leader-playing') {
      showModel('<span class="lesson-model-icon">🔊</span><span>Konuşmacı görevleri, bayrağı ve grubun ne zaman çıkacağını anlatıyor. Ayrıntıların birbirine nasıl bağlandığını hatırla.</span>');
      prompt.textContent = 'Duyurunun tamamını dinle. Bittikten sonra ipucu olmadan dört adımı çöz.';
      addAction('Duyuruyu baştan tekrar dinle', 'play-class-leader-assembly-announcement');
      return;
    }

    if (state.stage === 'leader-class-list') {
      showModel('<span class="lesson-model-icon">📋</span><span>Bu, duyurudan sonra ilk bağımsız seçim. Sınıf lideri çıkmadan önce neyi kontrol ediyor?</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu nesne duyurudaki kontrol görevini göstermiyor. Yeniden dinleyip herkesin hazır olup olmadığını anlamaya yarayan ipucunu seç.' : 'Duyurudaki ilk sınıf lideri görevini seç.';
      addAction('Check the class list', 'class-leader-check-class-list');
      addAction('Carry the lunch tray', 'class-leader-check-lunch-tray');
      addAction('Put away a paintbrush', 'class-leader-check-paintbrush');
      addAction('Duyuruyu yeniden dinle', 'replay-class-leader-assembly-announcement');
      return;
    }

    if (state.stage === 'leader-flag') {
      showModel('<span class="lesson-model-icon">🏳️</span><span>İkinci ayrıntıyı bul. İki görev de aynı çıkış hazırlığına ait olmalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitaplar ve tepsi duyuruda geçmiyor. Bayram töreni için liderin aldığı nesneyi yeniden bul.' : 'Sınıf lideri listeyi kontrol ettikten sonra hangi nesneyi alıyor?';
      addAction('Take the school flag', 'class-leader-take-school-flag');
      addAction('Carry the storybooks', 'class-leader-take-storybooks');
      addAction('Take the lunch tray', 'class-leader-take-lunch-tray');
      addAction('Duyuruyu yeniden dinle', 'replay-class-leader-assembly-announcement');
      return;
    }

    if (state.stage === 'leader-order') {
      showModel('<span class="lesson-model-icon">📋 → 🏳️ → 👥</span><span>Şimdi sınıf liderinin görevlerini ve grubun sıraya girmesini duyduğun sıraya göre birleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu sıra, sınıf listesinin ve bayrağın ne zaman kullanıldığını karıştırıyor. Duyurudaki ilişkiyi yeniden kur.' : 'Duyurudaki anlamı en iyi hangi sıra kuruyor?';
      addAction('Check the class list → take the flag → help everyone line up', 'class-leader-order-duty-sequence');
      addAction('Leave first → check the list → take the flag', 'class-leader-order-leave-first');
      addAction('Line up → leave → check the list', 'class-leader-order-line-before-list');
      addAction('Duyuruyu yeniden dinle', 'replay-class-leader-assembly-announcement');
      return;
    }

    if (state.stage === 'leader-apply') {
      showModel('<span class="lesson-model-icon">👥</span><span>Yeni durum: Sınıf sıraya girdi, ama bir öğrenci hâlâ hazır değil. Sınıf liderinin sorumluluğuna uygun kararı seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Duyurudaki anlam, sınıfın tamamı hazır olmadan ayrılmamayı gerektiriyor. Yeni durum için güvenli ve kapsayıcı seçimi yap.' : 'Sınıfın birlikte ve hazır çıkmasını sağlayan kararı seç.';
      addAction('Wait and help the classmate join the line before leaving', 'class-leader-wait-for-everyone-ready');
      addAction('Leave the classmate behind and go with the flag', 'class-leader-leave-student-behind');
      addAction('Put the flag away and start the lesson', 'class-leader-put-flag-away');
      return;
    }

    if (state.stage === 'leader-complete') {
      showModel('<span class="lesson-model-icon">📋 ✓</span><span>Bağımsız kanıt zinciri tamamlandı: lider sınıfı kontrol eder, bayrağı alır, grubu sıraya hazırlar ve herkes hazır olana kadar birlikte kalır.</span>');
      prompt.textContent = state.listeningMistakes === 0
        ? 'Dört bağımsız adımı da ilk denemede yaptın. Bu sonuç yalnız bu yeni görev için bağımsız yanıt kanıtıdır; öğretmen ve cihaz kabulü ayrıca gerekir.'
        : 'Düzeltmelerle görevi tamamladın; ilk deneme bağımsız ustalık kanıtı olarak sayılmadı. Sahnede tören çıkışı hazırlandı.';
      addAction('Dinleme sürecine ilişkin düşünce ve hislerini incele', 'start-listening-reflection-model');
      return;
    }

    if (state.stage === 'reflection-thought') {
      showModel('<span class="lesson-model-icon">YANSIT</span><span>Çalışılmış ilk düşünce: “Sınıf lideri yalnızca bayrağı taşır.” Bu bir başlangıç tahminidir; duyuruyu dinleyince değişebilir.</span>');
      prompt.textContent = 'Şimdi aynı duyuruyu dinle. Sonra hangi ayrıntının düşünceyi geliştirdiğini ve sende hangi düşünceyi ya da hissi uyandırdığını seç. Konuşma veya kayıt gerekmez.';
      addAction('Sınıf lideri duyurusunu dinle', 'play-listening-reflection-announcement');
      return;
    }

    if (state.stage === 'reflection-playing') {
      showModel('<span class="lesson-model-icon">DİNLE</span><span>Başlangıç tahminini, sınıf listesini kontrol etme ve herkesin hazır olmasına yardım etme ayrıntılarıyla karşılaştır.</span>');
      prompt.textContent = 'Duyurunun tamamını dinle. Bittiğinde hangi kanıtın başlangıç düşünceni etkilediğini seç.';
      addAction('Duyuruyu yeniden dinle', 'play-listening-reflection-announcement');
      return;
    }

    if (state.stage === 'reflection-evidence') {
      showModel('<span class="lesson-model-icon">KANIT</span><span>Yansıtma, yalnız dikkat çeken bir nesneyi saymak değildir. Duyduğun ayrıntıyı ilk düşüncenle ilişkilendir.</span>');
      prompt.textContent = state.listeningMistakes
        ? 'Rengi veya öğle yemeğini değil, duyuruda liderin yaptığı ve grubun hazır olmasını sağlayan işi düşün.'
        : 'Hangi duyulan ayrıntı, “lider yalnızca bayrağı taşır” düşüncesini değiştirmeye yardım eder?';
      addAction('Lider önce sınıf listesini kontrol eder ve herkesin sıraya girmesine yardım eder', 'identify-reflection-changing-evidence');
      addAction('Bayrağın rengi kırmızıdır', 'reflection-flag-colour-only');
      addAction('Öğrenciler öğle yemeği tepsisi taşır', 'reflection-lunch-detail');
      addAction('Duyuruyu yeniden dinle', 'play-listening-reflection-announcement');
      return;
    }

    if (state.stage === 'reflection-response') {
      showModel('<span class="lesson-model-icon">DÜŞÜN</span><span>Kanıtı bulduktan sonra kendi düşünceni veya hissini seçebilirsin. Bu kişisel yanıt saklanmaz ve duygu doğru/yanlış diye puanlanmaz; yalnız kanıtla bağ kurman değerlendirilir.</span>');
      prompt.textContent = state.listeningMistakes
        ? 'Hissettiğin şey yanlış değildir. Seçtiğin gerekçeyi, duyuruda gerçekten anlatılan liste ve grup hazırlığı kanıtına bağla.'
        : 'Hangi düşünce ya da his, duyduğun sınıf listesi ve birlikte hazırlanma kanıtına dayanıyor?';
      addAction('Sınıf liderinin herkesi hazırladığını anlayınca yardıma daha hazır hissediyorum', 'choose-evidence-linked-personal-reflection');
      addAction('Listeyi kontrol edip gruba yardım ettiğini öğrenince görevini daha iyi anlıyorum', 'reflection-feeling-supported');
      addAction('Bayrak kırmızı olduğu için kendime güveniyorum', 'reflection-feeling-colour-only');
      addAction('Sınıf liderinin tek görevi bayrağı taşımaktır', 'reflection-flag-only-conclusion');
      return;
    }

    if (state.stage === 'reflection-complete') {
      showModel('<span class="lesson-model-icon">YANSIT</span><span>Örnekte ilk düşünce, duyulan görev ayrıntılarıyla yeniden ele alındı. Yansıtma, kişisel düşünceyi veya hissi ilgili kanıta bağlar.</span>');
      prompt.textContent = 'Bu model aşaması bağımsız ustalık vermez. Kişisel hissin saklanmadı; yalnız kanıtla ilişkilendirilmiş yansıtma adımı tamamlandı.';
      addAction('Continue to the guided quiet-entry challenge', 'start-quiet-entry-reflection');
      return;
    }

    if (state.stage === 'quiet-entry-ready' || state.stage === 'quiet-entry-playing') {
      showModel('<span class="lesson-model-icon">DİNLE</span><span>Okula giriş ve toplanma yeriyle ilgili duyurudaki iki ipucunu dinle. Sessiz giriş, herkesin sonraki yönergeyi duymasına yardım eder.</span>');
      prompt.textContent = state.stage === 'quiet-entry-playing' ? 'Duyuruyu dinle. Ses bitince sessiz giriş ve sınıf listesi ipuçlarını ayır.' : 'Duyuruyu dinle; ardından sessiz giriş için hangi iki ipucunun önemli olduğunu bul.';
      addAction(state.stage === 'quiet-entry-playing' ? 'Duyuruyu yeniden dinle' : 'Sessiz giriş duyurusunu dinle', state.stage === 'quiet-entry-playing' ? 'play-quiet-entry-announcement' : 'play-quiet-entry-announcement');
      return;
    }
    if (state.stage === 'quiet-entry-evidence') {
      showModel('<span class="lesson-model-icon">İPUCU</span><span>“Please enter quietly” giriş davranışını; “check the class list” sıradaki işi gösterir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Renk veya saat ayrıntısı sessiz giriş davranışını açıklamaz. Masadaki iki yönerge kartını karşılaştır.' : 'Masa üstündeki iki yönerge kanıtını bul: sessiz giriş ve sınıf listesini kontrol etme.';
      addAction('Please enter quietly + check the class list', 'identify-quiet-entry-announcement-clue');
      addAction('Assembly main hall + morning greeting', 'quiet-entry-assembly-time-only');
      addAction('Flag colour + class banner', 'quiet-entry-flag-colour-only');
      addAction('Duyuruyu yeniden dinle', 'play-quiet-entry-announcement');
      return;
    }
    if (state.stage === 'quiet-entry-reflection') {
      showModel('<span class="lesson-model-icon">YANSIT</span><span>Bir düşünceyi, duyduğun yönergeyle ve bu yönergenin neden gerekli olduğuyla bağla.</span>');
      prompt.textContent = 'Hangi yansıtma sessiz giriş kanıtını bir gerekçeyle bağlıyor?';
      addAction('Sessiz girersem herkes toplanma yönergesini duyabilir; listeyi kontrol etmek kimin hazır olduğunu gösterir.', 'choose-quiet-entry-evidence-reflection');
      addAction('Duyuruda bir bayrak geçtiği için kendime güveniyorum.', 'quiet-entry-flag-only-reflection');
      addAction('Bir gerekçe vermeden yalnız “tamam” derim.', 'quiet-entry-no-reason');
      return;
    }
    if (state.stage === 'quiet-entry-complete') {
      showModel('<span class="lesson-model-icon">TAMAM</span><span>Kanıtı seçtin ve onu bir gerekçeyle ilişkilendirdin.</span>');
      prompt.textContent = 'Bu rehberli seviye bağımsız ustalık vermez. Sonraki görev yeni duyuruda sorumluluk ve kanıt eşleştirmesini bağımsız dener.';
      addAction('Continue to the independent visitor-guide challenge', 'start-visitor-guide-transfer');
      return;
    }
    if (state.stage === 'visitor-guide-ready' || state.stage === 'visitor-guide-playing') {
      showModel('<span class="lesson-model-icon">YENİ GÖREV</span><span>Yeni bir duyuru dinle. Ziyaretçiye yardım edecek rolü seç ve kararını duyduğun tam ipucuyla destekle.</span>');
      prompt.textContent = state.stage === 'visitor-guide-playing' ? 'Duyuruyu dinle; ses bittiğinde uygun rolü seç.' : 'Bağımsız görev: ziyaretçiye hangi yardımın gerektiğini duyurudan bul.';
      addAction('Ziyaretçi duyurusunu dinle', 'play-visitor-guide-announcement');
      return;
    }
    if (state.stage === 'visitor-guide-role') {
      showModel('<span class="lesson-model-icon">ROLÜ SEÇ</span><span>Konuşmacı yeni öğrencinin nerede beklediğini ve toplanma yerinin değiştiğini söylüyor. Bu, bir yön bulma yardımını destekler.</span>');
      prompt.textContent = state.listeningMistakes ? 'Duyurudaki yeni öğrenciyi ve değişen yeri düşün; genel olarak yararlı görünen her iş uygun değildir. Rozet, flama ve tepsiyi yeniden incele.' : 'Holdeki rozet, flama ve tepsiyi incele. Duyurudaki ayrıntılara uyan sorumluluğu seç; sol panel seçenekleri de açık.';
      addAction('Yeni öğrenciyi okul bahçesindeki toplanma yerine götürmesine yardım etmek', 'choose-visitor-guide-responsibility');
      addAction('Bayrağı tören alanına taşımak', 'visitor-guide-carry-flag');
      addAction('Öğle yemeği tepsisi hazırlamak', 'visitor-guide-take-lunch');
      return;
    }
    if (state.stage === 'visitor-guide-evidence') {
      showModel('<span class="lesson-model-icon">KANITI SEÇ</span><span>Görev, “new student” ve “meeting place is now the school garden” ipuçlarına dayanır.</span>');
      prompt.textContent = 'Rozetteki yeni öğrenci ile haritadaki yeni toplanma yerini birlikte doğrula. Sol panelde tam duyuru kanıtı seçeneği de var.';
      addAction('Yeni öğrenci kapıda; toplanma yeri artık okul bahçesi.', 'choose-visitor-guide-supporting-clue');
      addAction('Öğrenci ön kapıda.', 'visitor-guide-front-door-only');
      addAction('Sınıf bayrağı.', 'visitor-guide-class-banner-only');
      return;
    }
    if (state.stage === 'visitor-guide-complete') {
      showModel('<span class="lesson-model-icon">GÖREV TAMAM</span><span>Bir rol seçtin ve kararını duyurudan alınan kanıtla destekledin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu kullandın; bu deneme bağımsız ustalık puanı vermez.' : 'İki kararı da ilk denemede doğru yaptın. Bu görev yalnız bu yeni duyuruya transferi ölçer.';
      addAction('Continue to the classroom permission-request example', 'start-permission-request-model');
      return;
    }
    if (state.stage === 'permission-request-ready' || state.stage === 'permission-request-playing') {
      showModel('<span class="lesson-model-icon">DİNLE</span><span>İzin isterken kısa ve nazik bir soru kullanılır. Modeli dinle; sonra sınıf panosunda ikili çalışma için öğretmene iletilecek isteği bul.</span>');
      prompt.textContent = state.stage === 'permission-request-playing' ? 'Duyuru bitince sınıf panosundaki üç durumu incele.' : 'Örnek cümleyi dinle; sınıf panosundaki durumları sonra karşılaştır.';
      addAction('Play the permission request example', 'play-permission-request-model');
      return;
    }
    if (state.stage === 'permission-request-choose') {
      showModel('<span class="lesson-model-icon">ÖRNEĞİ SEÇ</span><span>“May I…?” birinden izin ister. Dinlediğin cümle, ikili çalışma için öğretmenden izin istemektedir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kırmızı işaretli kart izin istemiyor ya da başka bir konuya ait. Panodaki simgeleri yeniden incele.' : 'Öğretmene sunmak için panoda hem nazik izin sorusunu hem de ikili çalışma durumunu eşleştir. Sol panel seçenekleri de kullanılabilir.';
      addAction('May I work in pairs for this activity, please?', 'identify-polite-pair-work-permission-request');
      addAction('I work in pairs every day.', 'permission-request-i-work-in-pairs');
      addAction('Can we eat lunch now?', 'permission-request-can-we-eat-lunch');
      addAction('Replay the model', 'play-permission-request-model');
      return;
    }
    if (state.stage === 'permission-request-complete') {
      showModel('<span class="lesson-model-icon">TAMAM</span><span>“May I…?” açıkça izin isteyen nazik bir soru kalıbıdır.</span>');
      prompt.textContent = 'Öğretmene nazik izin sorusu ilettin; ikili çalışma düzeni açıldı. Bu model, sınavdaki izin isteme konusunu dinleyerek tanıtır; konuşma kaydı veya bağımsız konuşma ustalığı ölçmez.';
      addAction('Continue to positive statement intonation', 'start-positive-statement-intonation');
      return;
    }
    if (state.stage === 'statement-intonation-ready' || state.stage === 'statement-intonation-playing') {
      showModel('<span class="lesson-model-icon">DİNLE</span><span>Okulda olumlu bildirme cümlelerinin sonunda ses genellikle alçalır. Örneği dinle; sonra duyduğun ezgiyi ve anlamı eşleştir.</span>');
      prompt.textContent = state.stage === 'statement-intonation-playing' ? 'Cümle bitince sesin son bölümüne dikkat et.' : 'Örneği dinleyerek başla.';
      addAction('Play the positive statement', 'play-positive-statement-model');
      return;
    }
    if (state.stage === 'statement-intonation-contour') {
      showModel('<span class="lesson-model-icon">EZGİYİ SEÇ</span><span>Bildirme cümlesi: “Students listen while the teacher is speaking.” Bu tür olumlu cümlede son ezgi aşağı iner.</span>');
      prompt.textContent = state.listeningMistakes ? 'Soru gibi yükselen ezgi arama; duyduğun bildirme cümlesinin sonunda ses alçalır.' : 'Duyduğun olumlu bildirme cümlesinin son ezgisi hangisi?';
      addAction('Falling intonation: ↘', 'choose-falling-positive-statement-contour');
      addAction('Rising intonation: ↗', 'choose-rising-question-contour');
      addAction('Replay the model', 'play-positive-statement-model');
      return;
    }
    if (state.stage === 'statement-intonation-match') {
      showModel('<span class="lesson-model-icon">ANLAMI EŞLEŞTİR</span><span>Olumlu bildirme cümlesi sınıf davranışını anlatır; soru ise bilgi ister.</span>');
      prompt.textContent = state.listeningMistakes ? 'Soru biçimi bilgi ister. Duyduğun cümlede soru sözcük düzeni yok; sınıf kuralını bildiren cümleyi seç.' : 'Duyduğun sesle eşleşen, öğretmen konuşurken yapılacak davranışı bildiren cümleyi seç.';
      addAction('Students listen while the teacher is speaking.', 'match-positive-statement-to-classroom-rule');
      addAction('Do students listen while the teacher is speaking?', 'match-rising-classroom-question');
      addAction('May I work in pairs, please?', 'match-permission-question');
      addAction('Replay the model', 'play-positive-statement-model');
      return;
    }
    if (state.stage === 'statement-intonation-complete') {
      showModel('<span class="lesson-model-icon">TAMAM</span><span>Bildirme cümlesini alçalan ezgiyle tanıdın ve sınıf davranışıyla eşleştirdin.</span>');
      prompt.textContent = 'Bu rehberli dinleme alıştırmasıdır; konuşma kaydı ve bağımsız sesletim ustalığı içermez.';
      addAction('Continue to build a school-responsibility sentence', 'start-class-leader-duty-sentence');
      return;
    }
    if (state.stage === 'duty-sentence-subject') {
      showModel('<span class="lesson-model-icon">CÜMLE KUR</span><span>Sorumluluk cümlesi, sorumlu olan kişi/rol ve onun yaptığı işi anlatır. Cümlenin başında görevi üstlenen rolü bul.</span>');
      prompt.textContent = state.listeningMistakes ? 'Salon bir yerdir; bir görev yapabilen okul rolünü seç.' : 'Who helps a group line up for the school assembly?';
      addAction('A class leader', 'choose-a-class-leader-subject');
      addAction('The assembly hall', 'duty-subject-assembly-hall');
      return;
    }
    if (state.stage === 'duty-sentence-ready' || state.stage === 'duty-sentence-playing') {
      showModel('<span class="lesson-model-icon">GÖREVİ DİNLE</span><span>Yeni görev: bir sınıf rolünün yaptığı işi dinle, cümleyi dokunarak kur ve olumlu bildirme ezgisini seç. Konuşman veya ses kaydı gerekmez.</span>');
      prompt.textContent = state.stage === 'duty-sentence-playing' ? 'Örnek bitince duyduğun rol ve görevi kur.' : 'Yeni sınıf sorumluluğu örneğini dinle.';
      addAction('Play the class-leader duty example', 'play-class-leader-duty-model');
      return;
    }
    if (state.stage === 'duty-sentence-verb') {
      showModel('<span class="lesson-model-icon">EYLEMİ SEÇ</span><span>“A class leader” tek bir kişidir. Present simple’da he/she/it ile fiile -s gelir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Özne tekil: “A class leader helps …” biçiminde -s kullan.' : 'Which present-simple verb completes “A class leader ___ their group”?';
      addAction('helps', 'choose-present-simple-helps-verb');
      addAction('help', 'duty-verb-help');
      return;
    }
    if (state.stage === 'duty-sentence-purpose') {
      showModel('<span class="lesson-model-icon">GÖREVİ TAMAMLA</span><span>Okul sorumluluğuna uyan amaç, seçtiğin rolün eylemini tamamlar.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sınıf lideri gruba yardımcı olur; bu eylemi tören hazırlığıyla tamamla.' : 'Choose the phrase that completes the class leader’s assembly responsibility.';
      addAction('line up for assembly', 'choose-class-assembly-purpose');
      addAction('set out lunch trays', 'duty-purpose-lunch-trays');
      return;
    }
    if (state.stage === 'duty-sentence-contour') {
      showModel('<span class="lesson-model-icon">EZGİYİ SEÇ</span><span>Yeni bağlamda kurduğun olumlu bildirme cümlesinin ezgisini de belirle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Olumlu bildirme cümlesi burada alçalan ezgiyle söylenir.' : 'Duyduğun cümlenin olumlu bildirme ezgisini seç.';
      addAction('Falling intonation: ↘', 'choose-falling-class-leader-statement-contour');
      addAction('Rising intonation: ↗', 'duty-contour-rising-question');
      addAction('Replay the model', 'play-class-leader-duty-model');
      return;
    }
    if (state.stage === 'duty-sentence-complete') {
      showModel('<span class="lesson-model-icon">TAM CÜMLE</span><span>A class leader helps their group line up for assembly.</span>');
      prompt.textContent = state.listeningMistakes ? 'Cümleyi düzelttin; bu tur bağımsız puan vermez. Yeni görevde okul sorumluluğu ve ezgi eşleştirmesini yeniden deneyeceksin.' : 'Dört kararı da ilk denemede yaptın: rol, fiil, görev ve ezgi. Okul sorumluluğunu yazılı olarak kurdun; konuşma istenmedi.';
      addAction('Continue to the school celebration notice', 'start-school-notice-reading-model');
      return;
    }
    if (state.stage === 'reading-notice-ready') {
      showModel('<div class="school-notice-preview" aria-label="Fictional school notice clue card"><strong>REPUBLIC DAY ASSEMBLY</strong><div class="school-notice-clues" role="img" aria-label="A flag and students gathered together"><span class="notice-flag" aria-hidden="true">⚑</span><span class="notice-students" aria-hidden="true"><i></i><i></i><i></i></span></div><small>NOTICE · MAIN HALL</small></div><span>Okul duyurusunu okumadan önce bildiklerini hatırla. Başlık, bayrak ve birlikte duran öğrenciler sana hangi okul deneyimini düşündürüyor?</span>');
      prompt.textContent = 'Önce duyuru kartındaki ipuçlarını incele.';
      addAction('Inspect the notice clues', 'inspect-school-notice-clues');
      return;
    }
    if (state.stage === 'reading-notice-clues') {
      showModel('<div class="school-notice-preview" aria-label="Fictional school notice clue card"><strong>REPUBLIC DAY ASSEMBLY</strong><div class="school-notice-clues" role="img" aria-label="A flag and students gathered together"><span class="notice-flag" aria-hidden="true">⚑</span><span class="notice-students" aria-hidden="true"><i></i><i></i><i></i></span></div><small>NOTICE · MAIN HALL</small></div><span>Başlıkla görselleri birleştir: bayrak ve birlikte toplanan öğrenciler sana okul töreni deneyimini hatırlatabilir. Ayrıntılı duyuruyu henüz okumuyoruz.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitaplar sessiz okumayı, tepsiler yemek servisini düşündürür. Burada bayrakla toplanan öğrenciler birlikte bir okul töreni ipucudur.' : 'Hangi iki görsel ipucu duyurunun okul töreniyle ilgili olduğunu destekliyor?';
      addAction('Flag + students gathering', 'connect-flag-and-gathering-clues');
      addAction('Books + quiet reading', 'connect-books-and-quiet-reading-clues');
      addAction('Trays + lunch table', 'connect-trays-and-lunch-clues');
      return;
    }
    if (state.stage === 'reading-notice-purpose') {
      showModel('<span class="lesson-model-icon">TAHMİN ET</span><span>Bayrak ve toplanan öğrenciler ipuçlarını okul töreni deneyiminle birleştirdin. Duyurunun ayrıntılarını okumadan önce amacını tahmin et.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpuçları okul kutlaması ve tören hazırlığıyla uyumlu. Kitap iadesi ya da yemek servisi bu görselleri açıklamıyor.' : 'Bu duyuru büyük olasılıkla ne için hazırlanmış?';
      addAction('Prepare for the national-day assembly', 'predict-national-day-assembly-purpose');
      addAction('Return books to the library', 'predict-library-return-purpose');
      addAction('Set out lunch for students', 'predict-lunch-service-purpose');
      return;
    }
    if (state.stage === 'reading-notice-complete') {
      showModel('<span class="lesson-model-icon">MODEL TAMAMLANDI</span><span>Başlık ve görsel ipuçlarını önceden bildiğin okul deneyimiyle bağladın ve okumadan önce amaca yönelik bir tahmin yaptın.</span>');
      prompt.textContent = 'Modelden sonra yeni bir okul rolü duyurusunda tahminini kendin yap.';
      addAction('Continue to the guided helper notice', 'start-guided-helper-notice-reading');
      return;
    }
    if (state.stage === 'reading-role-ready') {
      showModel('<div class="school-notice-preview" aria-label="Fictional class-helper route notice"><strong>CLASS HELPER ROUTE</strong><div class="school-notice-clues" role="img" aria-label="A helper badge and a route arrow"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">➜ <i></i><i></i></span></div><small>HELPER · HALLWAY</small></div><span>Yeni duyuru. Bu kez okul yardımcısının rolünü ve rota işaretini incele; görevini okumadan önce ipuçlarına dayanarak tahmin et.</span>');
      prompt.textContent = 'Rehberli tahmin için duyuru ipuçlarını aç.';
      addAction('Inspect the helper route notice', 'inspect-helper-route-notice');
      return;
    }
    if (state.stage === 'reading-role-clues') {
      showModel('<div class="school-notice-preview" aria-label="Fictional class-helper route notice"><strong>CLASS HELPER ROUTE</strong><div class="school-notice-clues" role="img" aria-label="A helper badge and a route arrow"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">➜ <i></i><i></i></span></div><small>HELPER · HALLWAY</small></div><span>Önceki modelde başlık ve görselleri bağlamıştın. Şimdi yardımcının rolüyle ok işaretini ilişkilendir ve bir sonraki görevini tahmin et.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitap resmi kütüphane görevini, yemek tepsisi öğle servisini destekler. Yardımcı rozeti ve koridor oku okul içi rehberliği düşündürür.' : 'Hangi ipuçları okul yardımcısının bir gruba yol göstereceğini destekliyor?';
      addAction('Helper badge + route arrow', 'connect-helper-badge-and-route-arrow');
      addAction('Helper badge + library books', 'connect-helper-badge-and-library-books');
      addAction('Helper badge + lunch trays', 'connect-helper-badge-and-lunch-trays');
      return;
    }
    if (state.stage === 'reading-role-prediction') {
      showModel('<span class="lesson-model-icon">TAHMİNİNİ UYGULA</span><span>Rozet ve koridor oku görev ipuçlarıdır. Şimdi yeni duyurunun olası işini seç; bu kez önceki yanıttan sonra kendi tahminini yapıyorsun.</span>');
      prompt.textContent = state.listeningMistakes ? 'Koridor oku grubu bir yere götürmeyi, kütüphane kitapları iade görevini düşündürür.' : 'Sınıf yardımcısı gruba hangi görevde yol gösterebilir?';
      addAction('Guide the group to the assembly hall', 'predict-helper-guides-group-to-assembly');
      addAction('Return the books to the library', 'predict-helper-returns-books');
      addAction('Prepare lunch for the class', 'predict-helper-prepares-lunch');
      return;
    }
    if (state.stage === 'reading-role-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ TAHMİN</span><span>Rozet ve rota işaretini kullanarak sınıf yardımcısının grubu tören salonuna götüreceğini tahmin ettin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltmelerinden sonra bu rehberli tur bağımsız ustalık sayılmaz.' : 'İki tahmin kararını ipucuna dayalı verdin; bu rehberli okuma öncesi çalışması bağımsız ustalık sayılmaz.';
      addAction('Try a new notice on your own', 'start-independent-welcome-notice-transfer');
      return;
    }
    if (state.stage === 'reading-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="New student welcome notice"><strong>NEW STUDENT WELCOME</strong><div class="school-notice-clues" role="img" aria-label="A welcome badge and a school map"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">⌖ <i></i></span></div><small>WELCOME · CLASSROOM</small></div><span>Yeni bağlam. Yardım yok: duyuru ipuçlarından ne olacağını tahmin et ve tahminini destekleyen kanıtı seç.</span>');
      prompt.textContent = 'Yeni duyurunun başlığını ve görsellerini incele.';
      addAction('Inspect the new-student notice', 'inspect-new-student-welcome-notice');
      return;
    }
    if (state.stage === 'reading-transfer-clues') {
      showModel('<div class="school-notice-preview" aria-label="New student welcome notice"><strong>NEW STUDENT WELCOME</strong><div class="school-notice-clues" role="img" aria-label="A welcome badge and a school map"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">⌖ <i></i></span></div><small>WELCOME · CLASSROOM</small></div><span>Bu farklı bir okul durumu. Tanıdık okul deneyimini kullanarak rol ve harita ipuçlarını ilişkilendir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitap ve yemek ipuçları yeni öğrenci karşılama başlığıyla uyuşmuyor. Rozet ve harita okul içinde yol bulmayı destekler.' : 'Hangi ipuçları yeni öğrencinin okulda yol bulmasına yardım edileceğini gösteriyor?';
      addAction('Welcome badge + school map', 'connect-welcome-badge-and-school-map');
      addAction('Welcome badge + library books', 'connect-welcome-badge-and-library-books');
      addAction('Welcome badge + lunch trays', 'connect-welcome-badge-and-lunch-trays');
      return;
    }
    if (state.stage === 'reading-transfer-prediction') {
      showModel('<span class="lesson-model-icon">YENİ BAĞLAM</span><span>Yardım olmadan tahmin et: rozet ve okul haritası, yeni öğrencinin hangi işe gereksinim duyduğunu anlatıyor olabilir?</span>');
      prompt.textContent = state.listeningMistakes ? 'Yeni öğrenci karşılama ve harita ipuçları sınıfı bulmaya rehberliği destekler; kitap iadesi ya da yemek servisi değil.' : 'Sınıf lideri yeni öğrenci için ne yapabilir?';
      addAction('Guide the new student to the classroom', 'predict-leader-guides-new-student-to-class');
      addAction('Return books to the library', 'predict-new-student-returns-library-books');
      addAction('Prepare lunch for the class', 'predict-new-student-prepares-lunch');
      return;
    }
    if (state.stage === 'reading-transfer-evidence') {
      showModel('<span class="lesson-model-icon">KANITINI SEÇ</span><span>Tahminini destekleyen, duyurudaki en güçlü ipucunu seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Öğrenci adı ve okul haritası sınıfı bulmasına yardım eder; kitap veya yemek servisi kanıtı değildir.' : '“Yeni öğrenciye sınıfını bulmasında yardım etme” tahminini hangi ipucu destekliyor?';
      addAction('The name label beside the school map', 'choose-map-and-name-label-as-evidence');
      addAction('A stack of library books', 'choose-library-book-as-evidence');
      addAction('The lunch table', 'choose-lunch-table-as-evidence');
      return;
    }
    if (state.stage === 'reading-transfer-complete') {
      showModel('<span class="lesson-model-icon">YENİ BAĞLAM</span><span>Yeni öğrenci ve okul haritası ipuçlarından sınıf liderinin yardımını tahmin ettin ve bunu destekleyen kanıtı seçtin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen cevaplar bu tur bağımsız ustalık puanı vermez.' : 'Üç kararı da ilk denemede, yardım almadan verdin.';
      addAction('Learn how to skim a school notice', 'start-notice-skimming-model');
      return;
    }
    if (state.stage === 'reading-skim-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Fictional assembly helper notice"><strong>ASSEMBLY HELPERS</strong><div class="school-notice-clues" role="img" aria-label="A helper badge, students and a hall arrow"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">➜ <i></i><i></i></span></div><small>MONDAY · 9:00 · SCHOOL HALL</small></div><span>Model: önce başlık ve büyük görsel ipuçlarına hızlıca bak. Böylece metnin genel olarak ne hakkında olduğunu anlarsın; henüz her ayrıntıyı arama.</span>');
      prompt.textContent = 'Duyurunun başlığını ve çevresindeki görselleri hızlıca incele.';
      addAction('Skim the notice', 'inspect-assembly-helper-notice');
      return;
    }
    if (state.stage === 'reading-skim-model-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Assembly helpers notice, Monday 9:00, school hall"><strong>ASSEMBLY HELPERS</strong><div class="school-notice-clues" role="img" aria-label="A helper badge, students and a hall arrow"><span class="notice-flag" aria-hidden="true">★</span><span class="notice-students" aria-hidden="true">➜ <i></i><i></i></span></div><small>MONDAY · 9:00 · SCHOOL HALL</small></div><span>Başlık “assembly helpers” diyor ve görselde öğrenciler salona yöneliyor. Bu genel konu ipuçlarını kullan; saat gibi küçük ayrıntılara sonra bakılır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitap ve yemek seçenekleri görünür başlık/ok ipuçlarıyla uyuşmuyor. “Assembly Helpers” ve salon oku tören görevini gösterir.' : 'Hızlıca bakınca duyuru genel olarak ne hakkında?';
      addAction('Students helping at the school assembly', 'identify-assembly-helper-notice-topic');
      addAction('Returning books to the library', 'identify-library-notice-topic');
      addAction('Serving lunch in the cafeteria', 'identify-lunch-notice-topic');
      return;
    }
    if (state.stage === 'reading-skim-model-complete') {
      showModel('<span class="lesson-model-icon">MODEL: SKIM</span><span>Başlığı ve geniş görsel ipuçlarını hızlıca tarayıp genel konuyu buldun. Bundan sonra ayrı bir taramada rol, yer ve saat gibi büyük bileşenleri arayacaksın.</span>');
      prompt.textContent = 'Bu model görevi bilgi gösterimi içindir; bağımsız ustalık vermez.';
      addAction('Scan the notice for role, action, and place', 'start-guided-quiet-entry-scan');
      return;
    }
    if (state.stage === 'reading-scan-guided-ready') {
      showModel('<div class="school-notice-preview" aria-label="Quiet classroom entry card"><strong>QUIET CLASSROOM ENTRY</strong><div class="notice-scan-lines"><span>ROLE <b>Students</b></span><span>ACTION <b>Enter quietly</b></span><span>PLACE <b>Classroom door</b></span></div><small>READ SILENTLY · FIND THE LABELED PART</small></div><span>Rehberli tarama: artık genel konuyu buldun. Kısa duyuruyu sessizce ve hızlıca tara; rol, yapılan iş ve yer gibi ana bileşenleri metindeki etiketlerden bul.</span>');
      prompt.textContent = 'Duyuru kartını incele; önce yapılan işi bul.';
      addAction('Open the quiet-entry notice', 'inspect-quiet-entry-card');
      return;
    }
    if (state.stage === 'reading-scan-guided-action') {
      showModel('<div class="school-notice-preview" aria-label="Quiet classroom entry: Students enter quietly at the classroom door"><strong>QUIET CLASSROOM ENTRY</strong><div class="notice-scan-lines"><span>ROLE <b>Students</b></span><span>ACTION <b>Enter quietly</b></span><span>PLACE <b>Classroom door</b></span></div><small>READ SILENTLY · FIND THE LABELED PART</small></div><span>R2.b örneği: metni hızlıca tara ve “ne yapmalı?” sorusuna karşılık gelen ACTION satırını bul.</span>');
      prompt.textContent = state.listeningMistakes ? '“Students” rolü söyler. “Enter quietly” yapılan işi açıklar.' : 'Hangi satır öğrencilerin ne yapacağını söylüyor?';
      addAction('ACTION: Enter quietly', 'find-quiet-entry-action');
      addAction('ROLE: Students', 'select-role-as-action');
      return;
    }
    if (state.stage === 'reading-scan-guided-place') {
      showModel('<div class="school-notice-preview" aria-label="Quiet classroom entry: Students enter quietly at the classroom door"><strong>QUIET CLASSROOM ENTRY</strong><div class="notice-scan-lines"><span>ROLE <b>Students</b></span><span>ACTION <b>Enter quietly</b></span><span>PLACE <b>Classroom door</b></span></div><small>READ SILENTLY · FIND THE LABELED PART</small></div><span>İlk bileşeni buldun. Aynı kısa metni şimdi “nerede?” bilgisini bulmak için tara.</span>');
      prompt.textContent = state.listeningMistakes ? 'Assembly hall duyuruda yok. PLACE satırında “Classroom door” yazıyor.' : 'Öğrenciler nerede sessizce içeri girmeli?';
      addAction('PLACE: Classroom door', 'select-classroom-door-as-place');
      addAction('Assembly hall', 'select-assembly-hall-as-place');
      return;
    }
    if (state.stage === 'reading-scan-guided-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ TARAMA</span><span>“Enter quietly” ACTION satırını ve “Classroom door” PLACE satırını buldun. Bu kısa, etiketli duyuru alıştırması bağımsız ustalık sayılmaz.</span>');
      prompt.textContent = 'Bir sonraki seviyede rol, eylem ve yer bilgilerini yeni bir metinde kendin bulacaksın.';
      addAction('Read a new assembly notice on your own', 'start-independent-assembly-detail-read');
      return;
    }
    if (state.stage === 'reading-detail-ready') {
      showModel('<div class="school-notice-preview" aria-label="National day helpers notice"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Yeni ve bağımsız görev. Duyuruyu sessizce dikkatle oku; bir görev ile onu destekleyen zaman ve yeri metinden bul.</span>');
      prompt.textContent = 'Duyuruyu dikkatle oku. İlk olarak yardımcıların görevini seç.';
      addAction('Open the national-day notice', 'inspect-national-day-helper-notice');
      return;
    }
    if (state.stage === 'reading-detail-duty') {
      showModel('<div class="school-notice-preview" aria-label="National day helpers: Class leaders place flags at 8:30 in Room 6"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>İpucu yok. Metni dikkatle oku ve sınıf liderlerinin ne yapacağını bul.</span>');
      prompt.textContent = 'Sınıf liderleri duyuruda hangi işi yapacak?';
      addAction('Class leaders place flags', 'choose-class-leaders-place-flags-duty');
      addAction('Return books to the library', 'choose-library-book-duty');
      addAction('Serve lunch to students', 'choose-lunch-service-duty');
      return;
    }
    if (state.stage === 'reading-detail-time-place') {
      showModel('<div class="school-notice-preview" aria-label="National day helpers: Class leaders place flags at 8:30 in Room 6"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Aynı duyuruda şimdi zaman ve yer ayrıntısını bul; önceki adımın cevabı ipucu değildir.</span>');
      prompt.textContent = 'Sınıf liderleri ne zaman ve nerede buluşacak?';
      addAction('At 8:30 in Room 6', 'choose-830-room-6-details');
      addAction('At 9:00 in the school hall', 'choose-900-school-hall-details');
      addAction('At 8:30 in the library', 'choose-830-library-details');
      return;
    }
    if (state.stage === 'reading-detail-complete') {
      showModel('<span class="lesson-model-icon">BAĞIMSIZ AYRINTI OKUMA</span><span>Duyurudaki görev, zaman ve yer ayrıntılarını buldun.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen cevaplar bu denemede bağımsız ustalık puanı vermez.' : 'İki kararı da ilk denemede, yardım almadan verdin.';
      addAction('Check a prediction against reading evidence', 'start-reading-prediction-check-model');
      return;
    }
    if (state.stage === 'reading-meaning-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="National Day helpers notice"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Model: başlık ve önceki ipuçlarından “okul kutlaması hazırlığı” diye tahmin ettin. Şimdi metni kontrol ederek tahmininin kanıtla uyuşup uyuşmadığını gör.</span>');
      prompt.textContent = 'Duyuru içeriğini aç ve ilk tahmini kanıtla karşılaştır.';
      addAction('Read the notice', 'inspect-national-day-prediction-evidence');
      return;
    }
    if (state.stage === 'reading-meaning-model-prediction') {
      showModel('<div class="school-notice-preview" aria-label="National Day helpers notice"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Ön tahminin okul kutlaması hazırlığıydı. Bayrak yerleştirme görevi bunu destekliyor. Tahmini değiştirmek için değil, görünen metin kanıtıyla kontrol etmek için oku.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrak yerleştirme kutlama hazırlığını destekler; kitap iadesi bu duyuruda yazmıyor.' : 'Hangi metin ayrıntısı ilk tahmini destekliyor?';
      addAction('Class leaders place flags', 'confirm-flag-duty-supports-celebration-prediction');
      addAction('Students return library books', 'choose-library-detail-for-celebration');
      return;
    }
    if (state.stage === 'reading-meaning-model-classify') {
      showModel('<span class="lesson-model-icon">METNİ SINIFLANDIR</span><span>“Class leaders place flags” satırı tahmini destekleyen görev bilgisidir. Şimdi ayrıntının hangi türü olduğunu bul.</span>');
      prompt.textContent = state.listeningMistakes ? '8:30 zaman bilgisidir. “Place flags” görev/eylem ayrıntısıdır.' : '“Place flags” hangi tür önemli ayrıntıdır?';
      addAction('A duty/action detail', 'classify-place-flags-as-duty-detail');
      addAction('A time detail', 'classify-eight-thirty-as-duty-detail');
      return;
    }
    if (state.stage === 'reading-meaning-model-complete') {
      showModel('<span class="lesson-model-icon">MODEL: KANITLA KONTROL ET</span><span>Tahminini metindeki görev ayrıntısıyla karşılaştırdın ve bilgiyi türüne göre sınıflandırdın. Bu model cevapları bağımsız ustalık sayılmaz.</span>');
      prompt.textContent = 'Sonraki seviyede metin ipuçları arasındaki ilişkiden kendin anlam çıkaracaksın.';
      addAction('Follow a visitor route using connected clues', 'start-guided-visitor-route-reading');
      return;
    }
    if (state.stage === 'reading-relation-guided-ready') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route notice"><strong>WELCOME VISITOR</strong><div class="notice-scan-lines"><span>FIRST <b>Sign in at office</b></span><span>THEN <b>Follow student guide</b></span><span>DESTINATION <b>Assembly hall</b></span></div></div><span>Rehberli okuma: adımları karşılaştır, sonra ipuçlarının birlikte anlattığı öğrenci rehberi sorumluluğunu çıkar.</span>');
      prompt.textContent = 'Ziyaretçinin iki adımını ve sırasını oku.';
      addAction('Open the visitor route notice', 'inspect-visitor-route-notice');
      return;
    }
    if (state.stage === 'reading-relation-guided-order') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route notice"><strong>WELCOME VISITOR</strong><div class="notice-scan-lines"><span>FIRST <b>Sign in at office</b></span><span>THEN <b>Follow student guide</b></span><span>DESTINATION <b>Assembly hall</b></span></div></div><span>FIRST ve THEN sözcükleri iki ayrıntıyı sıraya koyar. Ziyaretçi önce kaydolur, ardından rehberi izler.</span>');
      prompt.textContent = state.listeningMistakes ? 'FIRST ofiste kayıt, THEN öğrenci rehberini izleme. Salon ilk adım değil, varış yeridir.' : 'Duyurudaki sıralamayı hangi seçenek doğru karşılıyor?';
      addAction('Sign in first, then follow the student guide', 'compare-sign-in-then-guide-order');
      addAction('Go to the hall before signing in', 'choose-hall-before-sign-in');
      return;
    }
    if (state.stage === 'reading-relation-guided-infer') {
      showModel('<span class="lesson-model-icon">İPUÇLARINI BİRLEŞTİR</span><span>“Follow student guide” ve “Assembly hall” birlikte, rehber öğrencinin ziyaretçiye salona ulaşmasında yardım edeceğini düşündürür.</span>');
      prompt.textContent = state.listeningMistakes ? 'Metinde rehber öğrencinin ziyaretçiyi yönlendirdiği yazıyor; yemek servisi yok.' : 'Bu iki ipucundan hangi görev çıkar?';
      addAction('The student guide walks the visitor to the hall', 'infer-student-guide-walks-visitor-to-hall');
      addAction('The student guide serves lunch', 'infer-student-guide-serves-lunch');
      return;
    }
    if (state.stage === 'reading-relation-guided-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ ÇIKARIM</span><span>Sıralı adımları karşılaştırıp rehber ve varış yeri ipuçlarını birleştirerek görevi çıkardın. Bu rehberli uygulama bağımsız ustalık sayılmaz.</span>');
      prompt.textContent = 'Sonraki aşamada yeni bir metinle ilişkileri ve çıkarımı bağımsız göstereceksin.';
      addAction('Use connected clues in a new celebration notice', 'start-independent-celebration-inference');
      return;
    }
    if (state.stage === 'reading-inference-ready') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day preparation notice"><strong>CELEBRATION TASKS</strong><div class="notice-scan-lines"><span>STUDENTS <b>Fold paper flags</b></span><span>CLASS LEADERS <b>Place flags</b></span><span>LOCATION <b>By hall doors</b></span></div></div><span>Yeni bağlamda ipuçlarını kendin birleştir. Ayrıntıları oku, neye hazırlandıklarını çıkar ve çıkarımını destekleyen satırı seç.</span>');
      prompt.textContent = 'Metni sessizce dikkatle oku.';
      addAction('Open the celebration task notice', 'inspect-republic-day-preparation-notice');
      return;
    }
    if (state.stage === 'reading-inference-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day preparation notice"><strong>CELEBRATION TASKS</strong><div class="notice-scan-lines"><span>STUDENTS <b>Fold paper flags</b></span><span>CLASS LEADERS <b>Place flags</b></span><span>LOCATION <b>By hall doors</b></span></div></div><span>İpucu yok. Öğrenciler bayrakları katlıyor, sınıf liderleri salon kapısına yerleştiriyor. Birbiriyle ilişkili bu işler neyi düşündürüyor?</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrak katlama ve salon kapısına yerleştirme okul kutlaması hazırlığına işaret eder; yemek hazırlığı metinde yok.' : 'Bu görevlerin ortak amacı ne olabilir?';
      addAction('They are preparing the hall for a school celebration', 'infer-hall-is-being-prepared-for-celebration');
      addAction('They are preparing lunch for students', 'infer-lunch-is-being-prepared');
      return;
    }
    if (state.stage === 'reading-inference-evidence') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day preparation notice"><strong>CELEBRATION TASKS</strong><div class="notice-scan-lines"><span>STUDENTS <b>Fold paper flags</b></span><span>CLASS LEADERS <b>Place flags</b></span><span>LOCATION <b>By hall doors</b></span></div></div><span>Çıkarımını destekleyen en güçlü metin ayrıntısını seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrakların salon kapısına yerleştirilmesi kutlama hazırlığını destekler; kitaplar duyuruda yok.' : 'Hangi satır salonun kutlama için hazırlandığını doğrudan destekliyor?';
      addAction('Class leaders place flags by the hall doors', 'choose-paper-flags-by-hall-door-evidence');
      addAction('Students return books to the library', 'choose-library-books-evidence');
      return;
    }
    if (state.stage === 'reading-inference-complete') {
      showModel('<span class="lesson-model-icon">BAĞIMSIZ ÇIKARIM</span><span>İlişkili görevlerden kutlama hazırlığını çıkardın ve salon kapısındaki bayrak kanıtını seçtin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen yanıtlar bağımsız ustalık vermez.' : 'İki karar da ilk denemede doğru.';
      addAction('Reflect on how you read the notice', 'start-reading-process-reflection-model');
      return;
    }
    if (state.stage === 'reading-reflection-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Reading reflection example"><strong>READING JOURNAL</strong><div class="notice-scan-lines"><span>STRATEGY <b>Look at the heading</b></span><span>RESULT <b>Guess the topic</b></span><span>CHECK <b>Read the details</b></span></div></div><span>Örnek yansıtma: kurgusal öğrenci önce başlığa bakınca konuyu tahmin etti, sonra ayrıntıları okuyarak kontrol etti. Bu, cevap içeriğini değil kendi okuma sürecini anlatır.</span>');
      prompt.textContent = 'Örnekteki okuma yansıtmasını incele.';
      addAction('Open the reading journal example', 'inspect-fictional-reading-reflection');
      return;
    }
    if (state.stage === 'reading-reflection-model-choice') {
      showModel('<div class="school-notice-preview" aria-label="Reading reflection example"><strong>READING JOURNAL</strong><div class="notice-scan-lines"><span>STRATEGY <b>Look at the heading</b></span><span>RESULT <b>Guess the topic</b></span><span>CHECK <b>Read the details</b></span></div></div><span>R4.a modelinde öğrenci kendi yöntemini açıklar: başlığa baktım, konu tahmin ettim, sonra metinle kontrol ettim.</span>');
      prompt.textContent = state.listeningMistakes ? '“The notice is about helpers” içerik cevabıdır. Başlığa bakmanın nasıl yardım ettiğini anlatan ifade süreç yansıtmasıdır.' : 'Hangisi okuma süreci hakkında düşünce ve deneyim aktarır?';
      addAction('Looking at the heading helped me guess, then check the topic', 'identify-heading-strategy-reflection');
      addAction('The notice is about class helpers', 'choose-content-answer-as-reflection');
      return;
    }
    if (state.stage === 'reading-reflection-model-complete') {
      showModel('<span class="lesson-model-icon">MODEL: OKUMA YANSITMASI</span><span>Yöntemini ve bu yöntemin sana nasıl yardım ettiğini anlattın. Bu örnek bireysel düşünmeyi gösterir; başkasına paylaşım veya bağımsız ustalık iddiası değildir.</span>');
      prompt.textContent = 'Bu model görevi ustalık puanı vermez.';
      addAction('Respond to a classmate about reading', 'start-guided-peer-reading-reflection');
      return;
    }
    if (state.stage === 'reading-share-guided-ready') {
      showModel('<div class="school-notice-preview" aria-label="Fictional partner reflection"><strong>READING PARTNERS</strong><div class="notice-scan-lines"><span>ECE <b>The heading helped me</b></span><span>THEN <b>I checked the details</b></span><span>SHARE <b>Compare strategies</b></span></div></div><span>Kurgusal sınıf arkadaşının okuma deneyimini oku. Aşağıda, kendi yöntemini paylaşan ve arkadaşının fikrine yanıt veren uygun cümleyi seçeceksin.</span>');
      prompt.textContent = 'Akran yansıtma kartını incele.';
      addAction('Open the partner reflection card', 'inspect-fictional-partner-reflection');
      return;
    }
    if (state.stage === 'reading-share-guided-choice') {
      showModel('<div class="school-notice-preview" aria-label="Fictional partner reflection"><strong>READING PARTNERS</strong><div class="notice-scan-lines"><span>ECE <b>The heading helped me</b></span><span>THEN <b>I checked the details</b></span></div></div><span>Rehberli örnek: arkadaşının stratejisine yanıt verirken kendi okuma deneyimini de paylaşan cümleyi seç.</span>');
      prompt.textContent = state.listeningMistakes ? '“It is about helpers” yalnız konu cevabıdır. Uygun paylaşım, başlık ve ayrıntıları nasıl kullandığını anlatır.' : 'Hangi yanıt akranıyla okuma süreci hakkında bilgi ve düşünce paylaşır?';
      addAction('I also used the heading, then checked the details', 'share-heading-and-detail-check-strategy');
      addAction('The notice is about helpers', 'share-notice-topic-answer');
      return;
    }
    if (state.stage === 'reading-share-guided-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ PAYLAŞIM ÖRNEĞİ</span><span>Seçtiğin cümle kurgusal akranınla okuma stratejisi hakkında paylaşım yapardı. Ekrandaki seçim gerçek sınıf içi paylaşımın yerine geçmez ve bağımsız ustalık sayılmaz.</span>');
      prompt.textContent = 'Gerçek akran paylaşımı öğretmen gözetiminde sınıfta ayrıca değerlendirilmelidir.';
      addAction('Revise a new bulletin card independently', 'start-independent-reading-bulletin-revision');
      return;
    }
    if (state.stage === 'reading-revision-ready') {
      showModel('<div class="school-notice-preview" aria-label="New fictional class bulletin notice"><strong>VISITOR DAY</strong><div class="notice-scan-lines"><span>CLASS LEADERS <b>Guide visitors</b></span><span>DESTINATION <b>Assembly hall</b></span><span>CHECK <b>Use the notice details</b></span></div></div><span>Yeni metni dikkatle oku. Ardından kurgusal bir duyuru taslağını okuma yansıtmasıyla gözden geçirip metindeki kanıta göre düzelt.</span>');
      prompt.textContent = 'Yeni ziyaretçi günü duyurusunu incele.';
      addAction('Inspect the visitor-day notice', 'inspect-new-celebration-bulletin-notice');
      return;
    }
    if (state.stage === 'reading-revision-reflection') {
      showModel('<div class="school-notice-preview" aria-label="Visitor day notice and draft"><strong>VISITOR DAY</strong><div class="notice-scan-lines"><span>CLASS LEADERS <b>Guide visitors</b></span><span>DESTINATION <b>Assembly hall</b></span></div><p>Draft: “Visitors meet at the library.”</p></div><span>Önce kendi okuma sürecini düşün. Sonra taslaktaki bilgiyi metinle karşılaştırıp düzelteceksin.</span>');
      prompt.textContent = state.listeningMistakes ? '“It is visitor day” yalnız konu cevabıdır. Okuma sürecini ve kontrol ettiğin ayrıntıyı anlat.' : 'Taslağı düzeltmeden önce hangi okuma yansıtması işe yarar?';
      addAction('I checked the role and destination before revising', 'choose-reading-reflection-before-revision');
      addAction('The notice is about a visitor day', 'skip-reflection-and-revise-by-topic-only');
      return;
    }
    if (state.stage === 'reading-revision-product') {
      showModel('<div class="school-notice-preview" aria-label="Bulletin card revision choices"><strong>REVISE THE BULLETIN</strong><div class="notice-scan-lines"><span>ROLE <b>Who helps?</b></span><span>PLACE <b>Where do visitors go?</b></span></div></div><span>Şimdi yeni duyurudaki doğrulanmış iki ayrıntıyı kullanarak kurgusal taslak için gözden geçirilmiş kartı seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Duyuruda saat verilmedi. Kartta sınıf lideri ve assembly hall ayrıntılarını birlikte kullan.' : 'Hangi gözden geçirilmiş kart iki doğrulanmış ayrıntıyı da kullanıyor?';
      addAction('Class leaders guide visitors to the assembly hall', 'revise-bulletin-with-verified-role-and-place');
      addAction('Visitors meet at 8:30 in the library', 'revise-bulletin-with-unverified-time');
      return;
    }
    if (state.stage === 'reading-revision-complete') {
      showModel('<span class="lesson-model-icon">BAĞIMSIZ TASLAK DÜZENLEME</span><span>Okuma yansıtmasından sonra kurgusal duyuru kartını rol ve yer kanıtıyla düzelttin. Dokunmatik seçimler yazılı üretim veya kişisel çalışmanın gözden geçirilmesi becerisini tek başına kanıtlamaz.</span>');
      prompt.textContent = state.listeningMistakes ? 'Yanlış denemeden sonraki düzeltme bağımsız ustalık sayılmaz.' : 'İki adımı da ilk denemede doğru tamamladın.';
      addAction('Explore the word guide in a school notice', 'start-school-life-vocabulary-model');
      return;
    }
    if (state.stage === 'vocabulary-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Visitor-day vocabulary example"><strong>VISITOR DAY</strong><div class="notice-scan-lines"><span>ROLE <b>A helpful guide</b></span><span>ACTION <b>Helps visitors</b></span><span>PLACE <b>Assembly hall</b></span></div></div><span>Model: önce bağlamı ve rol ipucunu gör, sonra “guide” sözcüğünün cümlede ne anlattığını ilişkilendir. Bu örnek ENG.6.1.V1.a-c içindir.</span>');
      prompt.textContent = 'Duyuru örneğini incele.';
      addAction('Inspect the visitor-day word example', 'inspect-guide-word-in-context');
      return;
    }
    if (state.stage === 'vocabulary-model-topic') {
      showModel('<div class="school-notice-preview" aria-label="School role vocabulary"><strong>VISITOR DAY</strong><div class="notice-scan-lines"><span>ROLE <b>A helpful guide</b></span><span>ACTION <b>Helps visitors</b></span><span>PLACE <b>Assembly hall</b></span></div></div><span>İpucu: “a helpful” sözü kişiyi niteler; “helps visitors” yaptığı işi söyler. “Assembly hall” ise yerdir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Assembly hall bir yerdir. Duyuruda “guide” okul içindeki yardımcı rolü adlandırıyor.' : '“Guide” burada hangi okul yaşamı alt konusuna aittir?';
      addAction('A helpful school role', 'classify-guide-as-helpful-school-role');
      addAction('The name of a place', 'classify-guide-as-place-name');
      return;
    }
    if (state.stage === 'vocabulary-model-meaning') {
      showModel('<div class="school-notice-preview" aria-label="Guide word in a sentence"><strong>WORD IN CONTEXT</strong><div class="notice-scan-lines"><span>WHO <b>A guide</b></span><span>DOES WHAT <b>Helps visitors</b></span><span>WHERE <b>To the assembly hall</b></span></div></div><span>Model örneği: kelimeyi yalnız sesine göre değil, cümledeki rolü ve eylem ipuçlarıyla anla.</span>');
      prompt.textContent = state.listeningMistakes ? '“Guide” sözcüğü yardımcı rolü ifade eder; anlamını cümlede ziyaretçilere yardım etme işlevinden çıkar.' : '“Guide” sözcüğünün bu bağlamdaki anlamını hangi ipucu gösteriyor?';
      addAction('A person who helps visitors find a place', 'match-guide-word-to-context-meaning');
      addAction('A sound with no meaning clue', 'match-guide-word-to-sound-only');
      return;
    }
    if (state.stage === 'vocabulary-model-complete') {
      showModel('<span class="lesson-model-icon">SÖZ VARLIĞI MODELİ</span><span>“Guide” bir okul rolüdür; duyurudaki “helps visitors” ifadesi bağlamsal anlamını açıklar. Bu model aşaması bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilmiş model yanıtları ustalık sayılmaz.' : 'İki model kararını da ilk denemede doğru yaptın.';
      addAction('Practise the word support in a new class scene', 'start-guided-support-vocabulary-task');
      return;
    }
    if (state.stage === 'vocabulary-guided-ready') {
      showModel('<div class="school-notice-preview" aria-label="Class leader team support scene"><strong>TEAM PROJECT</strong><div class="notice-scan-lines"><span>CLASS LEADER <b>Helps each team</b></span><span>TEAMMATES <b>Share materials</b></span><span>GOAL <b>Finish the display</b></span></div></div><span>Rehberli örnek: rol, eylem ve sonucu birlikte incele. Bu yeni sınıf sahnesinde hedef sözcüğü bulup eylem ipucuyla eşleştireceksin.</span>');
      prompt.textContent = 'Sınıf projesi sahnesini incele.';
      addAction('Inspect the class project scene', 'inspect-class-leader-support-scene');
      return;
    }
    if (state.stage === 'vocabulary-guided-word') {
      showModel('<div class="school-notice-preview" aria-label="Target verb in class context"><strong>TEAM PROJECT</strong><div class="notice-scan-lines"><span>CLASS LEADER <b>___ each team</b></span><span>TEAMMATES <b>Share materials</b></span><span>GOAL <b>Finish the display</b></span></div></div><span>İpucu: sınıf lideri ekip arkadaşlarının işi tamamlamasına yardım ediyor; seçeneklerden uygun eylem sözcüğünü seç.</span>');
      prompt.textContent = state.listeningMistakes ? '“Celebrate” kutlama yapmaktır. Sahnedeki lider, ekip arkadaşlarına yardım ediyor.' : 'Boşluğa hangi hedef fiil gelir?';
      addAction('supports', 'choose-support-for-helping-a-team');
      addAction('celebrates', 'choose-celebrate-for-helping-a-team');
      return;
    }
    if (state.stage === 'vocabulary-guided-meaning') {
      showModel('<div class="school-notice-preview" aria-label="Support action clue"><strong>SUPPORT</strong><div class="notice-scan-lines"><span>HELP <b>One student shares supplies</b></span><span>RESULT <b>The team can finish</b></span></div></div><span>“Support” fiilini eylem ipucuyla eşleştir. Yardım etme, bir yeri adlandırmaz.</span>');
      prompt.textContent = state.listeningMistakes ? 'Ekip arkadaşına malzeme vermek yardım etme eylemidir; sınıf odası bir yerdir.' : 'Hangi ipucu “support” eylemini gösteriyor?';
      addAction('Help a teammate with materials', 'match-support-to-helping-a-teammate');
      addAction('Name the classroom location', 'match-support-to-a-location');
      return;
    }
    if (state.stage === 'vocabulary-guided-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ SÖZ VARLIĞI</span><span>“Support” ekip arkadaşına yardım etme eylemini anlatıyor. Bu rehberli alıştırma bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen seçimler bağımsız ustalık sayılmaz.' : 'İki adımı ilk denemede doğru tamamladın.';
      addAction('Use a target word in a new team context', 'start-independent-vocabulary-transfer');
      return;
    }
    if (state.stage === 'vocabulary-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day volunteer notice"><strong>REPUBLIC DAY TEAM</strong><div class="notice-scan-lines"><span>VOLUNTEERS <b>Prepare the parade</b></span><span>NİSA <b>Assigns team roles</b></span><span>TEAM <b>Follows the plan</b></span></div></div><span>İpucu yok. Duyuruda gönüllülerin okul kutlaması hazırlığındaki rolünü oku; hedef sözcüğü önceki sınıf sahnesinden yeni bir bağlama taşı.</span>');
      prompt.textContent = 'Gönüllü ekibi duyurusunu oku.';
      addAction('Inspect the Republic Day team notice', 'inspect-celebration-volunteer-scene');
      return;
    }
    if (state.stage === 'vocabulary-transfer-role') {
      showModel('<div class="school-notice-preview" aria-label="Volunteer team role sentence"><strong>REPUBLIC DAY TEAM</strong><div class="notice-scan-lines"><span>NİSA <b>___ the volunteer team</b></span><span>VOLUNTEERS <b>Prepare the parade</b></span><span>NİSA <b>Assigns roles and starts the plan</b></span></div></div><span>Nisa ekip rollerini belirliyor ve hazırlığı başlatıyor. Eylemi en iyi karşılayan hedef fiili seç.</span>');
      prompt.textContent = state.listeningMistakes ? '“Celebrate” kutlamaktır. Nisa ekibi yönlendiriyor.' : 'Nisa gönüllü ekibine ne yapıyor?';
      addAction('leads', 'choose-leads-for-organizing-volunteers');
      addAction('celebrates', 'choose-celebrates-for-organizing-volunteers');
      return;
    }
    if (state.stage === 'vocabulary-transfer-application') {
      showModel('<div class="school-notice-preview" aria-label="New classroom team presentation context"><strong>GROUP PRESENTATION</strong><div class="notice-scan-lines"><span>MİRA <b>Sets the order</b></span><span>TEAM <b>Follows her plan</b></span><span>NEW CONTEXT <b>Class presentation</b></span></div></div><span>Yeni okul bağlamında, sunum sırasını düzenleyip ekibe planını gösteren öğrenciyi anlatan cümleyi seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu sahnede ekip planı izliyor; rolü düzenleyen Mira ekibe liderlik ediyor.' : 'Hangi cümle bu yeni bağlamdaki eylemi doğru anlatır?';
      addAction('Mira leads the group and sets its order', 'apply-leads-to-new-team-context');
      addAction('Mira supports the group by handing out materials', 'apply-supports-to-new-team-context');
      return;
    }
    if (state.stage === 'vocabulary-transfer-complete') {
      showModel('<span class="lesson-model-icon">BAĞIMSIZ SÖZ VARLIĞI AKTARIMI</span><span>“Lead” sözcüğünü kutlama ekibinden sınıf sunumu bağlamına taşıdın. Yalnız iki karar da ilk denemede doğruysa bağımsız puan verilir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yapılan görev bağımsız ustalık vermez.' : 'İki karar da ilk denemede doğru.';
      addAction('Explore a classroom sentence model', 'start-classroom-grammar-chunk-model');
      return;
    }
    if (state.stage === 'grammar-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Two team tables classroom scene"><strong>TEAM TABLES</strong><div class="notice-scan-lines"><span>COUNT <b>Two tables</b></span><span>PLACE <b>Classroom</b></span><span>CHUNK <b>There are</b></span></div></div><span>Model: sınıf görselindeki nesne sayısını oku ve İngilizce cümle parçasına dikkat et. Buradaki dokunma görevi sözlü tekrar veya konuşma kanıtı değildir.</span>');
      prompt.textContent = 'Sınıf masasını ve cümle parçasını incele.';
      addAction('Inspect the two-table sentence example', 'inspect-two-team-tables-scene');
      return;
    }
    if (state.stage === 'grammar-model-form') {
      showModel('<div class="school-notice-preview" aria-label="There are two team tables"><strong>CLASSROOM</strong><div class="notice-scan-lines"><span>OBJECTS <b>Two team tables</b></span><span>SENTENCE <b>___ two team tables</b></span></div></div><span>Örnek cümle parçası: “There are two team tables.” Görselde birden fazla masa var; cümleyi bu çokluk ipucuyla incele.</span>');
      prompt.textContent = state.listeningMistakes ? '“There is” tekil örneğe uyar. Görselde iki masa bulunduğunu yeniden kontrol et.' : 'İki masayı anlatan cümlede hangi parça kullanılmış?';
      addAction('There are', 'choose-there-are-for-two-tables');
      addAction('There is', 'choose-there-is-for-two-tables');
      return;
    }
    if (state.stage === 'grammar-model-meaning') {
      showModel('<div class="school-notice-preview" aria-label="Plural and singular classroom sentence model"><strong>COUNT THE TABLES</strong><div class="notice-scan-lines"><span>ONE <b>There is one team table</b></span><span>TWO <b>There are two team tables</b></span></div></div><span>Model karşılaştırması: tek masa örneğinde “There is”; iki masa örneğinde “There are”. Burada yalnız örneği tanıyorsun.</span>');
      prompt.textContent = state.listeningMistakes ? 'İki masa satırını seç; “There are” çoklu nesneyle eşleşiyor.' : 'Hangi örnek iki masalı sınıf görseline uyuyor?';
      addAction('There are two team tables', 'match-there-are-two-team-tables');
      addAction('There is one team table', 'match-there-is-one-team-table');
      return;
    }
    if (state.stage === 'grammar-model-complete') {
      showModel('<span class="lesson-model-icon">DİL BİLGİSİ MODELİ</span><span>İki masalı görsel “There are two team tables” örneğiyle eşleşiyor. Bu model aşaması bağımsız dil bilgisi ya da sözlü üretim ustalığı puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen model seçimi ustalık sayılmaz.' : 'İki model kararını ilk denemede doğru seçtin.';
      addAction('Practise one visitor guide sentence', 'start-guided-there-is-visitor-task');
      return;
    }
    if (state.stage === 'grammar-guided-ready') {
      showModel('<div class="school-notice-preview" aria-label="One visitor guide at the door"><strong>WELCOME DESK</strong><div class="notice-scan-lines"><span>COUNT <b>One guide</b></span><span>PLACE <b>Classroom door</b></span><span>ROLE <b>Helps a visitor</b></span></div></div><span>Rehberli alıştırma: bu kez tek bir rehber var. Cümle parçasını ve rol ipucunu eşleştir.</span>');
      prompt.textContent = 'Karşılama masası sahnesini incele.';
      addAction('Inspect the one-guide scene', 'inspect-one-guide-at-the-door-scene');
      return;
    }
    if (state.stage === 'grammar-guided-form') {
      showModel('<div class="school-notice-preview" aria-label="One guide sentence choice"><strong>WELCOME DESK</strong><div class="notice-scan-lines"><span>COUNT <b>One guide</b></span><span>SENTENCE <b>___ a guide at the door</b></span></div></div><span>Örnek: “There is a guide at the door.” Burada bir rehber var; çoğul masa örneğindeki cümle parçasını kullanma.</span>');
      prompt.textContent = state.listeningMistakes ? '“There are” iki veya daha fazla kişi/nesne örneğine uyar. Sahnedeki rehber sayısını kontrol et.' : 'Tek bir rehberi anlatan parça hangisi?';
      addAction('There is', 'choose-there-is-one-guide');
      addAction('There are', 'choose-there-are-one-guide');
      return;
    }
    if (state.stage === 'grammar-guided-match') {
      showModel('<div class="school-notice-preview" aria-label="Singular guide matching"><strong>COUNT THE GUIDES</strong><div class="notice-scan-lines"><span>ONE <b>There is one guide</b></span><span>TWO <b>There are two guides</b></span></div></div><span>Yardımcı ipucu: “a guide” bir kişiyi anlatır. Hangi cümle kapıdaki görsele uyar?</span>');
      prompt.textContent = state.listeningMistakes ? 'İki rehber örneği görselde yok; tekil cümleyi seç.' : 'Görselde bir rehber var. Hangi eşleşme doğru?';
      addAction('There is one guide at the door', 'match-there-is-one-guide-at-door');
      addAction('There are two guides at the door', 'match-there-are-two-guides-at-door');
      return;
    }
    if (state.stage === 'grammar-guided-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ DİL BİLGİSİ</span><span>Tek rehber için “There is a guide at the door” eşleşti. Bu rehberli seçim sözlü tekrar veya bağımsız dil bilgisi ustalığı kanıtı değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen rehberli yanıtlar ustalık puanı vermez.' : 'İki rehberli adımı doğru tamamladın.';
      addAction('Build a new classroom sentence', 'start-independent-celebration-sentence-build');
      return;
    }
    if (state.stage === 'grammar-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="Four class posters celebration board"><strong>CELEBRATION BOARD</strong><div class="notice-scan-lines"><span>COUNT <b>Four posters</b></span><span>TOPIC <b>School celebration</b></span><span>NEW SENTENCE <b>Build with word tiles</b></span></div></div><span>İpucu gizli. Yeni kutlama panosu sahnesindeki dört afişi say ve sözcük kartlarını sırayla seçerek cümle kur.</span>');
      prompt.textContent = 'Kutlama panosu sahnesini oku.';
      addAction('Inspect the four class posters', 'inspect-four-class-posters-scene');
      return;
    }
    if (state.stage === 'grammar-transfer-there') {
      showModel('<div class="school-notice-preview" aria-label="Sentence builder first tile"><strong>YOUR SENTENCE</strong><div class="notice-scan-lines"><span>SCENE <b>Four class posters</b></span><span>BUILT <b>___ ___ ___ ___</b></span></div></div><span>İlk kartla cümleyi başlat.</span>');
      prompt.textContent = 'Hangi sözcük cümleyi başlatır?';
      addAction('There', 'sentence-tile-there'); addAction('It', 'sentence-tile-it');
      return;
    }
    if (state.stage === 'grammar-transfer-are') {
      showModel('<div class="school-notice-preview" aria-label="Sentence builder second tile"><strong>YOUR SENTENCE</strong><div class="notice-scan-lines"><span>BUILT <b>There ___ ___ ___</b></span><span>COUNT <b>Four posters</b></span></div></div><span>Dört afiş var. Sayı ipucuna uyan cümle parçasını ekle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Birden fazla afiş için “are” seç.' : 'There sözcüğünden sonra hangi parça gelir?';
      addAction('are', 'sentence-tile-are'); addAction('is', 'sentence-tile-is');
      return;
    }
    if (state.stage === 'grammar-transfer-four') {
      showModel('<div class="school-notice-preview" aria-label="Sentence builder count tile"><strong>YOUR SENTENCE</strong><div class="notice-scan-lines"><span>BUILT <b>There are ___ ___</b></span><span>COUNT <b>Four posters</b></span></div></div><span>Panoda dört afiş var. Gördüğün sayı bilgisini cümleye ekle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sahnede bir değil dört afiş var.' : 'Hangi sayı panodaki nesne sayısını anlatır?';
      addAction('four', 'sentence-tile-four'); addAction('one', 'sentence-tile-one');
      return;
    }
    if (state.stage === 'grammar-transfer-noun') {
      showModel('<div class="school-notice-preview" aria-label="Sentence builder final tile"><strong>YOUR SENTENCE</strong><div class="notice-scan-lines"><span>BUILT <b>There are four ___</b></span><span>SCENE <b>Class posters</b></span></div></div><span>Son kartta sahnedeki nesneleri adlandır ve kurduğun cümleyi tamamla.</span>');
      prompt.textContent = state.listeningMistakes ? 'Cümle kutlama panosundaki nesneleri anlatmalı; “class posters” doğru addır.' : 'Cümleyi hangi isim grubu tamamlar?';
      addAction('class posters', 'sentence-tile-class-posters'); addAction('class leader', 'sentence-tile-class-leader');
      return;
    }
    if (state.stage === 'grammar-transfer-complete') {
      showModel('<span class="lesson-model-icon">SENİN KURDUĞUN CÜMLE</span><span>There are four class posters. Sözcük kartları ekranda yeni bir cümle oluşturdu; bu görev sözlü iletişimi kanıtlamaz.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yaptığın için bağımsız ustalık puanı verilmez.' : 'Dört kartı da ilk denemede doğru sıraladın.';
      addAction('Prepare a welcome-note writing task', 'start-model-writing-preparation');
      return;
    }
    if (state.stage === 'writing-prep-ready') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day new-student welcome note"><strong>WELCOME NOTE</strong><div class="notice-scan-lines"><span>READER <b>New student</b></span><span>EVENT <b>Republic Day assembly</b></span><span>HELP <b>Show the hall route</b></span></div></div><span>Model: yazmaya başlamadan önce mevcut okul bilgini hatırla ve notu kimin okuyacağını düşün. Örnek, yeni öğrenciyi tören alanına yönlendirmeyi amaçlar.</span>');
      prompt.textContent = 'Kurgusal karşılama notu görevini incele.';
      addAction('Inspect the welcome-note example', 'inspect-republic-day-welcome-note');
      return;
    }
    if (state.stage === 'writing-prep-audience') {
      showModel('<div class="school-notice-preview" aria-label="Welcome-note reader clues"><strong>WELCOME NOTE</strong><div class="notice-scan-lines"><span>WHO <b>A new student</b></span><span>WHY <b>First Republic Day assembly</b></span><span>CLUE <b>Needs the hall route</b></span></div></div><span>Örnek modeli kullan: “welcome” ve ilk ziyaret ipuçları notun okurunu gösterir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Okul liderleri notun hedef okuru değil; yeni gelen öğrenci rota bilgisine ihtiyaç duyar.' : 'Bu kurgusal karşılama notunu kim okuyacak?';
      addAction('A new student', 'choose-new-student-note-audience');
      addAction('School leaders', 'choose-school-leaders-note-audience');
      return;
    }
    if (state.stage === 'writing-prep-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Welcome-note purpose clues"><strong>WELCOME NOTE</strong><div class="notice-scan-lines"><span>READER <b>New student</b></span><span>DETAIL <b>Republic Day assembly</b></span><span>NEED <b>Find the hall</b></span></div></div><span>Okurun ihtiyacına göre notun iletmesi gereken bilgiyi belirle. Bu model aşaması gerçek kişisel yazı üretimi değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Törene giden yol okurun okul yaşamına katılmasına yardım eder; öğle yemeği menüsü metinde yok.' : 'Notta hangi bilgi bulunmalı?';
      addAction('How to find the assembly hall', 'choose-route-to-assembly-purpose');
      addAction('A lunch menu', 'choose-lunch-menu-purpose');
      return;
    }
    if (state.stage === 'writing-prep-complete') {
      showModel('<span class="lesson-model-icon">YAZMA GÖREVİNE HAZIRLIK MODELİ</span><span>Bir not yazmadan önce okuru ve onun ihtiyaç duyduğu bilgiyi belirledin. Bu örnek ENG.6.1.W1.a hazırlığıdır; bağımsız yazma ustalığı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen model yanıtları ustalık sayılmaz.' : 'Okur ve amaç örneğini doğru belirledin.';
      addAction('Continue to a guided classroom responsibility note', 'start-guided-responsibility-note');
      return;
    }
    if (state.stage === 'writing-duty-ready') {
      showModel('<div class="school-notice-preview" aria-label="Classroom helper welcome note"><strong>CLASSROOM HELPER NOTE</strong><div class="notice-scan-lines"><span>READER <b>New classmate</b></span><span>HELPER <b>Classroom buddy</b></span><span>NEED <b>Find room 6</b></span></div></div><span>Rehberli örnek: sınıf arkadaşı yeni gelene okulu tanıtmaya yardım eder. Notta işe yarayan sorumluluğu ve yeri bul.</span>');
      prompt.textContent = 'Yeni sınıf arkadaşına yardım eden sorumluluğu incele.';
      addAction('Inspect the classroom helper note', 'inspect-classroom-helper-note');
      return;
    }
    if (state.stage === 'writing-duty-evidence') {
      showModel('<div class="school-notice-preview" aria-label="Classroom helper duty choices"><strong>HELPER DUTY</strong><div class="notice-scan-lines"><span>NEW CLASSMATE <b>Needs room 6</b></span><span>USEFUL <b>Show the classroom</b></span></div></div><span>Okurun ihtiyacıyla eşleşen okul sorumluluğunu seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sınıfı bulmasına yardım etmek, duyuru süslemekten daha yararlıdır.' : 'Sınıf arkadaşına hangi sorumluluk yardımcı olur?';
      addAction('Show the classroom', 'choose-show-classroom-duty'); addAction('Decorate the notice', 'choose-decorate-notice-duty');
      return;
    }
    if (state.stage === 'writing-duty-detail') {
      showModel('<div class="school-notice-preview" aria-label="Classroom location detail choices"><strong>NOTE DETAIL</strong><div class="notice-scan-lines"><span>DESTINATION <b>Classroom</b></span><span>CLUE <b>Room number</b></span></div></div><span>Notun, yeni öğrencinin sınıfı bulmasına yarayacak bir ayrıntı içermeli.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sınıf numarası hedef yeri gösterir; atıştırmalık bilgisi rota vermez.' : 'Sınıfı bulmak için hangi ayrıntı gerekir?';
      addAction('Room number', 'choose-room-number-detail'); addAction('Snack detail', 'choose-snack-detail');
      return;
    }
    if (state.stage === 'writing-duty-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ NOT PLANI</span><span>“Yeni sınıf arkadaşına sınıfı göster; sınıf numarasını belirt.” Bilgiyi okuyucu ihtiyacına bağladın. Bu rehberli planlama, bağımsız yazma kanıtı değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltmeli rehberli görev bağımsız ustalık sayılmaz.' : 'İki not ayrıntısını da bağlama uygun seçtin.';
      addAction('Plan a new class leader message independently', 'start-independent-class-leader-plan');
      return;
    }
    if (state.stage === 'writing-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="Class leader message planning task"><strong>NEW EVENT · PLAN A MESSAGE</strong><div class="notice-scan-lines"><span>EVENT <b>Assembly setup</b></span><span>ROLE <b>Class leader</b></span><span>CLUE <b>Flags before assembly</b></span></div></div><span>Yeni bir okul olayı için mesaj planla. İpucunu kullan; okur, amaç ve gerekli ayrıntıyı sırayla seç.</span>');
      prompt.textContent = 'Gizli ipucu olmadan yeni sınıf lideri mesajını planla.';
      addAction('Inspect the new assembly setup context', 'inspect-class-leader-message-context');
      return;
    }
    if (state.stage === 'writing-transfer-audience') {
      showModel('<div class="school-notice-preview" aria-label="Independent message audience choices"><strong>ASSEMBLY SETUP</strong><div class="notice-scan-lines"><span>WHO <b>Will place the flags?</b></span><span>ROLE <b>Class leader coordinates classmates</b></span></div></div><span>Bağlamdan mesajı kimin okuyacağını çıkar.</span>');
      prompt.textContent = state.listeningMistakes ? 'Görev sınıf arkadaşlarının bayrak hazırlığı; ebeveynler bu duyurunun okuru değil.' : 'Bu sınıf lideri mesajını kim okumalı?';
      addAction('Classmates', 'choose-classmates-as-readers'); addAction('Parents', 'choose-parents-as-readers');
      return;
    }
    if (state.stage === 'writing-transfer-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Independent message purpose choices"><strong>READER · CLASSMATES</strong><div class="notice-scan-lines"><span>EVENT <b>Assembly setup</b></span><span>CLUE <b>Flags before assembly</b></span></div></div><span>Mesajın amacı, sınıf arkadaşlarının bu okul etkinliğine hazırlanmasına yardım etmek olmalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu bayrak hazırlığı; öğle yemeği seçimi etkinlikle ilgili değil.' : 'Sınıf lideri hangi işi duyurmalı?';
      addAction('Set up the flags', 'choose-flag-setup-purpose'); addAction('Choose the lunch menu', 'choose-lunch-purpose-for-leader-note');
      return;
    }
    if (state.stage === 'writing-transfer-detail') {
      showModel('<div class="school-notice-preview" aria-label="Independent message detail choices"><strong>MESSAGE DETAIL</strong><div class="notice-scan-lines"><span>WORK <b>Set up flags</b></span><span>PLACE <b>Assembly hall</b></span><span>TIME <b>Before assembly</b></span></div></div><span>Bağımsız planın son adımında işi yapılabilir kılan yer ve zamanı seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayraklar tören salonunda, tören başlamadan önce hazırlanır.' : 'Hangi yer ve zaman ayrıntısı işe yarar?';
      addAction('Assembly hall before assembly', 'choose-hall-and-before-assembly-detail'); addAction('Canteen at lunch', 'choose-canteen-detail');
      return;
    }
    if (state.stage === 'writing-transfer-complete') {
      showModel('<span class="lesson-model-icon">BAĞIMSIZ MESAJ PLANI</span><span>Okur: classmates · Amaç: set up the flags · Ayrıntı: assembly hall before assembly. Üç adımı da ilk denemede doğru tamamladıysan bağımsız planlama puanı verilir; bu yine de tam yazılı metin üretimini ölçmez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yaptığın için bağımsız planlama puanı verilmedi.' : 'Üç plan kararını da ilk denemede doğru verdin.';
      addAction('Study a model class leader card', 'start-model-card-reading');
      return;
    }
    if (state.stage === 'writing-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Class leader model card"><strong>MODEL CARD</strong><div class="notice-scan-lines"><span>1 · OPENING <b>Hello, team!</b></span><span>2 · TASK <b>Please place the flags in the assembly hall before assembly.</b></span><span>3 · CLOSING <b>Thank you!</b></span></div></div><span>Model kartını oku. Bir mesajın amacını, sırasını ve hangi ayrıntıları içerdiğini incele.</span>');
      prompt.textContent = 'Örnek sınıf lideri kartını incele.';
      addAction('Inspect the model card', 'inspect-class-leader-model-card');
      return;
    }
    if (state.stage === 'writing-model-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Model card purpose"><strong>MODEL PURPOSE</strong><div class="notice-scan-lines"><span>WHO <b>Classmates</b></span><span>WHAT <b>Flag setup</b></span><span>WHEN <b>Before assembly</b></span></div></div><span>İpucu kartın içindeki görev cümlesidir. Kartın okuyucuya ne yapması gerektiğini bildirdiğini fark et.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kart öğle yemeğine davet etmiyor; bayrak hazırlığı görevini bildiriyor.' : 'Örnek kartın amacı nedir?';
      addAction('Inform classmates about their duty', 'choose-model-purpose-inform-duties'); addAction('Invite them to a lunch event', 'choose-model-purpose-lunch-invite');
      return;
    }
    if (state.stage === 'writing-model-order') {
      showModel('<div class="school-notice-preview" aria-label="Model card sequence"><strong>MESSAGE ORDER</strong><div class="notice-scan-lines"><span>OPENING <b>Hello, team!</b></span><span>INSTRUCTION <b>Please place the flags...</b></span><span>CLOSING <b>Thank you!</b></span></div></div><span>Örnek kart önce okura sesleniyor, sonra görevi söylüyor.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kartta “Hello, team!” görevi bildiren cümleden önce geliyor.' : 'Kartta açılış mı, görev mi önce?';
      addAction('Greeting before instruction', 'choose-greeting-before-instruction'); addAction('Instruction before greeting', 'choose-instruction-before-greeting');
      return;
    }
    if (state.stage === 'writing-model-detail') {
      showModel('<div class="school-notice-preview" aria-label="Model card details"><strong>DETAILS TO NOTICE</strong><div class="notice-scan-lines"><span>PLACE <b>Assembly hall</b></span><span>TIME <b>Before assembly</b></span><span>UNRELATED <b>Lunch menu</b></span></div></div><span>Modeldeki yer ve zamanı doğrudan bul; başka bir okul ayrıntısı ekleme.</span>');
      prompt.textContent = state.listeningMistakes ? 'Model, assembly hall ve before assembly ayrıntılarını içeriyor.' : 'Kartın desteklediği yer ve zaman hangisi?';
      addAction('Assembly hall before assembly', 'choose-model-hall-before-assembly'); addAction('Canteen after lunch', 'choose-model-canteen-after-lunch');
      return;
    }
    if (state.stage === 'writing-model-complete') {
      showModel('<span class="lesson-model-icon">MODEL KARTI İNCELENDİ</span><span>Amaç: sınıf arkadaşlarına görevini bildirmek. Sıra: selamlama, yönerge, kapanış. Desteklenen ayrıntılar: tören salonu ve tören öncesi. Bu model okuma görevidir; bağımsız yazma ustalığı vermez.</span>');
      prompt.textContent = 'Modeli anladın; bağımsız yazma puanı verilmez.';
      addAction('Continue with a guided quiet-entry notice', 'start-guided-quiet-entry-card');
      return;
    }
    if (state.stage === 'writing-guided-model-ready') {
      showModel('<div class="school-notice-preview" aria-label="Quiet-entry model notice"><strong>QUIET ENTRY NOTICE</strong><div class="notice-scan-lines"><span>ACTION <b>Enter quietly</b></span><span>PLACE <b>Library corridor</b></span><span>WAIT <b>By room 6</b></span></div></div><span>Önce duyurunun öğrencilerden istediği eylemi bul. İpucu: “Enter quietly.”</span>');
      prompt.textContent = 'Sessiz giriş duyurusunu rehberli olarak incele.';
      addAction('Inspect the quiet-entry notice', 'inspect-quiet-entry-model-card');
      return;
    }
    if (state.stage === 'writing-guided-model-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Quiet-entry purpose choices"><strong>NOTICE ACTION</strong><div class="notice-scan-lines"><span>TEXT <b>Enter quietly</b></span><span>GOAL <b>Keep the corridor calm</b></span></div></div><span>Yönergenin amacı koridorda sessiz ve düzenli geçiş sağlamaktır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu duyuru sessiz giriş içindir; bayrak hazırlığını anlatmıyor.' : 'Bu duyurunun amacı hangisi?';
      addAction('Enter quietly and keep the corridor calm', 'choose-quiet-entry-purpose'); addAction('Set up flags for assembly', 'choose-flag-setup-purpose-in-guided-card');
      return;
    }
    if (state.stage === 'writing-guided-model-order') {
      showModel('<div class="school-notice-preview" aria-label="Quiet-entry action order"><strong>ORDER THE INSTRUCTION</strong><div class="notice-scan-lines"><span>FIRST <b>Enter quietly</b></span><span>THEN <b>Wait by room 6</b></span></div></div><span>Önce koridora nasıl girileceğini, sonra nerede bekleneceğini oku.</span>');
      prompt.textContent = state.listeningMistakes ? 'Metin önce sessizce girmeyi, sonra 6 numaralı odanın yanında beklemeyi söylüyor.' : 'Eylem ve bekleme ayrıntısı hangi sırada?';
      addAction('Enter quietly, then wait by room 6', 'choose-quiet-then-wait-sequence'); addAction('Wait first, then enter', 'choose-wait-before-entering-sequence');
      return;
    }
    if (state.stage === 'writing-guided-model-detail') {
      showModel('<div class="school-notice-preview" aria-label="Quiet-entry notice details"><strong>DETAIL CHECK</strong><div class="notice-scan-lines"><span>PLACE <b>Library corridor</b></span><span>WAIT <b>By room 6</b></span><span>OTHER SCENE <b>Assembly flags</b></span></div></div><span>Rehberli kartta doğrudan yazan yer ve bekleme ayrıntılarını bul.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sessiz giriş kartı koridoru ve 6 numaralı odanın yanını belirtir.' : 'Hangi ayrıntılar bu sessiz giriş duyurusunda var?';
      addAction('Library corridor and by room 6', 'choose-corridor-and-room-detail'); addAction('Assembly flags and hall', 'choose-flag-detail-in-guided-card');
      return;
    }
    if (state.stage === 'writing-guided-model-complete') {
      showModel('<span class="lesson-model-icon">REHBERLİ DUYURU OKUMASI</span><span>Amaç: sessiz giriş. Sıra: koridora sessizce gir, sonra oda 6 yanında bekle. Yer: kütüphane koridoru. Rehberli düzeltmeler bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen yanıtlar bağımsız ustalık sayılmaz.' : 'Duyurunun amacı, sırası ve ayrıntılarını buldun.';
      addAction('Transfer to an unseen assembly meeting card', 'start-independent-assembly-card-reading');
      return;
    }
    if (state.stage === 'writing-model-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="Unseen assembly meeting card"><strong>ASSEMBLY MEETING</strong><div class="notice-scan-lines"><span>1 <b>Good morning, team.</b></span><span>2 <b>Meet by the main gate at 8:30.</b></span><span>3 <b>Bring a flag for assembly.</b></span></div></div><span>Yeni kartı yardım olmadan incele. Amacı, sırasını ve kartta yazan yer/saat bilgisini bul.</span>');
      prompt.textContent = 'Yeni tören buluşma kartını bağımsız incele.';
      addAction('Inspect the assembly meeting card', 'inspect-new-assembly-meeting-card');
      return;
    }
    if (state.stage === 'writing-model-transfer-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Assembly meeting card purpose choices"><strong>WHAT IS THE CARD FOR?</strong><div class="notice-scan-lines"><span>CLUE <b>Meet at 8:30</b></span><span>DETAIL <b>Bring a flag for assembly</b></span></div></div><span>İki ipucunu birleştirerek kartın ana amacını belirle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kart, sınıfın törene hazırlanması için buluşma yeri ve saatini bildiriyor.' : 'Bu kartın amacı nedir?';
      addAction('Prepare for the assembly meeting', 'choose-prepare-for-assembly-purpose'); addAction('Enter the library quietly', 'choose-quiet-entry-purpose-for-assembly-card');
      return;
    }
    if (state.stage === 'writing-model-transfer-order') {
      showModel('<div class="school-notice-preview" aria-label="Assembly card order"><strong>TEXT ORDER</strong><div class="notice-scan-lines"><span>OPENING <b>Good morning, team.</b></span><span>MEETING <b>Meet by the main gate at 8:30.</b></span><span>ITEM <b>Bring a flag.</b></span></div></div><span>Açılış ifadesini, buluşma ayrıntısından ayır.</span>');
      prompt.textContent = state.listeningMistakes ? '“Good morning, team.” buluşma bilgilerinden önce gelir.' : 'Kartın sıralaması nasıl başlıyor?';
      addAction('Greeting before meeting details', 'choose-greeting-before-meeting-details'); addAction('Meeting details before greeting', 'choose-details-before-greeting');
      return;
    }
    if (state.stage === 'writing-model-transfer-detail') {
      showModel('<div class="school-notice-preview" aria-label="Assembly meeting card explicit details"><strong>FIND THE DETAILS</strong><div class="notice-scan-lines"><span>PLACE <b>Main gate</b></span><span>TIME <b>8:30</b></span><span>ITEM <b>Bring a flag</b></span></div></div><span>Metinden açıkça verilen yer ve saati seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kart buluşma yerini main gate, saatini 8:30 olarak veriyor.' : 'Buluşma yeri ve saati hangileri?';
      addAction('Main gate at 8:30', 'choose-main-gate-at-830-details'); addAction('Library after school', 'choose-library-after-school-details');
      return;
    }
    if (state.stage === 'writing-model-transfer-complete') {
      showModel('<span class="lesson-model-icon">YENİ KART AKTARIMI</span><span>Amaç: tören buluşmasına hazırlanmak. Sıra: selamlama, buluşma bilgisi, getirilecek bayrak. Yer/saat: main gate, 8:30. Üç karar ilk denemede doğruysa bağımsız model okuma puanı verilir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yaptığın için bağımsız model okuma puanı verilmedi.' : 'Yeni kartı ilk denemede doğru çözdün.';
      addAction('Plan the content of a helper message', 'start-model-content-outline');
      return;
    }
    if (state.stage === 'writing-content-ready') {
      showModel('<div class="school-notice-preview" aria-label="Assembly helper source card"><strong>SOURCE · ASSEMBLY HELPERS</strong><div class="notice-scan-lines"><span>WHO <b>Class 6 helpers</b></span><span>WHEN / WHERE <b>8:30 · main gate</b></span><span>BRING <b>A flag</b></span><span>UNRELATED <b>Lunch menu</b></span></div></div><span>Mesajı planlamadan önce kaynak kartından amaca uygun bilgileri bul.</span>');
      prompt.textContent = 'Örnek bilgi kartını incele.';
      addAction('Inspect the assembly helper source', 'inspect-assembly-source-card');
      return;
    }
    if (state.stage === 'writing-content-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Assembly helper planning purpose"><strong>PLAN · PURPOSE</strong><div class="notice-scan-lines"><span>READERS <b>Class 6 helpers</b></span><span>EVENT <b>Assembly setup</b></span><span>SOURCE <b>Meet at 8:30</b></span></div></div><span>Mesaj, kaynak kartındaki ekibi ve etkinliği dikkate almalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kart yardım ekibini tören hazırlığı için buluşturuyor; öğle yemeğine davet etmiyor.' : 'Mesaj hangi amaçla hazırlanmalı?';
      addAction('Coordinate the helper meeting', 'choose-coordinate-helper-meeting-purpose'); addAction('Invite everyone to lunch', 'choose-lunch-invite-as-purpose');
      return;
    }
    if (state.stage === 'writing-content-meeting') {
      showModel('<div class="school-notice-preview" aria-label="Assembly source facts for outline"><strong>PLAN · MEETING FACTS</strong><div class="notice-scan-lines"><span>TIME <b>8:30</b></span><span>PLACE <b>Main gate</b></span><span>OTHER PLACE <b>Library</b></span></div></div><span>Amaca yarayan buluşma yerini ve saatini taslak bilgi alanına aktar.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynakta 8:30 ve main gate yazıyor; library bilgisi yok.' : 'Buluşma için hangi yer ve saat bilgileri kaynakta var?';
      addAction('8:30 at the main gate', 'choose-main-gate-and-830-outline-facts'); addAction('After school at the library', 'choose-library-and-after-school-outline-facts');
      return;
    }
    if (state.stage === 'writing-content-material') {
      showModel('<div class="school-notice-preview" aria-label="Assembly message material detail"><strong>PLAN · WHAT TO BRING</strong><div class="notice-scan-lines"><span>EVENT <b>Assembly setup</b></span><span>SOURCE DETAIL <b>Bring a flag</b></span><span>UNRELATED <b>Snack</b></span></div></div><span>Son olarak, kaynağın gerçekten söylediği malzeme bilgisini taslağa ekle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynak kartı bring a flag diyor; atıştırmalık söylemiyor.' : 'Taslakta hangi malzeme ayrıntısı bulunmalı?';
      addAction('Bring a flag', 'choose-flag-material-for-outline'); addAction('Bring a snack', 'choose-snack-material-for-outline');
      return;
    }
    if (state.stage === 'writing-content-complete') {
      showModel('<div class="school-notice-preview" aria-label="Planned helper message outline"><strong>MESSAGE OUTLINE</strong><div class="notice-scan-lines"><span>PURPOSE <b>Coordinate helpers</b></span><span>WHEN / WHERE <b>8:30 · main gate</b></span><span>BRING <b>A flag</b></span></div></div><span>Kaynak bilgilerini amaç, buluşma ve getirilecek eşya başlıklarında düzenledin. Bu model aşaması bağımsız yazma puanı vermez.</span>');
      prompt.textContent = 'Üç kaynak ayrıntısıyla mesaj taslağını planladın.';
      addAction('Continue with a guided visitor route plan', 'start-guided-visitor-route-plan');
      return;
    }
    if (state.stage === 'writing-guided-content-ready') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route map source"><strong>VISITOR MAP · SCHOOL HALL</strong><div class="notice-scan-lines"><span>ENTRANCE <b>Main gate</b></span><span>LEFT <b>Library</b></span><span>RIGHT <b>Canteen</b></span><span>HELP <b>Ask the visitor guide</b></span></div></div><span>Yeni ziyaretçi için kısa bir rehber mesajı planla. Haritadaki yön ipucunu birlikte takip et.</span>');
      prompt.textContent = 'Harita kaynağını rehberli incele.';
      addAction('Inspect the visitor route map', 'inspect-visitor-route-map');
      return;
    }
    if (state.stage === 'writing-guided-content-destination') {
      showModel('<div class="school-notice-preview" aria-label="Visitor destination clue"><strong>VISITOR GOAL</strong><div class="notice-scan-lines"><span>ASK <b>Where can I read?</b></span><span>MAP <b>Library is on the left</b></span></div></div><span>Ziyaretçi kitap okumak istiyor. Hedef yeri harita ipucuyla eşleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitap okumak için library uygundur; canteen yemek alanıdır.' : 'Ziyaretçinin hedef yeri neresi?';
      addAction('Library', 'choose-library-as-destination'); addAction('Canteen', 'choose-canteen-as-destination');
      return;
    }
    if (state.stage === 'writing-guided-content-route') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route direction clue"><strong>MAP DIRECTION</strong><div class="notice-scan-lines"><span>FROM <b>Main gate</b></span><span>LIBRARY <b>Turn left</b></span><span>CANTEEN <b>Turn right</b></span></div></div><span>Başlangıç noktası main gate. Haritada kütüphaneye giden yönü izle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Main gate’ten library için turn left oku gösteriyor.' : 'Kütüphaneye hangi yön tarifi gerekir?';
      addAction('Turn left to the library', 'choose-left-turn-to-library-route'); addAction('Turn right to the library', 'choose-right-turn-to-library-route');
      return;
    }
    if (state.stage === 'writing-guided-content-help') {
      showModel('<div class="school-notice-preview" aria-label="Visitor support detail"><strong>HELPFUL MESSAGE DETAIL</strong><div class="notice-scan-lines"><span>DESTINATION <b>Library</b></span><span>ROUTE <b>Turn left</b></span><span>SUPPORT <b>Ask the visitor guide</b></span></div></div><span>Yol tarifini kullanışlı kılacak yardım bilgisini ekle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Ziyaretçi emin değilse visitor guide’dan yardım isteyebilir; bayrak bilgisi rota açıklamaz.' : 'Hangi destek ayrıntısı ziyaretçiye yardımcı olur?';
      addAction('Ask the visitor guide if unsure', 'choose-ask-guide-help-detail'); addAction('Bring a flag', 'choose-flag-as-visitor-detail');
      return;
    }
    if (state.stage === 'writing-guided-content-complete') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route message outline"><strong>GUIDED VISITOR NOTE</strong><div class="notice-scan-lines"><span>GOAL <b>Library</b></span><span>ROUTE <b>Turn left from main gate</b></span><span>HELP <b>Ask the visitor guide</b></span></div></div><span>Harita kanıtını bir ziyaretçi mesajı için amaç, yön ve destek bilgisine çevirdin. Bu rehberli içerik planlama bağımsız puan vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltilen rehberli plan bağımsız ustalık sayılmaz.' : 'Ziyaretçi için üç yararlı bilgi seçtin.';
      addAction('Plan a new Republic Day rehearsal card', 'start-independent-republic-day-card-plan');
      return;
    }
    if (state.stage === 'writing-content-transfer-ready') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day rehearsal source card"><strong>REPUBLIC DAY REHEARSAL</strong><div class="notice-scan-lines"><span>WHEN <b>Friday · 10:00</b></span><span>WHERE <b>Assembly hall</b></span><span>BRING <b>A small flag</b></span><span>UNRELATED <b>Lunch menu</b></span></div></div><span>Yeni bağlamda kaynak bilgilerini kullanarak bir hazırlık kartı planla.</span>');
      prompt.textContent = 'Yeni kaynak kartını bağımsız incele.';
      addAction('Inspect the Republic Day rehearsal source', 'inspect-republic-day-rehearsal-source');
      return;
    }
    if (state.stage === 'writing-content-transfer-purpose') {
      showModel('<div class="school-notice-preview" aria-label="Rehearsal purpose choices"><strong>EVENT · FRIDAY 10:00</strong><div class="notice-scan-lines"><span>PLACE <b>Assembly hall</b></span><span>ITEM <b>Small flag</b></span></div></div><span>Okul etkinliği ve kaynak ayrıntılarını birlikte düşün.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu kaynak prova buluşması ve bayrak hazırlığıyla ilgili; öğle menüsü değil.' : 'Bu kaynak için hangi mesaj amacı uygun?';
      addAction('Invite classmates to the rehearsal', 'choose-invite-to-rehearsal-purpose'); addAction('Choose the lunch menu', 'choose-lunch-menu-purpose-transfer');
      return;
    }
    if (state.stage === 'writing-content-transfer-order') {
      showModel('<div class="school-notice-preview" aria-label="Rehearsal card order choices"><strong>ARRANGE THE MESSAGE</strong><div class="notice-scan-lines"><span>EVENT <b>Republic Day rehearsal</b></span><span>DETAIL <b>Friday · 10:00 · Assembly hall</b></span><span>ITEM <b>Bring a small flag</b></span></div></div><span>Okur önce hangi etkinlik olduğunu görmeli, sonra zamanı ve hazırlık ayrıntısını okumalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kart başlığı etkinliği tanıtır; sonra yer, zaman ve eşya ayrıntıları gelir.' : 'Kartta etkinlik başlığı ve ayrıntılar hangi sırada?';
      addAction('Event title before details', 'choose-event-title-before-details'); addAction('Details before event title', 'choose-details-before-event-title');
      return;
    }
    if (state.stage === 'writing-content-transfer-visual') {
      showModel('<div class="school-notice-preview" aria-label="Rehearsal card visual choices"><strong>SUPPORTING VISUAL</strong><div class="notice-scan-lines"><span>EVENT <b>Republic Day rehearsal</b></span><span>NEEDED <b>Small flag</b></span><span>OTHER <b>Lunch menu</b></span></div></div><span>Mesajı en iyi hangi görsel destekler?</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrak görseli prova hazırlığıyla ilgilidir; öğle menüsü değildir.' : 'Kartın görsel desteği hangisi olmalı?';
      addAction('A small flag', 'choose-flag-visual-support'); addAction('A lunch menu', 'choose-menu-visual-support');
      return;
    }
    if (state.stage === 'writing-content-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day rehearsal card plan"><strong>REHEARSAL CARD PLAN</strong><div class="notice-scan-lines"><span>PURPOSE <b>Invite classmates</b></span><span>ORDER <b>Event title → details</b></span><span>VISUAL <b>Small flag</b></span></div></div><span>Bağımsız plan üç kaynağa bağlı kararı bir araya getirdi. İlk denemede doğru tamamlanan adımlar puanlanır; bu tam metin yazımı değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yaptığın için bağımsız planlama puanı verilmedi.' : 'Üç plan kararını ilk denemede doğru yaptın.';
      addAction('Build a model Republic Day notice', 'start-model-republic-day-notice-compose');
      return;
    }
    if (state.stage === 'writing-compose-ready') {
      showModel('<div class="school-notice-preview" aria-label="Republic Day notice writing prompt"><strong>WRITE A SHORT EVENT NOTICE</strong><div class="notice-scan-lines"><span>READER <b>Classmates</b></span><span>EVENT <b>Republic Day rehearsal</b></span><span>FACTS <b>Friday · 10:00 · Assembly hall</b></span><span>BRING <b>A small flag</b></span></div></div><span>İlk kez yazılı bir kart kur: biçim seç, okura seslen, buluşma satırını ve getirilecek eşyayı ekle.</span>');
      prompt.textContent = 'Örnek yazma görevini ve kaynak bilgilerini incele.';
      addAction('Inspect the notice writing prompt', 'inspect-republic-day-notice-prompt');
      return;
    }
    if (state.stage === 'writing-compose-format') {
      showModel('<div class="school-notice-preview" aria-label="Writing format choice"><strong>CHOOSE A MESSAGE FORM</strong><div class="notice-scan-lines"><span>EVENT <b>Republic Day rehearsal</b></span><span>NEED <b>Share place, time and what to bring</b></span></div></div><span>Bu bilgi bir okul etkinliği duyurusuna uygun.</span>');
      prompt.textContent = state.listeningMistakes ? 'Buluşma bilgileri bir okul notice biçiminde paylaşılır.' : 'Hangi yazılı biçim bilgiyi en iyi düzenler?';
      addAction('Notice', 'choose-notice-format'); addAction('Lunch menu', 'choose-lunch-menu-format');
      return;
    }
    if (state.stage === 'writing-compose-opening') {
      showModel('<div class="school-notice-preview" aria-label="Notice audience opening"><strong>NOTICE · OPENING</strong><div class="notice-scan-lines"><span>EVENT <b>Republic Day rehearsal</b></span><span>WHO <b>Classmates</b></span></div></div><span>Duyuruyu okuyacak öğrenci grubuna uygun bir açılış ekle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sınıf arkadaşlarına yönelik mesaj “Dear classmates” diye seslenir.' : 'Açılışta kime seslenmelisin?';
      addAction('Dear classmates,', 'choose-classmate-opening'); addAction('Dear visitors,', 'choose-visitor-opening');
      return;
    }
    if (state.stage === 'writing-compose-meeting') {
      showModel('<div class="school-notice-preview" aria-label="Notice meeting sentence"><strong>NOTICE · MEETING LINE</strong><div class="notice-scan-lines"><span>WHEN <b>Friday at 10:00</b></span><span>WHERE <b>Assembly hall</b></span></div></div><span>Kaynakta açıkça bulunan yer ve zamanı bir cümlede birleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Buluşma cümlesi Friday at 10:00 ve assembly hall bilgisini taşımalı.' : 'Hangi buluşma cümlesi kaynağa uyuyor?';
      addAction('Meet in the assembly hall on Friday at 10:00.', 'choose-main-gate-meeting-sentence'); addAction('Choose the lunch menu.', 'choose-lunch-sentence');
      return;
    }
    if (state.stage === 'writing-compose-item') {
      showModel('<div class="school-notice-preview" aria-label="Notice bring item sentence"><strong>NOTICE · LAST LINE</strong><div class="notice-scan-lines"><span>EVENT <b>Rehearsal</b></span><span>SOURCE <b>Bring a small flag</b></span></div></div><span>Duyuruyu kaynakta yazan hazırlık bilgisiyle bitir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynak küçük bayrak getirilmesini söylüyor; atıştırmalık değil.' : 'Hangi son satır kaynak bilgisini doğru aktarır?';
      addAction('Please bring a small flag.', 'choose-bring-flag-sentence'); addAction('Please bring a snack.', 'choose-bring-snack-sentence');
      return;
    }
    if (state.stage === 'writing-compose-complete') {
      showModel('<div class="school-notice-preview" aria-label="Composed Republic Day notice"><strong>REPUBLIC DAY REHEARSAL · NOTICE</strong><div class="notice-scan-lines"><span>Dear classmates,</span><span>Meet in the assembly hall on Friday at 10:00.</span><span>Please bring a small flag.</span></div></div><span>Seçtiğin parçalar kısa ve anlamlı bir duyuru oluşturdu. Bu model, tam bağımsız yazma ustalığı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltmeli model oluşturma bağımsız yazma puanı vermez.' : 'Duyuru parçalarını doğru birleştirdin.';
      addAction('Try a classroom duty message', 'start-guided-student-responsibility-message');
      return;
    }
    if (state.stage === 'writing-responsibility-ready') {
      showModel('<div class="school-notice-preview" aria-label="Student duty source card"><strong>CLASSROOM DUTY CARD</strong><div class="notice-scan-lines"><span>READER <b>Classmates</b></span><span>ROLE <b>Classroom helper</b></span><span>BEFORE CLASS <b>Check desks</b></span><span>AFTER READING <b>Return books to the shelf</b></span></div></div><span>Bir sorumluluk mesajını bu kaynak ipuçlarıyla birlikte kuracağız.</span>');
      prompt.textContent = 'Önce sınıf görevlisinin kanıtlarını incele.';
      addAction('Inspect the duty card', 'inspect-student-responsibility-evidence');
      return;
    }
    if (state.stage === 'writing-responsibility-format') {
      showModel('<div class="school-notice-preview"><strong>MESSAGE FORM</strong><div class="notice-scan-lines"><span>PURPOSE <b>Tell classmates about a duty</b></span><span>EVIDENCE <b>Classroom helper checks desks</b></span></div></div><span>Bir görev açıklaması için mesaj biçimini seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Görevi anlatan kısa bir note uygundur; invitation bir etkinliğe çağırır.' : 'Bu bilgi için hangi biçim uygun?';
      addAction('Duty note', 'choose-responsibility-note-format'); addAction('Party invitation', 'choose-invitation-note-format');
      return;
    }
    if (state.stage === 'writing-responsibility-reader') {
      showModel('<div class="school-notice-preview"><strong>NOTE · READER</strong><div class="notice-scan-lines"><span>ROLE <b>Classroom helper</b></span><span>MESSAGE <b>Share the responsibility</b></span></div></div><span>Notu okuyacak kişiyi belirle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sınıf görevi sınıf arkadaşlarıyla paylaşılır.' : 'Kime seslenmelisin?';
      addAction('Dear classmates,', 'choose-classmate-reader'); addAction('Dear parents,', 'choose-parent-reader');
      return;
    }
    if (state.stage === 'writing-responsibility-action') {
      showModel('<div class="school-notice-preview"><strong>NOTE · DUTY SENTENCE</strong><div class="notice-scan-lines"><span>BEFORE CLASS <b>Check desks</b></span><span>ROLE <b>Classroom helper</b></span></div></div><span>Görevin düzenli bir eylem cümlesini seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynakta sınıf başlamadan önce sıraları kontrol etme görevi var.' : 'Hangi cümle sorumluluğu anlatır?';
      addAction('I check the desks before class.', 'choose-check-desk-before-class-line'); addAction('I play at the desk.', 'choose-play-at-desk-line');
      return;
    }
    if (state.stage === 'writing-responsibility-evidence') {
      showModel('<div class="school-notice-preview"><strong>NOTE · SUPPORTING DETAIL</strong><div class="notice-scan-lines"><span>AFTER READING <b>Return books to the shelf</b></span><span>LINK <b>Keep the classroom ready</b></span></div></div><span>Mesajı ikinci bir görev kanıtıyla tamamla.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kitapları rafa koymak sınıf göreviyle ilgili; pizza getirmek kaynakta yok.' : 'Hangi ayrıntı göreve kanıt olur?';
      addAction('Return books to the shelf.', 'choose-return-books-to-shelf-line'); addAction('Bring a pizza.', 'choose-bring-pizza-line');
      return;
    }
    if (state.stage === 'writing-responsibility-complete') {
      showModel('<div class="school-notice-preview" aria-label="Composed classroom duty note"><strong>CLASSROOM DUTY · NOTE</strong><div class="notice-scan-lines"><span>Dear classmates,</span><span>I check the desks before class.</span><span>I return books to the shelf.</span></div></div><span>Kaynak kanıtlarıyla sınıf sorumluluğu mesajı oluşturdun. Bu rehberli tur bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = 'Seçtiğin görev cümleleri kaynak kartıyla eşleşti.';
      addAction('Try a new class leader message', 'start-independent-class-leader-message');
      return;
    }
    if (state.stage === 'writing-leader-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW DUTY CARD · CLASS LEADER</strong><div class="notice-scan-lines"><span>READER <b>Student team</b></span><span>BEFORE ASSEMBLY <b>Put flags on the stage</b></span><span>WHEN + WHERE <b>9:00 · Assembly hall</b></span></div></div><span>Bilgi kartından sınıf liderinin yeni görevi için mesaj parçaları üret.</span>');
      prompt.textContent = 'Kartı incele; sonraki seçimlerde ipucu gösterilmeyecek.';
      addAction('Inspect the new duty card', 'inspect-class-leader-message-card');
      return;
    }
    if (state.stage === 'writing-leader-transfer-format') {
      showModel('<div class="school-notice-preview"><strong>MESSAGE FORM</strong><div class="notice-scan-lines"><span>PURPOSE <b>Tell a team about its duty</b></span><span>EVENT <b>Assembly preparation</b></span></div></div><span>Bağımsız mesaj için amaca uygun biçimi seç.</span>');
      prompt.textContent = 'Hangi biçim görev bilgisini paylaşır?';
      addAction('Duty note', 'choose-duty-note-format'); addAction('Party invitation', 'choose-party-invitation-format');
      return;
    }
    if (state.stage === 'writing-leader-transfer-reader') {
      showModel('<div class="school-notice-preview"><strong>NOTE · READER</strong><div class="notice-scan-lines"><span>ROLE <b>Class leader</b></span><span>TEAM <b>Students preparing the hall</b></span></div></div><span>Görevi yapacak okuyucuyu seç.</span>');
      prompt.textContent = 'Mesaj kime seslenmeli?';
      addAction('Dear team,', 'choose-student-reader'); addAction('Dear visitors,', 'choose-visitor-reader');
      return;
    }
    if (state.stage === 'writing-leader-transfer-duty') {
      showModel('<div class="school-notice-preview"><strong>NOTE · DUTY</strong><div class="notice-scan-lines"><span>BEFORE ASSEMBLY <b>Put flags on the stage</b></span><span>ROLE <b>Class leader</b></span></div></div><span>Karttaki sorumluluğu kendi cümlenle kur.</span>');
      prompt.textContent = 'Hangi cümle sınıf liderinin görevini ifade ediyor?';
      addAction('I put the flags on the stage before assembly.', 'choose-stage-flag-duty-line'); addAction('I eat lunch in the canteen.', 'choose-lunch-duty-line');
      return;
    }
    if (state.stage === 'writing-leader-transfer-detail') {
      showModel('<div class="school-notice-preview"><strong>NOTE · WHEN + WHERE</strong><div class="notice-scan-lines"><span>TIME <b>9:00</b></span><span>PLACE <b>Assembly hall</b></span></div></div><span>Mesaja karttaki kesin buluşma bilgisini ekle.</span>');
      prompt.textContent = 'Hangi ayrıntı karttaki zaman ve yeri doğru aktarır?';
      addAction('Meet in the assembly hall at 9:00.', 'choose-hall-time-detail-line'); addAction('Meet in the library after school.', 'choose-library-time-detail-line');
      return;
    }
    if (state.stage === 'writing-leader-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Composed class leader message"><strong>CLASS LEADER · DUTY NOTE</strong><div class="notice-scan-lines"><span>Dear team,</span><span>I put the flags on the stage before assembly.</span><span>Meet in the assembly hall at 9:00.</span></div></div><span>İlk denemede dört parçayı da kanıtla eşleştirdin. Bu seçimli kurulum, uzun serbest metin yazımını tek başına kanıtlamaz.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltmeli tur tamamlandı; bağımsız puan verilmez.' : 'Temiz ilk deneme: bağımsız mesaj kurma puanı kazandın.';
      addAction('Reorganize the source for a new reader', 'start-model-class-leader-transfer-note');
      return;
    }
    if (state.stage === 'writing-reorganize-ready') {
      showModel('<div class="school-notice-preview"><strong>CLASS LEADER · SOURCE CARD</strong><div class="notice-scan-lines"><span>ROLE <b>Class leader</b></span><span>EVENT <b>Assembly preparation</b></span><span>FACTS <b>Place flags on stage · 9:00 · Assembly hall</b></span></div></div><span>Bu kaynak bilgisini yeni okuyucu için kısa bir nota yeniden düzenle.</span>');
      prompt.textContent = 'Görevin amacını anlamak için kaynak kartını aç.';
      addAction('Inspect the class leader card', 'inspect-class-leader-source-card');
      return;
    }
    if (state.stage === 'writing-reorganize-purpose') {
      showModel('<div class="school-notice-preview"><strong>NEW MESSAGE PURPOSE</strong><div class="notice-scan-lines"><span>SOURCE <b>Stage flags · 9:00 · assembly hall</b></span><span>NEW READER <b>Student volunteers</b></span></div></div><span>Kaynakta işe yarayan bilgiyi yeni mesaja taşı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu kaynak kutlama hazırlığını düzenliyor; öğle yemeği seçimi değil.' : 'Mesajın temel amacı nedir?';
      addAction('Coordinate assembly setup', 'choose-assembly-setup-purpose'); addAction('Choose a lunch menu', 'choose-lunch-purpose-reorganize');
      return;
    }
    if (state.stage === 'writing-reorganize-facts') {
      showModel('<div class="school-notice-preview"><strong>SELECT SOURCE FACTS</strong><div class="notice-scan-lines"><span>USE <b>Place flags on stage before 9:00</b></span><span>PLACE + TIME <b>Assembly hall · 9:00</b></span></div></div><span>Yeni okuyucuya gerçekten yardımcı olacak bilgileri seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'Sahne bayrakları ve salon zamanı kaynakta yazıyor; kütüphane ayrıntısı yok.' : 'Hangi kaynak bilgileri yeni nota taşınmalı?';
      addAction('Stage flags before 9:00', 'choose-stage-flag-facts'); addAction('Return library books', 'choose-library-facts');
      return;
    }
    if (state.stage === 'writing-reorganize-reader') {
      showModel('<div class="school-notice-preview"><strong>NEW READER</strong><div class="notice-scan-lines"><span>ROLE <b>Student volunteers</b></span><span>NEED <b>Prepare the assembly hall</b></span></div></div><span>Aynı olayı bu kez başka bir gruba anlat.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynak bilgisi yeni öğrenci gönüllüler için; ziyaretçiler görevi yapmayacak.' : 'Bu yeni notu kim okuyacak?';
      addAction('Dear student volunteers,', 'choose-student-volunteer-reader'); addAction('Dear visitors,', 'choose-visitor-reader-reorganize');
      return;
    }
    if (state.stage === 'writing-reorganize-order') {
      showModel('<div class="school-notice-preview"><strong>REORGANIZE THE MESSAGE</strong><div class="notice-scan-lines"><span>OPENING <b>Address the new reader</b></span><span>THEN <b>Give the duty and supported details</b></span></div></div><span>Yeni okuyucuya önce seslen, sonra eylem ve yer/zamanı ver.</span>');
      prompt.textContent = state.listeningMistakes ? 'Okuyucuyu önce tanımla; sonra görev ve ayrıntıları ver.' : 'Mesaj parçalarını hangi sıraya koyarsın?';
      addAction('Reader first, then duty', 'choose-reader-before-duty-order'); addAction('Duty before reader', 'choose-duty-before-reader-order');
      return;
    }
    if (state.stage === 'writing-reorganize-complete') {
      showModel('<div class="school-notice-preview" aria-label="Reorganized class leader note"><strong>ASSEMBLY SETUP · NOTE</strong><div class="notice-scan-lines"><span>Dear student volunteers,</span><span>Please place the flags on the stage before 9:00.</span><span>Meet in the assembly hall.</span></div></div><span>Kaynak ayrıntılarını yeni okuyucuya göre yeniden düzenledin. Bu model bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = 'Mesajı kanıt kartındaki görev, zaman ve yerle kurdun.';
      addAction('Build a quiet-entry welcome note', 'start-guided-quiet-entry-welcome-note');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-ready') {
      showModel('<div class="school-notice-preview"><strong>LIBRARY · SOURCE CARD</strong><div class="notice-scan-lines"><span>READER <b>New readers</b></span><span>ROUTE <b>Library corridor</b></span><span>ORDER <b>Enter quietly · wait by room 6</b></span></div></div><span>Yeni okuyucuların kullanacağı sessiz giriş bilgisini bir nota çevir.</span>');
      prompt.textContent = 'Sessiz giriş kaynağını incele.';
      addAction('Inspect the library entry card', 'inspect-quiet-entry-source-card');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-purpose') {
      showModel('<div class="school-notice-preview"><strong>MESSAGE PURPOSE</strong><div class="notice-scan-lines"><span>SOURCE <b>Quietly enter · wait by room 6</b></span><span>READER <b>New library readers</b></span></div></div><span>Kaynağın hangi işe yaradığını belirle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bilgiler kütüphaneye sakin giriş için; assembly hazırlığıyla ilgili değil.' : 'Yeni okuyucu için mesajın amacı nedir?';
      addAction('Explain the calm library entry routine', 'choose-calm-library-entry-purpose'); addAction('Coordinate assembly setup', 'choose-assembly-purpose-quiet-entry');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-facts') {
      showModel('<div class="school-notice-preview"><strong>USEFUL ROUTE FACTS</strong><div class="notice-scan-lines"><span>PLACE <b>Library corridor</b></span><span>ORDER <b>Enter quietly, then wait by room 6</b></span></div></div><span>Yeni mesaja yalnız bu rutini destekleyen ayrıntıları taşı.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kütüphane koridoru ve oda 6 kaynakta var; sahne bayraklarından söz etmiyor.' : 'Hangi bilgiler sessiz giriş notuna yarar?';
      addAction('Library corridor; enter quietly; wait by room 6', 'choose-quiet-entry-room-six-facts'); addAction('Flags on the assembly stage', 'choose-flag-stage-facts-quiet-entry');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-reader') {
      showModel('<div class="school-notice-preview"><strong>NEW READER</strong><div class="notice-scan-lines"><span>WHO <b>New library readers</b></span><span>WHAT <b>How to enter and where to wait</b></span></div></div><span>Aynı rutini bu kez yeni okuyucular için düzenle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Not kütüphaneyi kullanacak yeni okuyuculara seslenir.' : 'Notu kim okuyacak?';
      addAction('Dear new readers,', 'choose-new-library-readers'); addAction('Dear class leaders,', 'choose-class-leaders-quiet-entry');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-order') {
      showModel('<div class="school-notice-preview"><strong>ROUTE ORDER</strong><div class="notice-scan-lines"><span>FIRST <b>Enter quietly</b></span><span>THEN <b>Wait by room 6</b></span><span>PLACE <b>Library corridor</b></span></div></div><span>Okuyucunun yapacağı adımları sırayla ver.</span>');
      prompt.textContent = state.listeningMistakes ? 'Önce sessizce gir, sonra oda 6 yanında bekle.' : 'Hangi sıra kaynağı doğru aktarır?';
      addAction('Enter quietly, then wait by room 6.', 'choose-enter-then-wait-order'); addAction('Wait first, then enter loudly.', 'choose-wait-then-enter-order');
      return;
    }
    if (state.stage === 'writing-quiet-reorg-complete') {
      showModel('<div class="school-notice-preview" aria-label="Reorganized quiet entry note"><strong>LIBRARY · WELCOME NOTE</strong><div class="notice-scan-lines"><span>Dear new readers,</span><span>Please enter quietly through the library corridor.</span><span>Then wait by room 6.</span></div></div><span>Kaynağın yer ve eylem sırasını yeni okuyucuya göre düzenledin. Rehberli model bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = 'Giriş sırası ve bekleme yerini kaynakla eşleştirdin.';
      addAction('Rebuild an assembly message', 'start-independent-assembly-helper-message');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>MONDAY · ASSEMBLY PREP CARD</strong><div class="notice-scan-lines"><span>READERS <b>Class helpers</b></span><span>MEET <b>Main hall · 8:30</b></span><span>BRING <b>Class flag</b></span></div></div><span>Yeni bir görev: kaynak bilgisini sınıf yardımcıları için kısa mesaja dönüştür.</span>');
      prompt.textContent = 'Kartı incele ve işe yarayan bilgileri seç.';
      addAction('Inspect the assembly prep card', 'inspect-assembly-helper-source');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-purpose') {
      showModel('<div class="school-notice-preview"><strong>MESSAGE PURPOSE</strong><div class="notice-scan-lines"><span>WHEN <b>Monday at 8:30</b></span><span>WHERE <b>Main hall</b></span><span>ITEM <b>Class flag</b></span></div></div><span>Okuyuculara hangi işi yapacaklarını bildir.</span>');
      prompt.textContent = 'Kaynak hangi okul rutinine hazırlanıyor?';
      addAction('Prepare the morning assembly', 'choose-prepare-morning-assembly'); addAction('Plan a library visit', 'choose-library-visit-purpose');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-facts') {
      showModel('<div class="school-notice-preview"><strong>KEEP SOURCE DETAILS</strong><div class="notice-scan-lines"><span>TIME + PLACE <b>Monday · 8:30 · Main hall</b></span><span>ITEM <b>Bring the class flag</b></span></div></div><span>Mesajı eylemi tamamlamaya yetecek kanıtlarla düzenle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kaynakta 8:30, main hall ve class flag var; raf düzenleme bilgisi yok.' : 'Hangi ayrıntılar yeni mesajı destekler?';
      addAction('Monday 8:30, main hall; bring the class flag', 'choose-hall-time-flag-source-facts'); addAction('Sort books by the library shelf', 'choose-bookshelf-source-facts');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-reader') {
      showModel('<div class="school-notice-preview"><strong>NEW MESSAGE READER</strong><div class="notice-scan-lines"><span>ROLE <b>Class helpers</b></span><span>NEED <b>Prepare for assembly</b></span></div></div><span>Mesajı işi yapacak sınıf yardımcılarına göre yeniden kur.</span>');
      prompt.textContent = 'Hangi grup bu mesajı kullanacak?';
      addAction('Dear class helpers,', 'choose-class-helpers-reader'); addAction('Dear public visitors,', 'choose-public-visitors-reader');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-order') {
      showModel('<div class="school-notice-preview"><strong>MESSAGE ORDER</strong><div class="notice-scan-lines"><span>OPEN <b>Address the class helpers</b></span><span>THEN <b>Give time, place and item</b></span></div></div><span>Bilgileri okurun kolay izleyebileceği sıraya koy.</span>');
      prompt.textContent = 'Mesajda önce kime seslenir, sonra ne yapacağını mı söylersin?';
      addAction('Greeting first, then the duty details', 'choose-greeting-before-duty-detail'); addAction('Duty details, then greeting', 'choose-duty-detail-before-greeting');
      return;
    }
    if (state.stage === 'writing-assembly-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Rebuilt morning assembly note"><strong>MONDAY · ASSEMBLY NOTE</strong><div class="notice-scan-lines"><span>Dear class helpers,</span><span>Please meet in the main hall at 8:30.</span><span>Bring the class flag.</span></div></div><span>Yeni bağlamda mesajı kurdun. Bu seçimli yapı uzun serbest yazma kanıtı değildir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltmeli rota tamamlandı; bağımsız puan verilmez.' : 'Temiz ilk deneme: kaynak bilgilerini yeni mesaja taşıdın.';
      addAction('Review and revise a draft', 'start-model-assembly-note-revision');
      return;
    }
    if (state.stage === 'writing-revision-model-ready') {
      showModel('<div class="school-notice-preview"><strong>FIRST DRAFT + CHECKLIST</strong><div class="notice-scan-lines"><span>DRAFT <b>Meet at 9:00 in the main hall.</b></span><span>CHECKLIST <b>Monday · 8:30 · main hall · class flag</b></span></div></div><span>Bir taslağı kontrol listesiyle karşılaştırıp gerekli tek değişikliği bul.</span>');
      prompt.textContent = 'Taslak ile kanıt kartını birlikte incele.';
      addAction('Compare the draft and checklist', 'inspect-assembly-draft-checklist');
      return;
    }
    if (state.stage === 'writing-revision-model-mismatch') {
      showModel('<div class="school-notice-preview"><strong>FIND THE MISMATCH</strong><div class="notice-scan-lines"><span>DRAFT TIME <b>9:00</b></span><span>CHECKLIST TIME <b>8:30</b></span><span>PLACE <b>Main hall in both</b></span></div></div><span>Yalnız gerçekten farklı olan bilgiyi işaretle.</span>');
      prompt.textContent = state.listeningMistakes ? 'Yer bilgisi eşleşiyor; farklı olan buluşma saati.' : 'Hangi taslak bilgisi kontrol listesiyle uyuşmuyor?';
      addAction('The meeting time', 'choose-nine-versus-eight-thirty-mismatch'); addAction('The place', 'choose-hall-versus-library-mismatch');
      return;
    }
    if (state.stage === 'writing-revision-model-change') {
      showModel('<div class="school-notice-preview"><strong>MAKE ONE EVIDENCE-BASED CHANGE</strong><div class="notice-scan-lines"><span>CHECKLIST <b>Monday at 8:30</b></span><span>DRAFT <b>Meet at 9:00</b></span></div></div><span>Taslağı kontrol listesindeki doğru saatle değiştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Kanıt kartında 8:30 yazıyor; 10:00 değil.' : 'Hangi düzeltme kaynakla eşleşiyor?';
      addAction('Change 9:00 to 8:30.', 'choose-revise-time-to-830'); addAction('Change 9:00 to 10:00.', 'choose-revise-time-to-ten');
      return;
    }
    if (state.stage === 'writing-revision-model-reason') {
      showModel('<div class="school-notice-preview"><strong>WHY REVISE?</strong><div class="notice-scan-lines"><span>CHECKED <b>Written checklist</b></span><span>CHANGE <b>9:00 → 8:30</b></span></div></div><span>Düşünceni yaptığın düzeltmeyle ilişkilendir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Güncelleme tahminle değil, kontrol listesindeki saatle yapıldı.' : 'Bu değişikliği neden yaptın?';
      addAction('I checked the evidence checklist.', 'choose-evidence-based-revision-reason'); addAction('I guessed a different time.', 'choose-guess-based-revision-reason');
      return;
    }
    if (state.stage === 'writing-revision-model-complete') {
      showModel('<div class="school-notice-preview" aria-label="Revised assembly helper draft"><strong>REVISED · MONDAY ASSEMBLY</strong><div class="notice-scan-lines"><span>Dear class helpers,</span><span>Meet in the main hall at 8:30.</span><span>Bring the class flag.</span></div></div><span>Bir taslak ayrıntısını kanıta göre değiştirdin ve gerekçelendirdin. Model çalışması bağımsız yazma ustalığı vermez.</span>');
      prompt.textContent = 'Kontrol listesi taslaktaki 9:00 bilgisini 8:30 olarak düzeltti.';
      addAction('Try a guided visitor-guide revision', 'start-guided-visitor-guide-revision');
      return;
    }
    if (state.stage === 'writing-revision-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>VISITOR GUIDE · FIRST DRAFT</strong><div class="notice-scan-lines"><span>DRAFT <b>Go to the library, then the assembly hall.</b></span><span>CHECKLIST <b>Welcome visitors · first stop: assembly hall</b></span></div></div><span>Kontrol listesindeki sırayı taslaktaki rota ile karşılaştır. Bir değişiklik yapıp kanıtını söyle.</span>');
      prompt.textContent = 'Duyuruyu ziyaretçi için kontrol listesine göre gözden geçir.';
      addAction('Compare the draft and checklist', 'inspect-visitor-guide-draft-checklist');
      return;
    }
    if (state.stage === 'writing-revision-guided-mismatch') {
      showModel('<div class="school-notice-preview"><strong>FIND THE MISMATCH</strong><div class="notice-scan-lines"><span>DRAFT FIRST <b>Library</b></span><span>CHECKLIST FIRST <b>Assembly hall</b></span></div></div><span>İlk durak iki metinde aynı mı? Taslağın sırasını kontrol et.</span>');
      prompt.textContent = 'Taslakta kontrol listesiyle uyuşmayan bilgi hangisi?';
      addAction('The first stop: library instead of assembly hall', 'choose-library-before-hall-mismatch'); addAction('The welcome wording', 'choose-welcome-wording-mismatch');
      return;
    }
    if (state.stage === 'writing-revision-guided-change') {
      showModel('<div class="school-notice-preview"><strong>MAKE THE CHECKLIST CHANGE</strong><div class="notice-scan-lines"><span>FIRST <b>Assembly hall</b></span><span>THEN <b>Library</b></span></div></div><span>Kontrol listesindeki ziyaretçi rotasını taslağa taşı.</span>');
      prompt.textContent = 'Ziyaretçilerin ilk durağını nasıl düzeltirsin?';
      addAction('Put the assembly hall first.', 'revise-route-to-hall-first'); addAction('Keep the library first.', 'keep-library-first-route');
      return;
    }
    if (state.stage === 'writing-revision-guided-reason') {
      showModel('<div class="school-notice-preview"><strong>EXPLAIN THE CHANGE</strong><div class="notice-scan-lines"><span>CHECKED <b>Visitor checklist</b></span><span>CHANGE <b>Hall first, library next</b></span></div></div><span>Düzeltmeni kanıta bağla; yalnız tahmin etme.</span>');
      prompt.textContent = 'Rotayı neden değiştirdin?';
      addAction('The checklist says the hall is the first stop.', 'choose-checklist-evidence-reason'); addAction('I guessed a different route.', 'choose-guess-reason-for-visitor-route');
      return;
    }
    if (state.stage === 'writing-revision-guided-complete') {
      showModel('<div class="school-notice-preview" aria-label="Revised visitor guide"><strong>REVISED · VISITOR ROUTE</strong><div class="notice-scan-lines"><span>Welcome visitors.</span><span>First, go to the assembly hall.</span><span>Then, visit the library.</span></div></div><span>Kanıtı kullanarak rota sırasını düzelttin. Bu rehberli çalışma bağımsız yazma ustalığı vermez.</span>');
      prompt.textContent = 'Kontrol listesi taslaktaki ilk durağı kütüphaneden salona çevirdi.';
      addAction('Try an independent Republic Day revision', 'start-independent-republic-day-feedback-revision');
      return;
    }
    if (state.stage === 'writing-revision-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY DISPLAY · DRAFT</strong><div class="notice-scan-lines"><span>DRAFT <b>Look at the class flag.</b></span><span>PEER NOTE <b>I know what to find, but where is it?</b></span><span>SOURCE <b>Flag display · next to the library entrance</b></span></div></div><span>Geri bildirimi ve kaynak kartını oku. Yeni metinde eksik kalan bilgiyi bulup cümleyi düzelt.</span>');
      prompt.textContent = 'Bağımsız uygulama: akran notunu kaynakla birlikte değerlendir.';
      addAction('Inspect the draft and peer feedback', 'inspect-republic-day-draft-and-peer-feedback');
      return;
    }
    if (state.stage === 'writing-revision-transfer-feedback') {
      showModel('<div class="school-notice-preview"><strong>WHAT IS MISSING?</strong><div class="notice-scan-lines"><span>PEER NEED <b>Where is the flag?</b></span><span>SOURCE <b>Next to the library entrance</b></span></div></div><span>Akran notu ile kaynakta bulunan bilgi arasındaki bağı kur.</span>');
      prompt.textContent = 'Taslağın okur için hangi önemli bilgisi eksik?';
      addAction('The location of the flag display', 'choose-missing-flag-display-location'); addAction('The name of the event', 'choose-missing-event-topic');
      return;
    }
    if (state.stage === 'writing-revision-transfer-edit') {
      showModel('<div class="school-notice-preview"><strong>REVISE FOR THE READER</strong><div class="notice-scan-lines"><span>SOURCE <b>Next to the library entrance</b></span><span>ADD <b>where to find the flag</b></span></div></div><span>Cümleyi yeni okurun sorusuna cevap verecek şekilde yeniden kur.</span>');
      prompt.textContent = 'Hangi cümle bayrağın yerini açıkça söyler?';
      addAction('Look at the class flag next to the library entrance.', 'revise-flag-sentence-with-display-location'); addAction('Look at the lunch menu.', 'keep-vague-flag-sentence');
      return;
    }
    if (state.stage === 'writing-revision-transfer-reason') {
      showModel('<div class="school-notice-preview"><strong>EXPLAIN YOUR REVISION</strong><div class="notice-scan-lines"><span>FEEDBACK <b>Where is it?</b></span><span>REVISION <b>Next to the library entrance</b></span></div></div><span>Düzeltmeni akran geri bildirimi ve kaynak kartındaki kanıta bağla.</span>');
      prompt.textContent = 'Bu ayrıntıyı neden ekledin?';
      addAction('The peer asked where; I checked the source card.', 'choose-peer-feedback-and-source-reason'); addAction('I changed it only because it sounded nicer.', 'choose-style-only-reason');
      return;
    }
    if (state.stage === 'writing-revision-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Revised Republic Day display note"><strong>REVISED · REPUBLIC DAY DISPLAY</strong><div class="notice-scan-lines"><span>Look at the class flag.</span><span>It is next to the library entrance.</span></div></div><span>Yeni durumda geri bildirim ve kaynak kanıtını kullanarak metni iyileştirdin.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Temiz ilk deneme: kanıtı kullanarak bağımsız düzeltme yaptın.' : 'Düzeltmeli rota tamamlandı; bağımsız puan verilmez.';
      addAction('Study a model speaking plan', 'start-model-speaking-intention-map');
      return;
    }
    if (state.stage === 'speaking-prep-model-ready') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY SOURCE NOTE</strong><div class="notice-scan-lines"><span>HELPERS <b>Class team</b></span><span>MEETING <b>Main hall · 8:30</b></span><span>PREPARE <b>Bring the class flag</b></span></div></div><span>Konuşma planı hazırlarken önce kime, hangi amaçla ve hangi önemli bilgiyle sesleneceğini belirle. Bu kaynak ipuçlarını sen eşleştirirsin; bu modelde konuşma veya kayıt yok.</span>');
      prompt.textContent = 'Örnek durumu ve konuşma öncesi planlama ipuçlarını incele.';
      addAction('Inspect the helper card', 'inspect-republic-day-speaking-source');
      return;
    }
    if (state.stage === 'speaking-prep-model-audience') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHO?</strong><div class="notice-scan-lines"><span>MESSAGE <b>Prepare for assembly</b></span><span>LISTENERS <b>Who needs this detail?</b></span></div></div><span>Planın dinleyicisini mesajın amacıyla eşleştir.</span>');
      prompt.textContent = 'Bu kısa bilgilendirme kimin için?';
      addAction('Class helpers', 'choose-class-helper-audience'); addAction('Public visitors', 'choose-public-visitor-audience');
      return;
    }
    if (state.stage === 'speaking-prep-model-purpose') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHY?</strong><div class="notice-scan-lines"><span>LISTENERS <b>Class helpers</b></span><span>EVENT <b>Republic Day assembly</b></span></div></div><span>Dinleyicilerin ne yapmaya hazırlanması gerektiğini belirle.</span>');
      prompt.textContent = 'Mesajın temel amacı ne?';
      addAction('Help classmates prepare for assembly.', 'choose-assembly-preparation-message-purpose'); addAction('Choose a lunch menu.', 'choose-lunch-menu-message-purpose');
      return;
    }
    if (state.stage === 'speaking-prep-model-detail') {
      showModel('<div class="school-notice-preview"><strong>PLAN · ONE KEY DETAIL</strong><div class="notice-scan-lines"><span>MEET <b>Main hall at 8:30</b></span><span>BRING <b>The class flag</b></span></div></div><span>Bir önemli ayrıntı seç. Model, sözlü ifade veya ezberlenmiş tam cümle istemez.</span>');
      prompt.textContent = 'Hangi ayrıntı yardımcıların hazırlığına katkı verir?';
      addAction('Meet in the main hall at 8:30 with the class flag.', 'choose-hall-at-830-speaking-detail'); addAction('Visit the library at 10:00.', 'choose-library-at-10-speaking-detail');
      return;
    }
    if (state.stage === 'speaking-prep-model-complete') {
      showModel('<div class="school-notice-preview" aria-label="Completed speaking intention map"><strong>PRIVATE SPEAKING PLAN</strong><div class="notice-scan-lines"><span>WHO <b>Class helpers</b></span><span>WHY <b>Prepare for assembly</b></span><span>DETAIL <b>Main hall · 8:30 · class flag</b></span></div></div><span>Dinleyici, amaç ve ayrıntı planı tamamlandı. Bu model sesli konuşmayı değerlendirmez ve bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = 'Konuşma planının üç parçasını eşleştirdin.';
      addAction('Try a guided helper-team plan', 'start-guided-assembly-helper-speaking-plan');
      return;
    }
    if (state.stage === 'speaking-prep-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY ROLE BOARD</strong><div class="notice-scan-lines"><span>FLAG TEAM <b>Two helpers</b></span><span>WELCOME TEAM <b>One helper</b></span><span>MEETING <b>Main hall · 8:30</b></span></div></div><span>Yeni bir görev: sınıf lideri görev dağılımını yardımcı ekibine açıklamaya hazırlanıyor. Önce dinleyiciyi belirle.</span>');
      prompt.textContent = 'Görev panosunu inceleyip planın dinleyicisini seç.';
      addAction('Inspect the role board', 'inspect-assembly-helper-role-board');
      return;
    }
    if (state.stage === 'speaking-prep-guided-audience') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHO?</strong><div class="notice-scan-lines"><span>FLAG TEAM <b>Two helpers</b></span><span>WELCOME TEAM <b>One helper</b></span></div></div><span>Bu görev paylaşımını kimlerin bilmesi gerekiyor?</span>');
      prompt.textContent = 'Görev dağılımını kiminle paylaşacaksın?';
      addAction('The class helper team.', 'choose-helper-team-as-listener'); addAction('Public visitors.', 'choose-visitors-as-listener');
      return;
    }
    if (state.stage === 'speaking-prep-guided-purpose') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHY?</strong><div class="notice-scan-lines"><span>LISTENERS <b>Class helper team</b></span><span>BOARD <b>Flag team · welcome team</b></span></div></div><span>Dinleyicilerin hangi işi koordine etmesi gerekiyor?</span>');
      prompt.textContent = 'Mesajın amacı görev panosuyla uyuşmalı.';
      addAction('Assign the assembly helper roles.', 'choose-assign-helper-roles-purpose'); addAction('Choose today’s lunch menu.', 'choose-lunch-menu-purpose-guided');
      return;
    }
    if (state.stage === 'speaking-prep-guided-visual') {
      showModel('<div class="school-notice-preview"><strong>PLAN · SUPPORT</strong><div class="notice-scan-lines"><span>MESSAGE <b>Assign helper roles</b></span><span>VISUAL <b>Which card makes roles clear?</b></span></div></div><span>Seçtiğin destek görseli planlanan mesajı gerçekten açıklamalı.</span>');
      prompt.textContent = 'Hangi görsel görev paylaşımını destekler?';
      addAction('The assembly helper role board.', 'choose-helper-role-board-visual'); addAction('The lunch chart.', 'choose-lunch-chart-visual');
      return;
    }
    if (state.stage === 'speaking-prep-guided-complete') {
      showModel('<div class="school-notice-preview" aria-label="Guided helper-team speaking plan"><strong>HELPER TEAM PLAN</strong><div class="notice-scan-lines"><span>WHO <b>Class helper team</b></span><span>WHY <b>Assign assembly roles</b></span><span>SUPPORT <b>Role board</b></span></div></div><span>Dinleyiciyi, amacı ve uygun görseli eşleştirdin. Bu rehberli plan sesli konuşma kanıtı veya bağımsız ustalık puanı değildir.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Temiz rota: plan görev panosuyla tutarlı.' : 'Düzeltmeli rota tamamlandı; bağımsız puan verilmez.';
      addAction('Try an independent celebration plan', 'start-independent-celebration-helper-plan');
      return;
    }
    if (state.stage === 'speaking-prep-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>SCHOOL CELEBRATION · HELPER PLAN</strong><div class="notice-scan-lines"><span>EVENT <b>School celebration</b></span><span>HELPERS <b>Prepare the hall</b></span><span>DETAIL <b>Flags · 8:30</b></span></div></div><span>Yeni bağlamda üç parçalı bir plan kur: uygun açılış, kaynakla desteklenen ayrıntı ve yardımcı bir kapanış. Ses kaydı istenmez.</span>');
      prompt.textContent = 'Duyuruyu incele; sınıf yardımcıları için kısa planı hazırla.';
      addAction('Inspect the celebration prompt', 'inspect-new-celebration-helper-prompt');
      return;
    }
    if (state.stage === 'speaking-prep-transfer-opening') {
      showModel('<div class="school-notice-preview"><strong>PLAN · OPENING</strong><div class="notice-scan-lines"><span>AUDIENCE <b>Class helper team</b></span><span>PURPOSE <b>Prepare together</b></span></div></div><span>Açılış cümlesi dinleyiciye seslenmeli ve birlikte hazırlık amacına uymalı.</span>');
      prompt.textContent = 'Plan için hangi açılış uygundur?';
      addAction('Hello, helper team. Let’s prepare together.', 'choose-helper-team-opening'); addAction('Here is today’s lunch menu.', 'choose-lunch-menu-opening');
      return;
    }
    if (state.stage === 'speaking-prep-transfer-detail') {
      showModel('<div class="school-notice-preview"><strong>PLAN · KEY DETAIL</strong><div class="notice-scan-lines"><span>NOTICE <b>Flag team · main hall</b></span><span>TIME <b>8:30</b></span></div></div><span>Önemli ayrıntı, okul kutlaması duyurusunda desteklenmelidir.</span>');
      prompt.textContent = 'Bayrak ekibinin hazırlığına hangi ayrıntı yardım eder?';
      addAction('Set up the flags in the main hall at 8:30.', 'choose-flag-setup-detail'); addAction('Visit the library at 10:00.', 'choose-library-detail-speaking');
      return;
    }
    if (state.stage === 'speaking-prep-transfer-closing') {
      showModel('<div class="school-notice-preview"><strong>PLAN · CLOSING</strong><div class="notice-scan-lines"><span>WHO <b>Class helper team</b></span><span>WHY <b>Prepare for the celebration</b></span><span>DETAIL <b>Flags · 8:30</b></span></div></div><span>Kapanış, yardımcı ekibi desteklemeli ve planın amacıyla tutarlı olmalı.</span>');
      prompt.textContent = 'Planı amaca uygun hangi kapanış tamamlar?';
      addAction('Can you help set up the hall?', 'choose-supportive-helper-closing'); addAction('I want to choose the lunch menu.', 'choose-menu-closing');
      return;
    }
    if (state.stage === 'speaking-prep-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>CELEBRATION HELPER PLAN</strong><div class="notice-scan-lines"><span>OPENING <b>Hello, helper team. Let’s prepare together.</b></span><span>DETAIL <b>Main hall · flags · 8:30</b></span><span>CLOSING <b>Can you help set up the hall?</b></span></div></div><span>Yeni kutlama bağlamında açılış, kanıtlı ayrıntı ve yardımcı kapanışı eşleştirdin. Bu yazılı planlama görevi; sesli konuşma kaydı ya da otomatik telaffuz puanı içermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Yeni bağlama bağımsız ve tutarlı transfer: 3/3.' : 'Düzeltmeli rota tamamlandı; bağımsız kredi verilmedi.';
      addAction('Inspect a welcome message model', 'start-model-visitor-welcome-message');
      return;
    }
    if (state.stage === 'speaking-expression-model-ready') {
      showModel('<div class="school-notice-preview"><strong>WELCOME TEAM · MODEL CARD</strong><div class="notice-scan-lines"><span>OPEN <b>Hello, new students!</b></span><span>HELP <b>We can show you the library.</b></span><span>MEET <b>Classroom door · 10:00 · bring a map</b></span></div></div><span>Örnek mesajı incele. Bu modelde selamlama, yardım amacı ve duyuruyla desteklenen buluşma ayrıntısını bulacaksın. Sesli tekrar istenmiyor.</span>');
      prompt.textContent = 'Model kartını incele ve parçalarının ne işe yaradığını keşfet.';
      addAction('Inspect the welcome model', 'inspect-visitor-welcome-message-model');
      return;
    }
    if (state.stage === 'speaking-expression-model-audience') {
      showModel('<div class="school-notice-preview"><strong>MODEL · WHO?</strong><div class="notice-scan-lines"><span>OPENING <b>Hello, new students!</b></span><span>HELP <b>We can show you the library.</b></span></div></div><span>Mesajın açılışındaki selamlama kime sesleniyor?</span>');
      prompt.textContent = 'Modelin dinleyicisi kim?';
      addAction('New students.', 'choose-new-students-as-audience'); addAction('The lunch team.', 'choose-lunch-team-as-audience');
      return;
    }
    if (state.stage === 'speaking-expression-model-purpose') {
      showModel('<div class="school-notice-preview"><strong>MODEL · WHY?</strong><div class="notice-scan-lines"><span>HELP <b>We can show you the library.</b></span><span>MEET <b>Bring a map</b></span></div></div><span>Yardım cümlesi yeni öğrenciler için hangi amacı taşıyor?</span>');
      prompt.textContent = 'Model mesajın amacı ne?';
      addAction('Guide the new students to the library.', 'choose-guide-new-students-purpose'); addAction('Prepare for the assembly.', 'choose-assembly-preparation-purpose-model');
      return;
    }
    if (state.stage === 'speaking-expression-model-detail') {
      showModel('<div class="school-notice-preview"><strong>MODEL · EVIDENCE DETAIL</strong><div class="notice-scan-lines"><span>NOTICE <b>Classroom door · 10:00</b></span><span>BRING <b>A school map</b></span></div></div><span>İyi bir örnek, duyurudaki yer ve zamanı korur. Hangi buluşma ayrıntısı kaynakla eşleşiyor?</span>');
      prompt.textContent = 'Model mesajda hangi destekli ayrıntı yer almalı?';
      addAction('Meet by the classroom door at 10:00 with a map.', 'choose-class-door-map-detail'); addAction('Meet the flag team in the hall at 8:30.', 'choose-flag-team-detail-model');
      return;
    }
    if (state.stage === 'speaking-expression-model-complete') {
      showModel('<div class="school-notice-preview"><strong>WELCOME MESSAGE MODEL</strong><div class="notice-scan-lines"><span>WHO <b>New students</b></span><span>WHY <b>Guide them to the library</b></span><span>DETAIL <b>Classroom door · 10:00 · map</b></span></div></div><span>Örnek mesajın dinleyicisini, amacını ve kaynakla desteklenen ayrıntısını buldun. Bu model çalışması sözlü performansı ölçmez ve bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Model parçaları kaynakla tutarlı.' : 'Düzeltmeli model rotası tamamlandı; bağımsız puan yok.';
      addAction('Try a guided quiet-entry plan', 'start-guided-quiet-entry-message');
      return;
    }
    if (state.stage === 'speaking-expression-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>QUIET READING · MODEL</strong><div class="notice-scan-lines"><span>OPEN <b>Hello, readers.</b></span><span>HELP <b>Please wait for the helper.</b></span><span>PLACE <b>By the library door · 8:40</b></span></div></div><span>Rehberli görev: modeli sınıfın sessiz giriş durumuna uyarla. Önce örnek kartı kullanabilirsin; konuşma kaydı yapılmaz.</span>');
      prompt.textContent = 'Sessiz okuma grubuna uygun model mesajını birlikte düzenle.';
      addAction('Inspect the quiet-entry model', 'inspect-s2-quiet-entry-model-card');
      return;
    }
    if (state.stage === 'speaking-expression-guided-audience') {
      showModel('<div class="school-notice-preview"><strong>GUIDED MODEL · WHO?</strong><div class="notice-scan-lines"><span>READERS <b>Group 2</b></span><span>HELPER <b>At the library door</b></span></div></div><span>Örnekte “Hello, readers” ifadesi grup 2’ye sesleniyor. Hangi seçenek aynı dinleyiciye uyar?</span>');
      prompt.textContent = 'Bu mesajı kimler almalı?';
      addAction('The reading group.', 'choose-reading-group-audience'); addAction('The public visitors.', 'choose-visitors-audience-guided');
      return;
    }
    if (state.stage === 'speaking-expression-guided-purpose') {
      showModel('<div class="school-notice-preview"><strong>GUIDED MODEL · WHY?</strong><div class="notice-scan-lines"><span>READERS <b>Group 2</b></span><span>MODEL <b>Please wait for the helper.</b></span></div></div><span>Modelde yardım cümlesi, grubun sessizce ve sırasıyla içeri girmesine yarıyor.</span>');
      prompt.textContent = 'Mesajın amacı sessiz girişle nasıl eşleşiyor?';
      addAction('Help the reading group enter quietly.', 'choose-model-supported-quiet-entry-purpose'); addAction('Prepare the school assembly.', 'choose-assembly-purpose-guided-s2');
      return;
    }
    if (state.stage === 'speaking-expression-guided-detail') {
      showModel('<div class="school-notice-preview"><strong>GUIDED MODEL · PLACE & TIME</strong><div class="notice-scan-lines"><span>NOTICE <b>Library door · 8:40</b></span><span>SEQUENCE <b>Wait for the helper</b></span></div></div><span>Yer, saat ve bekleme adımı modeldeki gibi duyuruyla eşleşmeli.</span>');
      prompt.textContent = 'Hangi ayrıntı duyuru ve sessiz giriş amacıyla uyuşur?';
      addAction('Wait by the library door at 8:40 for the helper.', 'choose-wait-by-door-detail'); addAction('Set up flags in the hall at 8:30.', 'choose-flag-setup-detail-guided');
      return;
    }
    if (state.stage === 'speaking-expression-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>QUIET-ENTRY MESSAGE PLAN</strong><div class="notice-scan-lines"><span>WHO <b>Reading group 2</b></span><span>WHY <b>Enter quietly</b></span><span>DETAIL <b>Library door · 8:40 · wait for helper</b></span></div></div><span>Örnek mesajı yeni sessiz giriş durumuna uyarladın. Bu rehberli alıştırma sözlü performans kanıtı değildir ve bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Rehberli mesaj planı duyuruyla tutarlı.' : 'Düzeltmeli rehberli rota tamamlandı; bağımsız puan yok.';
      addAction('Try an independent assembly message plan', 'start-independent-assembly-message-transfer');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY NOTICE · MODEL HIDDEN</strong><div class="notice-scan-lines"><span>EVENT <b>School assembly</b></span><span>TEAM <b>Class helpers</b></span><span>WHEN <b>8:30 · Main hall</b></span><span>BRING <b>Class flag · chairs</b></span></div></div><span>Örnek mesaj gizli. Bu yeni görevde sınıf yardımcıları için uygun bir mesaj planı kur ve her ayrıntıyı duyuruyla kontrol et.</span>');
      prompt.textContent = 'Tören duyurusundan bağımsız bir yardımcı mesajı planla.';
      addAction('Inspect the new assembly notice', 'inspect-new-assembly-transfer-notice');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-audience') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHO?</strong><div class="notice-scan-lines"><span>TEAM <b>Class helpers</b></span><span>EVENT <b>School assembly</b></span></div></div><span>Açılış kime seslenmeli? Önceki model kartı görünmüyor.</span>');
      prompt.textContent = 'Bu mesajın dinleyicisi kim?';
      addAction('The class assembly helpers.', 'choose-assembly-helpers-audience'); addAction('The public visitors.', 'choose-visitors-assembly-audience');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-purpose') {
      showModel('<div class="school-notice-preview"><strong>PLAN · WHY?</strong><div class="notice-scan-lines"><span>EVENT <b>School assembly</b></span><span>TEAM <b>Class helpers</b></span></div></div><span>Mesaj, yardımcıların tören öncesi yapacağı işle eşleşmeli.</span>');
      prompt.textContent = 'Mesajın amacı ne olmalı?';
      addAction('Prepare the hall for the assembly.', 'choose-school-assembly-setup-purpose-s2'); addAction('Choose the lunch plan.', 'choose-lunch-plan-purpose');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-detail') {
      showModel('<div class="school-notice-preview"><strong>PLAN · NOTICE EVIDENCE</strong><div class="notice-scan-lines"><span>WHEN <b>8:30</b></span><span>WHERE <b>Main hall</b></span><span>ITEMS <b>Class flag · chairs</b></span></div></div><span>Mesajın önemli ayrıntısını doğrudan duyurudan al.</span>');
      prompt.textContent = 'Hangi ayrıntı tören duyurusuyla eşleşiyor?';
      addAction('Meet in the main hall at 8:30 with the flag and chairs.', 'choose-hall-830-flag-detail'); addAction('Meet in the library at 10:00.', 'choose-library-10-detail-transfer');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-closing') {
      showModel('<div class="school-notice-preview"><strong>PLAN · HELPFUL REQUEST</strong><div class="notice-scan-lines"><span>WHO <b>Class helpers</b></span><span>WHY <b>Prepare the hall</b></span><span>DETAIL <b>Flag and chairs · 8:30</b></span></div></div><span>Son cümle ekipten tören hazırlığına uygun bir yardım istemeli.</span>');
      prompt.textContent = 'Hangi istek aynı mesajı tamamlar?';
      addAction('Please bring a chair and help with the flag.', 'choose-chair-helper-closing'); addAction('Show the new students the library.', 'choose-library-helper-closing');
      return;
    }
    if (state.stage === 'speaking-expression-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY HELPER MESSAGE PLAN</strong><div class="notice-scan-lines"><span>WHO <b>Class helpers</b></span><span>WHY <b>Prepare the hall</b></span><span>WHEN & WHERE <b>Main hall · 8:30</b></span><span>REQUEST <b>Bring a chair and help with the flag</b></span></div></div><span>Örnek gizliyken yeni tören görevine uygun mesaj planı kurdun. Bu yazılı transfer görevi sözlü performansı ölçmez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız transfer tamamlandı: 4/4.' : 'Düzeltmeli rota tamamlandı; bağımsız kredi verilmedi.';
      addAction('Inspect an assembly message model', 'start-model-assembly-message-layout');
      return;
    }
    if (state.stage === 'speaking-content-model-ready') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY MESSAGE MODEL</strong><div class="notice-scan-lines"><span>FORM <b>Helper note</b></span><span>ORDER <b>Greeting → purpose → event detail</b></span><span>SUPPORT <b>Flag + chair picture cards</b></span></div></div><span>Bir tören yardımcı notu modeli: kısa bir form kullanır, fikirleri okuyucuya uygun sıraya koyar ve işi açıklayan görseller ekler.</span>');
      prompt.textContent = 'Modeli incele; form, fikir sırası ve destek kartlarını bul.';
      addAction('Inspect the assembly message model', 'inspect-assembly-message-layout-model');
      return;
    }
    if (state.stage === 'speaking-content-model-format') {
      showModel('<div class="school-notice-preview"><strong>MODEL · FORM</strong><div class="notice-scan-lines"><span>READER <b>Class helpers</b></span><span>EVENT <b>School assembly setup</b></span></div></div><span>Bir yardımcı ekibine kısa hazırlık bilgisi aktarılacak. Hangi örnek form bu işe uyar?</span>');
      prompt.textContent = 'İşlevine uygun mesaj formunu seç.';
      addAction('A short helper note.', 'choose-helper-note-message-format'); addAction('A lunch menu.', 'choose-lunch-menu-message-format');
      return;
    }
    if (state.stage === 'speaking-content-model-order') {
      showModel('<div class="school-notice-preview"><strong>MODEL · IDEA ORDER</strong><div class="notice-scan-lines"><span>A <b>Greeting for the helpers</b></span><span>B <b>Purpose: prepare the hall</b></span><span>C <b>8:30 · flag and chairs</b></span></div></div><span>Okuyucu önce kime seslenildiğini, sonra amacı, ardından desteklenen ayrıntıyı görmeli.</span>');
      prompt.textContent = 'Hangi fikir sırası mesajı anlaşılır kılar?';
      addAction('Greeting → purpose → supported detail.', 'choose-coherent-assembly-message-order'); addAction('Supported detail → greeting → purpose.', 'choose-reversed-assembly-message-order');
      return;
    }
    if (state.stage === 'speaking-content-model-support') {
      showModel('<div class="school-notice-preview"><strong>MODEL · VISUAL SUPPORT</strong><div class="notice-scan-lines"><span>MESSAGE <b>Set up the main hall</b></span><span>ITEMS <b>Class flag · chairs</b></span></div></div><span>Görsel destek mesajdaki işi ve gerekli eşyaları daha kolay fark ettirmeli.</span>');
      prompt.textContent = 'Hangi kartlar tören hazırlığını destekler?';
      addAction('A class flag and a chair.', 'choose-flag-chair-support-card'); addAction('A lunch chart.', 'choose-lunch-chart-support-card');
      return;
    }
    if (state.stage === 'speaking-content-model-complete') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY HELPER NOTE MODEL</strong><div class="notice-scan-lines"><span>FORM <b>Short helper note</b></span><span>ORDER <b>Greeting → purpose → detail</b></span><span>VISUALS <b>Flag + chair</b></span></div></div><span>Mesaj formunu, anlaşılır fikir sırasını ve uygun destek kartlarını belirledin. Bu model görevi sözlü sunum kanıtı değildir; bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Model mesaj ve görsel desteği tutarlı.' : 'Düzeltmeli model rotası tamamlandı; bağımsız puan yok.';
      addAction('Try a guided visitor route message', 'start-guided-visitor-route-message');
      return;
    }
    if (state.stage === 'speaking-content-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>VISITOR ROUTE · MODEL CARD</strong><div class="notice-scan-lines"><span>OPEN <b>Welcome to our school!</b></span><span>ROUTE <b>Entrance → library</b></span><span>SUPPORT <b>School map with arrows</b></span></div></div><span>Rehberli yeni görev: modeli bir ziyaretçinin girişten kütüphaneye gidişine uyarla. Örnek kart bu görev boyunca görünür.</span>');
      prompt.textContent = 'Ziyaretçi için açık ve takip edilebilir bir yön mesajı hazırla.';
      addAction('Inspect the visitor route model', 'inspect-visitor-route-message-model-s3');
      return;
    }
    if (state.stage === 'speaking-content-guided-format') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · MESSAGE FORM</strong><div class="notice-scan-lines"><span>READER <b>School visitor</b></span><span>NEEDS <b>Find the library</b></span></div></div><span>Ziyaretçinin yolu bulmasına hangi kısa mesaj formu yardım eder?</span>');
      prompt.textContent = 'Ziyaretçiye uygun mesaj formunu seç.';
      addAction('A visitor route note.', 'choose-visitor-route-note-format'); addAction('A lunch invitation.', 'choose-lunch-invite-format-s3');
      return;
    }
    if (state.stage === 'speaking-content-guided-order') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · ROUTE ORDER</strong><div class="notice-scan-lines"><span>START <b>Main entrance</b></span><span>TURN <b>Follow the blue arrows</b></span><span>DESTINATION <b>Library</b></span></div></div><span>Önce ziyaretçiyi karşıla, sonra yön bilgisini ver ve hedef yeri adlandır.</span>');
      prompt.textContent = 'Hangi sıra yolu izlemeyi kolaylaştırır?';
      addAction('Welcome → follow arrows → library.', 'choose-welcome-route-library-order'); addAction('Library → welcome → entrance.', 'choose-library-welcome-route-order');
      return;
    }
    if (state.stage === 'speaking-content-guided-support') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · VISUAL SUPPORT</strong><div class="notice-scan-lines"><span>ROUTE <b>Main entrance → library</b></span><span>CLUE <b>Blue arrows</b></span></div></div><span>Hangi görsel yönü takip etmeyi kolaylaştırır?</span>');
      prompt.textContent = 'Mesajı hangi görsel destekler?';
      addAction('A school map with blue arrows.', 'choose-map-arrow-support'); addAction('A flag and a chair.', 'choose-flag-chair-support-guided');
      return;
    }
    if (state.stage === 'speaking-content-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>VISITOR ROUTE MESSAGE PLAN</strong><div class="notice-scan-lines"><span>FORM <b>Visitor route note</b></span><span>ORDER <b>Welcome → arrows → library</b></span><span>SUPPORT <b>Map with blue arrows</b></span></div></div><span>Örnekten yararlanarak ziyaretçi mesajını düzenledin. Bu rehberli plan sözlü performans kanıtı değildir ve bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Rehberli yön mesajı ve harita desteği tutarlı.' : 'Düzeltmeli rehberli rota tamamlandı; bağımsız puan yok.';
      addAction('Try an independent Republic Day message plan', 'start-independent-republic-day-message-plan');
      return;
    }
    if (state.stage === 'speaking-content-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY NOTICE · MODEL HIDDEN</strong><div class="notice-scan-lines"><span>EVENT <b>Republic Day preparation</b></span><span>PLACE <b>School entrance display board</b></span><span>SUPPORT <b>Flags · 10:00 · class helpers</b></span></div></div><span>Örnek model gizli. Yeni duyurudan hareketle yardımcılar için kısa mesaj planı ve uygun görsel destek oluştur.</span>');
      prompt.textContent = 'Cumhuriyet Bayramı hazırlık duyurusunu incele.';
      addAction('Inspect the Republic Day notice', 'inspect-republic-day-message-notice-s3');
      return;
    }
    if (state.stage === 'speaking-content-transfer-form') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · MESSAGE FORM</strong><div class="notice-scan-lines"><span>READER <b>Class helpers</b></span><span>EVENT <b>Prepare entrance display</b></span></div></div><span>Yeni görev için hangi mesaj formu okuyucuya etkinliği ve hazırlık işini aktarır?</span>');
      prompt.textContent = 'Bağımsız mesaj için uygun formu seç.';
      addAction('A short celebration helper note.', 'choose-celebration-note-form'); addAction('A library visit schedule.', 'choose-library-visit-form');
      return;
    }
    if (state.stage === 'speaking-content-transfer-order') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · IDEA ORDER</strong><div class="notice-scan-lines"><span>OPEN <b>Greeting for helpers</b></span><span>WHY <b>Prepare the display</b></span><span>DETAIL <b>Entrance board · 10:00 · flags</b></span></div></div><span>Okuyucuya önce seslen, hazırlık amacını ver ve duyurudaki ayrıntıyı ekle.</span>');
      prompt.textContent = 'Hangi sıra Cumhuriyet Bayramı hazırlığını anlaşılır anlatır?';
      addAction('Greeting → prepare the display → supported time and place.', 'choose-greeting-event-evidence-order'); addAction('Time and place → greeting → purpose.', 'choose-evidence-greeting-event-order');
      return;
    }
    if (state.stage === 'speaking-content-transfer-support') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · VISUAL SUPPORT</strong><div class="notice-scan-lines"><span>PLACE <b>Entrance display board</b></span><span>ITEM <b>Republic Day flags</b></span></div></div><span>Bağımsız seçtiğin destek görseli etkinliği ve hazırlık yerini açıklamalı.</span>');
      prompt.textContent = 'Hangi görsel duyurudaki hazırlığı destekler?';
      addAction('Republic Day flags by the entrance display.', 'choose-flag-entrance-support'); addAction('Books on the library shelf.', 'choose-bookshelf-support');
      return;
    }
    if (state.stage === 'speaking-content-transfer-closing') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · HELPFUL CLOSING</strong><div class="notice-scan-lines"><span>WHO <b>Class helpers</b></span><span>WHY <b>Prepare the display</b></span><span>WHEN <b>10:00</b></span></div></div><span>Kapanış, aynı hazırlık amacıyla tutarlı bir yardım önermeli.</span>');
      prompt.textContent = 'Mesajı hangi kapanış tamamlar?';
      addAction('Can you help set up the flags?', 'choose-offer-help-closing'); addAction('Let’s choose the lunch menu.', 'choose-lunch-help-closing');
      return;
    }
    if (state.stage === 'speaking-content-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY HELPER PLAN</strong><div class="notice-scan-lines"><span>FORM <b>Celebration helper note</b></span><span>ORDER <b>Greeting → purpose → supported detail</b></span><span>VISUAL <b>Flags by entrance display</b></span><span>CLOSING <b>Can you help set up the flags?</b></span></div></div><span>Model gizliyken yeni kutlama hazırlığına uygun mesaj ve görsel desteği oluşturdun. Bu bağımsız yazılı planlama görevi sözlü performansı ölçmez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız transfer tamamlandı: 4/4.' : 'Düzeltmeli rota tamamlandı; bağımsız kredi verilmedi.';
      addAction('Explore a modeled Republic Day message', 'start-republic-day-message-model-s4');
      return;
    }
    if (state.stage === 'speaking-content-s4-model-ready') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY · MESSAGE MODEL</strong><div class="notice-scan-lines"><span>CLUE <b>Flags beside the entrance display</b></span><span>HELPERS <b>Class team · 10:00</b></span><span>MODEL <b>Greet → say the setup purpose → give the supported detail</b></span></div></div><span>Örnek mesajda kanıtın nasıl kullanıldığını incele. Bu model yalnızca düşünme yolunu gösterir; sen de her seçimi yapacaksın.</span>');
      prompt.textContent = 'Model kanıtını incele ve hazırlık mesajını kur.';
      addAction('Inspect the Republic Day model clue', 'inspect-republic-day-preparation-model-s4');
      return;
    }
    if (state.stage === 'speaking-content-s4-model-form') {
      showModel('<div class="school-notice-preview"><strong>MODEL · MESSAGE FORM</strong><div class="notice-scan-lines"><span>READER <b>Class helpers</b></span><span>JOB <b>Prepare the entrance display</b></span></div></div><span>Yardımcıların belirli bir işi ve kanıtı görmesi gerekiyor. Hangi kısa içerik biçimi bu amaca hizmet eder?</span>');
      prompt.textContent = 'Kanıta ve okuyucuya uyan içerik biçimini seç.';
      addAction('A short helper message.', 'choose-helper-note-form-s4'); addAction('A weekly class schedule.', 'choose-class-schedule-form-s4');
      return;
    }
    if (state.stage === 'speaking-content-s4-model-order') {
      showModel('<div class="school-notice-preview"><strong>MODEL · BUILD CLEAR CONTENT</strong><div class="notice-scan-lines"><span>1 <b>Hello, class helpers.</b></span><span>2 <b>Please prepare the entrance display.</b></span><span>3 <b>Put the flags beside the board at 10:00.</b></span></div></div><span>Model, kime seslendiğini, yapılacak işi ve duyurudaki destekli ayrıntıyı anlaşılır biçimde bir araya getiriyor.</span>');
      prompt.textContent = 'Hangi içerik sırası işi ve kanıtı açıkça birleştirir?';
      addAction('Greeting → setup purpose → supported time and place.', 'choose-clear-helper-message-order-s4'); addAction('Time and place → unrelated lunch plan → greeting.', 'choose-unsupported-helper-message-order-s4');
      return;
    }
    if (state.stage === 'speaking-content-s4-model-support') {
      showModel('<div class="school-notice-preview"><strong>MODEL · CHECK THE EVIDENCE</strong><div class="notice-scan-lines"><span>MESSAGE <b>Prepare the entrance display</b></span><span>VISIBLE CLUE <b>Flags beside the board · 10:00</b></span></div></div><span>Görsel kanıt, hazırlığın yerini ve gereken eşyayı doğrulamalı. Model örneğini kullanarak doğru kanıtı seç.</span>');
      prompt.textContent = 'Hangi kanıt, oluşturduğun mesajı destekliyor?';
      addAction('Flags beside the entrance display.', 'choose-flag-setup-evidence-s4'); addAction('A lunch chart in the cafeteria.', 'choose-lunch-chart-evidence-s4');
      return;
    }
    if (state.stage === 'speaking-content-s4-model-complete') {
      showModel('<div class="school-notice-preview"><strong>MODEL MESSAGE · REPUBLIC DAY</strong><div class="notice-scan-lines"><span>FORM <b>Short helper message</b></span><span>CONTENT <b>Greeting → setup purpose → evidence-backed detail</b></span><span>CLUE <b>Flags by the entrance board at 10:00</b></span></div></div><span>Mesajı oluşturan parçaları ve hangi kanıtın ayrıntıyı desteklediğini buldun. Bu model adımı bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Model içeriği ve kanıt eşleşmesi tamam.' : 'Düzeltmeli model rotası tamamlandı; bağımsız puan yok.';
      return;
    }

    showModel('<span class="lesson-model-icon">✨</span><span>Öğrenme adımı tamamlandı.</span>');
    prompt.textContent = 'Bir sonraki seviye yeni bir okul bağlamında bağımsız uygulama yaptıracak.';
  }

  const originalOnUse = deskLamp.onUse;
  let observed = false;
  deskLamp.onUse = function (...args) {
    const result = originalOnUse.apply(this, args);
    if (!observed && academy.api.state().stage === 'find-lamp') observed = academy.api.step('use-desk-lamp');
    return result;
  };
  // Keep the similar bedside fixture from looking like a valid answer to the
  // first task. It may be used again once the desk-lamp step is complete.
  const bedsideLamp = ctx.interactables.find((item) => item.id === 'bedLamp');
  if (bedsideLamp && typeof bedsideLamp.onUse === 'function') {
    const originalBedsideUse = bedsideLamp.onUse;
    bedsideLamp.onUse = function (...args) {
      if (academy.api.state().stage === 'find-lamp') {
        ctx.toast?.('Use the desk lamp for this task.');
        return;
      }
      return originalBedsideUse.apply(this, args);
    };
  }
  academy.api.renderLearning = render;
  academy.api.onLearningRender = render;
  academy.renderLearning = render;
  return true;
}
