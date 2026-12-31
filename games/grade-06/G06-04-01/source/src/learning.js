import { CHOICES } from './choices.js';
import { SPOKEN } from './spoken.js';

// First MEB-mapped prototype: connect familiar school knowledge to visual clues.
// This is the preparation/model stage; it does not claim independent mastery.
export function installLearning(ctx, academy) {
  const deskLamp = ctx.interactables.find((item) => item.id === 'deskLamp');
  if (!deskLamp || typeof deskLamp.onUse !== 'function' || !academy?.api) return false;
  ctx.academy = academy;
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
  const openingCue = document.getElementById('ga-opening-cue');
  const worldFirstCue = document.createElement('div');
  worldFirstCue.className = 'world-first-cue';
  worldFirstCue.hidden = true;
  worldFirstCue.setAttribute('role', 'status');
  worldView.append(worldFirstCue);
  worldFirstCue.addEventListener('click', () => {
    if (academy.api.state().stage === 'find-lamp') deskLamp.onUse?.(ctx);
  });
  worldFirstCue.addEventListener('keydown', (event) => {
    if (academy.api.state().stage !== 'find-lamp' || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    deskLamp.onUse?.(ctx);
  });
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
  const classroomRequestAudio = new Audio('assets/audio/classroom-supply-request.mp3');
  const artRequestAudio = new Audio('assets/audio/art-club-supply-request.mp3');
  classroomRequestAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'school-courier-guided-request-playing') academy.api.step('classroom-supply-request-heard');
  });
  artRequestAudio.addEventListener('ended', () => {
    if (academy.api.state().stage === 'school-courier-transfer-request-playing') academy.api.step('art-club-supply-request-heard');
  });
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
    if (academy.api.state().stage === 'permission-request-question-playing') academy.api.step('permission-question-intonation-model-heard');
  });
  positiveStatementAudio.addEventListener('ended', () => {
    const stage = academy.api.state().stage;
    if (stage === 'permission-request-playing') academy.api.step('permission-request-model-heard');
    else if (stage === 'statement-intonation-playing') academy.api.step('positive-statement-model-heard');
    else if (stage === 'statement-intonation-repeat-1-playing') academy.api.step('positive-statement-repeat-1-heard');
    else if (stage === 'statement-intonation-repeat-2-playing') academy.api.step('positive-statement-repeat-2-heard');
    else if (stage === 'statement-intonation-repeat-3-playing') academy.api.step('positive-statement-repeat-3-heard');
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
    positiveStatementAudio.currentTime = 0;
    positiveStatementAudio.play()?.catch?.(() => { prompt.textContent = 'Audio could not play. Tap replay.'; });
  };
  ctx.lessonPlayPermissionQuestion = () => {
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
  let schoolReflectionGuidedDraft = '';
  let schoolReflectionTransferDraft = '';
  let sequenceOptions = [];
  let sequenceBuildQueued = false;
  const meaningPredictionClues = new Set();
  const meaningCompareClues = new Set();
  let meaningFeedbackStage = '';
  const responsibilityEvidenceClues = new Set();
  const reflectionEvidenceClues = new Set();
  const quietEntryEvidenceClues = new Set();
  const visitorGuideEvidenceClues = new Set();
  ctx.onMeaningClueTap = (clue) => {
    const stage = academy.api.state().stage;
    if (stage === 'listening-meaning-prediction') {
      meaningPredictionClues.add(clue);
      ctx.setMeaningClueSelection?.([...meaningPredictionClues]);
      const ready = meaningPredictionClues.has('flag') && meaningPredictionClues.has('choir');
      choices.querySelectorAll('[data-ga-action^="predict-meaning-"]').forEach((button) => { button.disabled = !ready; });
      prompt.textContent = ready
        ? 'İki ipucunu da inceledin: bayrak kurdeleleri ve koro notası. Şimdi hangi okul bağlamını desteklediklerini seç.'
        : 'Bir görsel ipucunu buldun. Tahminini açmak için tahtadaki diğer ipucunu da incele.';
      return;
    }
    const action = stage === 'listening-meaning-classify-flag'
      ? clue === 'flag' ? 'classify-meaning-flag-team' : 'classify-meaning-library-group'
      : stage === 'listening-meaning-classify-anthem'
        ? clue === 'choir' ? 'classify-meaning-national-anthem' : 'classify-meaning-lunch-tray'
        : null;
    if (action) {
      const expected = stage === 'listening-meaning-classify-flag' ? 'classify-meaning-flag-team' : 'classify-meaning-national-anthem';
      if (action !== expected) meaningFeedbackStage = stage;
      academy.api.step(action);
      return;
    }
    if (stage !== 'listening-meaning-compare') return;
    meaningCompareClues.add(clue);
    if (meaningCompareClues.size === 2) academy.api.step('compare-meaning-celebration-clues');
    else prompt.textContent = 'Bir kanıtı buldun. Şimdi diğer görsel kanıtı da seç; birlikte aynı okul olayını anlatıp anlatmadıklarını karşılaştır.';
  };
  ctx.onSchoolMapSiteTap = (site) => {
    const stage = academy.api.state().stage;
    const correctSite = stage === 'school-description-library' ? 'hall-back'
      : stage === 'school-description-garden' ? 'east-entry'
        : stage === 'school-description-science' ? 'library-side' : null;
    if (!correctSite) return;
    const action = site === correctSite
      ? stage === 'school-description-library' ? 'place-library-on-school-map'
        : stage === 'school-description-garden' ? 'place-garden-on-school-map' : 'place-science-room-on-school-map'
      : stage === 'school-description-library' ? 'place-playground-on-school-map'
        : stage === 'school-description-garden' ? 'place-lunch-room-on-school-map' : 'place-hall-on-school-map';
    const advanced = academy.api.step(action);
    if (advanced && site === correctSite) ctx.setSchoolDescriptionPlacement?.(stage === 'school-description-library' ? 'library' : stage === 'school-description-garden' ? 'garden' : 'science-room');
  };
  ctx.onSchoolActivityCardTap = (action) => {
    const legal = academy.api.legalActions?.() || [];
    if (legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onSchoolRulesCardTap = (action) => {
    const legal = academy.api.legalActions?.() || [];
    if (legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onSchoolDutyCardTap = (action) => {
    const legal = academy.api.legalActions?.() || [];
    if (legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onClassroomObjectTap = (objectId) => {
    const action = ({ board: 'find-classroom-board', window: 'find-classroom-window', bookcase: 'find-classroom-bookcase', desk: 'find-classroom-teacher-desk' })[objectId];
    const legal = academy.api.legalActions?.() || [];
    if (action && legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onClassroomLayoutTap = (action) => {
    const legal = academy.api.legalActions?.() || [];
    if (action && legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onSchoolGroupWorkTap = (action) => {
    const legal = academy.api.legalActions?.() || [];
    if (action && legal.some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onSchoolCourierTap = (object) => {
    const stage = academy.api.state().stage;
    const transfer = stage.startsWith('school-courier-transfer-');
    const action = stage.endsWith('-pickup')
      ? (transfer ? (object === 'paper' ? 'collect-requested-paper-crate' : 'collect-wrong-book-crate') : (object === 'books' ? 'collect-requested-book-crate' : 'collect-wrong-folder-crate'))
      : stage.endsWith('-deliver')
        ? (transfer ? (object === 'art' ? 'deliver-paper-crate-to-art-table' : 'deliver-paper-crate-to-reading-table') : (object === 'reading' ? 'deliver-book-crate-to-reading-table' : 'deliver-book-crate-to-art-table'))
        : null;
    if (action && (academy.api.legalActions?.() || []).some((item) => item.id === action)) academy.api.step(action);
  };
  ctx.onSchoolReflectionTap = (kind) => {
    const stage = academy.api.state().stage;
    const transfer = stage.startsWith('school-reflection-transfer-');
    const action = kind === 'diary'
      ? (transfer ? 'open-new-peer-study-diary' : stage === 'school-reflection-ready' ? 'open-peer-study-diary' : null)
      : kind === 'evidence-correct'
        ? (transfer ? 'pin-new-diary-evidence' : 'pin-diary-evidence-guided')
        : kind === 'evidence-other'
          ? (transfer ? 'pin-unrelated-new-diary-detail' : 'pin-unrelated-diary-detail-guided')
          : kind === 'board'
            ? (transfer ? 'pin-new-reflection-to-class-board' : 'pin-revised-reflection-to-class-board')
            : null;
    if (action && (academy.api.legalActions?.() || []).some((item) => item.id === action)) academy.api.step(action);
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
    if (stage === 'grammar-guided-ready' && clue === 'role-guide') {
      academy.api.step('inspect-one-guide-at-the-door-scene');
      return;
    }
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
  const visitorRevisionWorldStages = new Map([
    ['inspect-visitor-guide-draft-checklist', 'writing-revision-guided-ready'],
    ['choose-library-before-hall-mismatch', 'writing-revision-guided-mismatch'],
    ['choose-welcome-wording-mismatch', 'writing-revision-guided-mismatch'],
    ['revise-route-to-hall-first', 'writing-revision-guided-change'],
    ['keep-library-first-route', 'writing-revision-guided-change'],
    ['choose-checklist-evidence-reason', 'writing-revision-guided-reason'],
    ['choose-guess-reason-for-visitor-route', 'writing-revision-guided-reason'],
  ]);
  ctx.onVisitorRevisionTap = (action) => {
    const correct = new Set(['inspect-visitor-guide-draft-checklist', 'choose-library-before-hall-mismatch', 'revise-route-to-hall-first', 'choose-checklist-evidence-reason']);
    if (visitorRevisionWorldStages.get(action) !== academy.api.state().stage) return;
    academy.api.step(action);
    ctx.setVisitorRevisionFeedback?.(action, correct.has(action));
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
    const stage = academy.api.state().stage;
    if (stage === 'permission-request-statement-contour') {
      if (action === 'choose-falling-positive-statement-contour') academy.api.step('permission-model-statement-falling-contour');
      else if (action === 'choose-rising-question-contour') academy.api.step('permission-model-statement-rising-contour');
      return;
    }
    if (stage === 'permission-request-question-contour') {
      if (action === 'choose-rising-question-contour') academy.api.step('permission-model-question-rising-contour');
      else if (action === 'choose-falling-positive-statement-contour') academy.api.step('permission-model-question-falling-contour');
      return;
    }
    if (!statementIntonationActions.has(action) || (stage !== 'statement-intonation-contour' && stage !== 'statement-intonation-match')) return;
    academy.api.step(action);
  };
  const dutySentenceWorldStages = new Map([
    ['choose-a-class-leader-subject', 'duty-sentence-subject'], ['duty-subject-assembly-hall', 'duty-sentence-subject'],
    ['choose-present-simple-helps-verb', 'duty-sentence-verb'], ['duty-verb-help', 'duty-sentence-verb'],
    ['choose-class-assembly-purpose', 'duty-sentence-purpose'], ['duty-purpose-lunch-trays', 'duty-sentence-purpose'],
    ['choose-falling-class-leader-statement-contour', 'duty-sentence-contour'], ['duty-contour-rising-question', 'duty-sentence-contour'],
  ]);
  ctx.onDutySentenceCardTap = (action) => {
    if (dutySentenceWorldStages.get(action) !== academy.api.state().stage) return;
    academy.api.step(action);
  };
  const readingNoticeWorldStages = new Map([
    ['inspect-school-notice-clues', 'reading-notice-ready'],
    ['connect-flag-and-gathering-clues', 'reading-notice-clues'],
    ['connect-books-and-quiet-reading-clues', 'reading-notice-clues'],
    ['connect-trays-and-lunch-clues', 'reading-notice-clues'],
    ['predict-national-day-assembly-purpose', 'reading-notice-purpose'],
    ['predict-library-return-purpose', 'reading-notice-purpose'],
    ['predict-lunch-service-purpose', 'reading-notice-purpose'],
    ['inspect-helper-route-notice', 'reading-role-ready'],
    ['connect-helper-badge-and-route-arrow', 'reading-role-clues'],
    ['connect-helper-badge-and-library-books', 'reading-role-clues'],
    ['connect-helper-badge-and-lunch-trays', 'reading-role-clues'],
    ['predict-helper-guides-group-to-assembly', 'reading-role-prediction'],
    ['predict-helper-returns-books', 'reading-role-prediction'],
    ['predict-helper-prepares-lunch', 'reading-role-prediction'],
    ['inspect-new-student-welcome-notice', 'reading-transfer-ready'],
    ['connect-welcome-badge-and-school-map', 'reading-transfer-clues'],
    ['connect-welcome-badge-and-library-books', 'reading-transfer-clues'],
    ['connect-welcome-badge-and-lunch-trays', 'reading-transfer-clues'],
    ['predict-leader-guides-new-student-to-class', 'reading-transfer-prediction'],
    ['predict-new-student-returns-library-books', 'reading-transfer-prediction'],
    ['predict-new-student-prepares-lunch', 'reading-transfer-prediction'],
    ['choose-map-and-name-label-as-evidence', 'reading-transfer-evidence'],
    ['choose-library-book-as-evidence', 'reading-transfer-evidence'],
    ['choose-lunch-table-as-evidence', 'reading-transfer-evidence'],
    ['inspect-assembly-helper-notice', 'reading-skim-model-ready'],
    ['identify-assembly-helper-notice-topic', 'reading-skim-model-purpose'],
    ['identify-library-notice-topic', 'reading-skim-model-purpose'],
    ['identify-lunch-notice-topic', 'reading-skim-model-purpose'],
    ['inspect-quiet-entry-card', 'reading-scan-guided-ready'],
    ['find-quiet-entry-action', 'reading-scan-guided-action'],
    ['select-role-as-action', 'reading-scan-guided-action'],
    ['select-classroom-door-as-place', 'reading-scan-guided-place'],
    ['select-assembly-hall-as-place', 'reading-scan-guided-place'],
    ['inspect-national-day-helper-notice', 'reading-detail-ready'],
    ['choose-class-leaders-place-flags-duty', 'reading-detail-duty'],
    ['choose-library-book-duty', 'reading-detail-duty'],
    ['choose-lunch-service-duty', 'reading-detail-duty'],
    ['choose-830-room-6-details', 'reading-detail-time-place'],
    ['choose-900-school-hall-details', 'reading-detail-time-place'],
    ['choose-830-library-details', 'reading-detail-time-place'],
    ['inspect-national-day-prediction-evidence', 'reading-meaning-model-ready'],
    ['confirm-flag-duty-supports-celebration-prediction', 'reading-meaning-model-prediction'],
    ['choose-library-detail-for-celebration', 'reading-meaning-model-prediction'],
    ['classify-place-flags-as-duty-detail', 'reading-meaning-model-classify'],
    ['classify-eight-thirty-as-duty-detail', 'reading-meaning-model-classify'],
    ['inspect-visitor-route-notice', 'reading-relation-guided-ready'],
    ['compare-sign-in-then-guide-order', 'reading-relation-guided-order'],
    ['choose-hall-before-sign-in', 'reading-relation-guided-order'],
    ['infer-student-guide-walks-visitor-to-hall', 'reading-relation-guided-infer'],
    ['infer-student-guide-serves-lunch', 'reading-relation-guided-infer'],
    ['inspect-republic-day-preparation-notice', 'reading-inference-ready'],
    ['infer-hall-is-being-prepared-for-celebration', 'reading-inference-purpose'],
    ['infer-lunch-is-being-prepared', 'reading-inference-purpose'],
    ['choose-paper-flags-by-hall-door-evidence', 'reading-inference-evidence'],
    ['choose-library-books-evidence', 'reading-inference-evidence'],
    ['inspect-fictional-reading-reflection', 'reading-reflection-model-ready'],
    ['identify-heading-strategy-reflection', 'reading-reflection-model-choice'],
    ['choose-content-answer-as-reflection', 'reading-reflection-model-choice'],
    ['inspect-fictional-partner-reflection', 'reading-share-guided-ready'],
    ['inspect-new-celebration-bulletin-notice', 'reading-revision-ready'],
    ['choose-reading-reflection-before-revision', 'reading-revision-reflection'],
    ['skip-reflection-and-revise-by-topic-only', 'reading-revision-reflection'],
    ['revise-bulletin-with-verified-role-and-place', 'reading-revision-product'],
    ['revise-bulletin-with-unverified-time', 'reading-revision-product'],
    ['inspect-guide-word-in-context', 'vocabulary-model-ready'],
    ['classify-guide-as-helpful-school-role', 'vocabulary-model-topic'],
    ['classify-guide-as-place-name', 'vocabulary-model-topic'],
    ['match-guide-word-to-context-meaning', 'vocabulary-model-meaning'],
    ['match-guide-word-to-sound-only', 'vocabulary-model-meaning'],
    ['inspect-class-leader-support-scene', 'vocabulary-guided-ready'],
    ['choose-support-for-helping-a-team', 'vocabulary-guided-word'],
    ['choose-celebrate-for-helping-a-team', 'vocabulary-guided-word'],
    ['match-support-to-helping-a-teammate', 'vocabulary-guided-meaning'],
    ['match-support-to-a-location', 'vocabulary-guided-meaning'],
    ['inspect-celebration-volunteer-scene', 'vocabulary-transfer-ready'],
    ['choose-leads-for-organizing-volunteers', 'vocabulary-transfer-role'],
    ['choose-celebrates-for-organizing-volunteers', 'vocabulary-transfer-role'],
    ['apply-leads-to-new-team-context', 'vocabulary-transfer-application'],
    ['apply-supports-to-new-team-context', 'vocabulary-transfer-application'],
    ['count-first-team-table', 'grammar-model-count-first'],
    ['count-second-team-table', 'grammar-model-count-second'],
    ['count-first-class-poster', 'grammar-transfer-ready'],
    ['count-second-class-poster', 'grammar-transfer-count-2'],
    ['count-third-class-poster', 'grammar-transfer-count-3'],
    ['count-fourth-class-poster', 'grammar-transfer-count-4'],
    ['inspect-republic-day-welcome-note', 'writing-prep-ready'],
    ['choose-new-student-note-audience', 'writing-prep-audience'],
    ['choose-school-leaders-note-audience', 'writing-prep-audience'],
    ['choose-route-to-assembly-purpose', 'writing-prep-purpose'],
    ['choose-lunch-menu-purpose', 'writing-prep-purpose'],
    ['inspect-classroom-helper-note', 'writing-duty-ready'],
    ['choose-show-classroom-duty', 'writing-duty-evidence'],
    ['choose-decorate-notice-duty', 'writing-duty-evidence'],
    ['choose-room-number-detail', 'writing-duty-detail'],
    ['choose-snack-detail', 'writing-duty-detail'],
    ['inspect-class-leader-message-context', 'writing-transfer-ready'],
    ['choose-classmates-as-readers', 'writing-transfer-audience'],
    ['choose-parents-as-readers', 'writing-transfer-audience'],
    ['choose-flag-setup-purpose', 'writing-transfer-purpose'],
    ['choose-lunch-purpose-for-leader-note', 'writing-transfer-purpose'],
    ['choose-hall-and-before-assembly-detail', 'writing-transfer-detail'],
    ['choose-canteen-detail', 'writing-transfer-detail'],
    ['inspect-class-leader-model-card', 'writing-model-ready'],
    ['choose-model-purpose-inform-duties', 'writing-model-purpose'],
    ['choose-model-purpose-lunch-invite', 'writing-model-purpose'],
    ['choose-greeting-before-instruction', 'writing-model-order'],
    ['choose-instruction-before-greeting', 'writing-model-order'],
    ['choose-model-hall-before-assembly', 'writing-model-detail'],
    ['choose-model-canteen-after-lunch', 'writing-model-detail'],
    ['inspect-quiet-entry-model-card', 'writing-guided-model-ready'],
    ['choose-quiet-entry-purpose', 'writing-guided-model-purpose'],
    ['choose-flag-setup-purpose-in-guided-card', 'writing-guided-model-purpose'],
    ['choose-quiet-then-wait-sequence', 'writing-guided-model-order'],
    ['choose-wait-before-entering-sequence', 'writing-guided-model-order'],
    ['choose-corridor-and-room-detail', 'writing-guided-model-detail'],
    ['choose-flag-detail-in-guided-card', 'writing-guided-model-detail'],
    ['inspect-new-assembly-meeting-card', 'writing-model-transfer-ready'],
    ['choose-prepare-for-assembly-purpose', 'writing-model-transfer-purpose'],
    ['choose-quiet-entry-purpose-for-assembly-card', 'writing-model-transfer-purpose'],
    ['choose-greeting-before-meeting-details', 'writing-model-transfer-order'],
    ['choose-details-before-greeting', 'writing-model-transfer-order'],
    ['choose-main-gate-at-830-details', 'writing-model-transfer-detail'],
    ['choose-library-after-school-details', 'writing-model-transfer-detail'],
    ['inspect-assembly-source-card', 'writing-content-ready'],
    ['choose-coordinate-helper-meeting-purpose', 'writing-content-purpose'],
    ['choose-lunch-invite-as-purpose', 'writing-content-purpose'],
    ['choose-main-gate-and-830-outline-facts', 'writing-content-meeting'],
    ['choose-library-and-after-school-outline-facts', 'writing-content-meeting'],
    ['choose-flag-material-for-outline', 'writing-content-material'],
    ['choose-snack-material-for-outline', 'writing-content-material'],
    ['inspect-visitor-route-map', 'writing-guided-content-ready'],
    ['choose-library-as-destination', 'writing-guided-content-destination'],
    ['choose-canteen-as-destination', 'writing-guided-content-destination'],
    ['choose-left-turn-to-library-route', 'writing-guided-content-route'],
    ['choose-right-turn-to-library-route', 'writing-guided-content-route'],
    ['choose-ask-guide-help-detail', 'writing-guided-content-help'],
    ['choose-flag-as-visitor-detail', 'writing-guided-content-help'],
    ['inspect-republic-day-rehearsal-source', 'writing-content-transfer-ready'],
    ['choose-invite-to-rehearsal-purpose', 'writing-content-transfer-purpose'],
    ['choose-lunch-menu-purpose-transfer', 'writing-content-transfer-purpose'],
    ['choose-event-title-before-details', 'writing-content-transfer-order'],
    ['choose-details-before-event-title', 'writing-content-transfer-order'],
    ['choose-flag-visual-support', 'writing-content-transfer-visual'],
    ['choose-menu-visual-support', 'writing-content-transfer-visual'],
    ['inspect-republic-day-notice-prompt', 'writing-compose-ready'],
    ['choose-notice-format', 'writing-compose-format'],
    ['choose-lunch-menu-format', 'writing-compose-format'],
    ['choose-classmate-opening', 'writing-compose-opening'],
    ['choose-visitor-opening', 'writing-compose-opening'],
    ['choose-main-gate-meeting-sentence', 'writing-compose-meeting'],
    ['choose-lunch-sentence', 'writing-compose-meeting'],
    ['choose-bring-flag-sentence', 'writing-compose-item'],
    ['choose-bring-snack-sentence', 'writing-compose-item'],
    ['inspect-student-responsibility-evidence', 'writing-responsibility-ready'],
    ['choose-responsibility-note-format', 'writing-responsibility-format'],
    ['choose-invitation-note-format', 'writing-responsibility-format'],
    ['choose-classmate-reader', 'writing-responsibility-reader'],
    ['choose-parent-reader', 'writing-responsibility-reader'],
    ['choose-check-desk-before-class-line', 'writing-responsibility-action'],
    ['choose-play-at-desk-line', 'writing-responsibility-action'],
    ['choose-return-books-to-shelf-line', 'writing-responsibility-evidence'],
    ['choose-bring-pizza-line', 'writing-responsibility-evidence'],
    ['inspect-class-leader-message-card', 'writing-leader-transfer-ready'],
    ['choose-duty-note-format', 'writing-leader-transfer-format'],
    ['choose-party-invitation-format', 'writing-leader-transfer-format'],
    ['choose-student-reader', 'writing-leader-transfer-reader'],
    ['choose-visitor-reader', 'writing-leader-transfer-reader'],
    ['choose-stage-flag-duty-line', 'writing-leader-transfer-duty'],
    ['choose-lunch-duty-line', 'writing-leader-transfer-duty'],
    ['choose-hall-time-detail-line', 'writing-leader-transfer-detail'],
    ['choose-library-time-detail-line', 'writing-leader-transfer-detail'],
    ['inspect-class-leader-source-card', 'writing-reorganize-ready'],
    ['choose-assembly-setup-purpose', 'writing-reorganize-purpose'],
    ['choose-lunch-purpose-reorganize', 'writing-reorganize-purpose'],
    ['choose-stage-flag-facts', 'writing-reorganize-facts'],
    ['choose-library-facts', 'writing-reorganize-facts'],
    ['choose-student-volunteer-reader', 'writing-reorganize-reader'],
    ['choose-visitor-reader-reorganize', 'writing-reorganize-reader'],
    ['choose-reader-before-duty-order', 'writing-reorganize-order'],
    ['choose-duty-before-reader-order', 'writing-reorganize-order'],
    ['inspect-quiet-entry-source-card', 'writing-quiet-reorg-ready'],
    ['choose-calm-library-entry-purpose', 'writing-quiet-reorg-purpose'],
    ['choose-assembly-purpose-quiet-entry', 'writing-quiet-reorg-purpose'],
    ['choose-quiet-entry-room-six-facts', 'writing-quiet-reorg-facts'],
    ['choose-flag-stage-facts-quiet-entry', 'writing-quiet-reorg-facts'],
    ['choose-new-library-readers', 'writing-quiet-reorg-reader'],
    ['choose-class-leaders-quiet-entry', 'writing-quiet-reorg-reader'],
    ['choose-enter-then-wait-order', 'writing-quiet-reorg-order'],
    ['choose-wait-then-enter-order', 'writing-quiet-reorg-order'],
    ['inspect-assembly-helper-source', 'writing-assembly-transfer-ready'],
    ['choose-prepare-morning-assembly', 'writing-assembly-transfer-purpose'],
    ['choose-library-visit-purpose', 'writing-assembly-transfer-purpose'],
    ['choose-hall-time-flag-source-facts', 'writing-assembly-transfer-facts'],
    ['choose-bookshelf-source-facts', 'writing-assembly-transfer-facts'],
    ['choose-class-helpers-reader', 'writing-assembly-transfer-reader'],
    ['choose-public-visitors-reader', 'writing-assembly-transfer-reader'],
    ['choose-greeting-before-duty-detail', 'writing-assembly-transfer-order'],
    ['choose-duty-detail-before-greeting', 'writing-assembly-transfer-order'],
    ['inspect-assembly-draft-checklist', 'writing-revision-model-ready'],
    ['choose-nine-versus-eight-thirty-mismatch', 'writing-revision-model-mismatch'],
    ['choose-hall-versus-library-mismatch', 'writing-revision-model-mismatch'],
    ['choose-revise-time-to-830', 'writing-revision-model-change'],
    ['choose-revise-time-to-ten', 'writing-revision-model-change'],
    ['choose-evidence-based-revision-reason', 'writing-revision-model-reason'],
    ['choose-guess-based-revision-reason', 'writing-revision-model-reason'],
    ['inspect-republic-day-draft-and-peer-feedback', 'writing-revision-transfer-ready'],
    ['choose-missing-flag-display-location', 'writing-revision-transfer-feedback'],
    ['choose-missing-event-topic', 'writing-revision-transfer-feedback'],
    ['revise-flag-sentence-with-display-location', 'writing-revision-transfer-edit'],
    ['keep-vague-flag-sentence', 'writing-revision-transfer-edit'],
    ['choose-peer-feedback-and-source-reason', 'writing-revision-transfer-reason'],
    ['choose-style-only-reason', 'writing-revision-transfer-reason'],
    ['inspect-visitor-welcome-message-model', 'speaking-expression-model-ready'],
    ['choose-new-students-as-audience', 'speaking-expression-model-audience'],
    ['choose-lunch-team-as-audience', 'speaking-expression-model-audience'],
    ['choose-guide-new-students-purpose', 'speaking-expression-model-purpose'],
    ['choose-assembly-preparation-purpose-model', 'speaking-expression-model-purpose'],
    ['choose-class-door-map-detail', 'speaking-expression-model-detail'],
    ['choose-flag-team-detail-model', 'speaking-expression-model-detail'],
    ['inspect-s2-quiet-entry-model-card', 'speaking-expression-guided-ready'],
    ['choose-reading-group-audience', 'speaking-expression-guided-audience'],
    ['choose-visitors-audience-guided', 'speaking-expression-guided-audience'],
    ['choose-model-supported-quiet-entry-purpose', 'speaking-expression-guided-purpose'],
    ['choose-assembly-purpose-guided-s2', 'speaking-expression-guided-purpose'],
    ['choose-wait-by-door-detail', 'speaking-expression-guided-detail'],
    ['choose-flag-setup-detail-guided', 'speaking-expression-guided-detail'],
    ['inspect-new-assembly-transfer-notice', 'speaking-expression-transfer-ready'],
    ['choose-assembly-helpers-audience', 'speaking-expression-transfer-audience'],
    ['choose-visitors-assembly-audience', 'speaking-expression-transfer-audience'],
    ['choose-school-assembly-setup-purpose-s2', 'speaking-expression-transfer-purpose'],
    ['choose-lunch-plan-purpose', 'speaking-expression-transfer-purpose'],
    ['choose-hall-830-flag-detail', 'speaking-expression-transfer-detail'],
    ['choose-library-10-detail-transfer', 'speaking-expression-transfer-detail'],
    ['choose-chair-helper-closing', 'speaking-expression-transfer-closing'],
    ['choose-library-helper-closing', 'speaking-expression-transfer-closing'],
    ['inspect-republic-day-speaking-source', 'speaking-prep-model-ready'],
    ['choose-class-helper-audience', 'speaking-prep-model-audience'],
    ['choose-public-visitor-audience', 'speaking-prep-model-audience'],
    ['choose-assembly-preparation-message-purpose', 'speaking-prep-model-purpose'],
    ['choose-lunch-menu-message-purpose', 'speaking-prep-model-purpose'],
    ['choose-hall-at-830-speaking-detail', 'speaking-prep-model-detail'],
    ['choose-library-at-10-speaking-detail', 'speaking-prep-model-detail'],
    ['inspect-assembly-helper-role-board', 'speaking-prep-guided-ready'],
    ['choose-helper-team-as-listener', 'speaking-prep-guided-audience'],
    ['choose-visitors-as-listener', 'speaking-prep-guided-audience'],
    ['choose-assign-helper-roles-purpose', 'speaking-prep-guided-purpose'],
    ['choose-lunch-menu-purpose-guided', 'speaking-prep-guided-purpose'],
    ['choose-helper-role-board-visual', 'speaking-prep-guided-visual'],
    ['choose-lunch-chart-visual', 'speaking-prep-guided-visual'],
    ['inspect-new-celebration-helper-prompt', 'speaking-prep-transfer-ready'],
    ['choose-helper-team-opening', 'speaking-prep-transfer-opening'],
    ['choose-lunch-menu-opening', 'speaking-prep-transfer-opening'],
    ['choose-flag-setup-detail', 'speaking-prep-transfer-detail'],
    ['choose-library-detail-speaking', 'speaking-prep-transfer-detail'],
    ['choose-supportive-helper-closing', 'speaking-prep-transfer-closing'],
    ['choose-menu-closing', 'speaking-prep-transfer-closing'],
    ['inspect-assembly-message-layout-model', 'speaking-content-model-ready'],
    ['choose-helper-note-message-format', 'speaking-content-model-format'],
    ['choose-lunch-menu-message-format', 'speaking-content-model-format'],
    ['choose-coherent-assembly-message-order', 'speaking-content-model-order'],
    ['choose-reversed-assembly-message-order', 'speaking-content-model-order'],
    ['choose-flag-chair-support-card', 'speaking-content-model-support'],
    ['choose-lunch-chart-support-card', 'speaking-content-model-support'],
    ['inspect-visitor-route-message-model-s3', 'speaking-content-guided-ready'],
    ['choose-visitor-route-note-format', 'speaking-content-guided-format'],
    ['choose-lunch-invite-format-s3', 'speaking-content-guided-format'],
    ['choose-welcome-route-library-order', 'speaking-content-guided-order'],
    ['choose-library-welcome-route-order', 'speaking-content-guided-order'],
    ['choose-map-arrow-support', 'speaking-content-guided-support'],
    ['choose-flag-chair-support-guided', 'speaking-content-guided-support'],
    ['inspect-republic-day-message-notice-s3', 'speaking-content-transfer-ready'],
    ['choose-celebration-note-form', 'speaking-content-transfer-form'],
    ['choose-library-visit-form', 'speaking-content-transfer-form'],
    ['choose-greeting-event-evidence-order', 'speaking-content-transfer-order'],
    ['choose-evidence-greeting-event-order', 'speaking-content-transfer-order'],
    ['choose-flag-entrance-support', 'speaking-content-transfer-support'],
    ['choose-bookshelf-support', 'speaking-content-transfer-support'],
    ['choose-offer-help-closing', 'speaking-content-transfer-closing'],
    ['choose-lunch-help-closing', 'speaking-content-transfer-closing'],
    ['inspect-republic-day-preparation-model-s4', 'speaking-content-s4-model-ready'],
    ['choose-helper-note-form-s4', 'speaking-content-s4-model-form'],
    ['choose-class-schedule-form-s4', 'speaking-content-s4-model-form'],
    ['choose-clear-helper-message-order-s4', 'speaking-content-s4-model-order'],
    ['choose-unsupported-helper-message-order-s4', 'speaking-content-s4-model-order'],
    ['choose-flag-setup-evidence-s4', 'speaking-content-s4-model-support'],
    ['choose-lunch-chart-evidence-s4', 'speaking-content-s4-model-support'],
  ]);
  ctx.onReadingNoticeWorldTap = (action) => {
    if (readingNoticeWorldStages.get(action) !== academy.api.state().stage) return;
    academy.api.step(action);
  };
  ctx.onTopicDispatchTap = (topic) => {
    const stage = academy.api.state().stage;
    const actionByTopic = stage === 'match-event'
      ? { assembly: 'choose-assembly', library: 'choose-library', lunch: 'choose-lunch' }
      : stage === 'match-evidence'
        ? { assembly: 'choose-flag-evidence', library: 'choose-book-evidence', lunch: 'choose-tray-evidence' }
        : stage === 'listening-topic-answer'
          ? { assembly: 'pick-topic-assembly', library: 'pick-topic-library', lunch: 'pick-topic-lunch' }
          : stage === 'classroom-clues'
            ? { assembly: 'select-national-day-flag', library: 'select-library-books' }
            : stage === 'classroom-predict'
              ? { assembly: 'predict-assembly', library: 'predict-quiet-reading' }
              : null;
    if (!actionByTopic) return;
    const action = actionByTopic[topic];
    if (!action) return;
    academy.api.step(action);
    const result = academy.api.state();
    const correct = stage === 'match-event'
      ? result.stage === 'match-evidence'
      : stage === 'match-evidence'
        ? result.stage === 'complete'
      : stage === 'classroom-clues'
        ? result.predictionClues.includes(action)
        : stage === 'classroom-predict'
          ? result.stage === 'classroom-complete'
          : result.stage === 'listening-topic-complete';
    ctx.setTopicDispatchFeedback?.(topic, correct);
  };
  ctx.onClassroomPredictionWorldTap = (clue) => {
    const stage = academy.api.state().stage;
    const actionByClue = stage === 'classroom-clues'
      ? { pairedDesks: 'select-paired-desks', questionCards: 'select-question-cards' }
      : stage === 'classroom-predict'
        ? { pairedDesks: 'predict-pair-survey' }
        : null;
    const action = actionByClue?.[clue];
    if (action) academy.api.step(action);
  };
  ctx.onStartClassroomPrediction = () => {
    if (academy.api.state().stage === 'complete') academy.api.step('start-classroom-prediction');
  };
  ctx.onVisitorSceneAction = (action, clueId = null) => {
    const stage = academy.api.state().stage;
    if (stage === 'visitor-clues' && ['hear-school-bell', 'select-visitor-badge', 'select-campus-map', 'select-visitor-flag', 'select-visitor-lunch'].includes(action)) {
      academy.api.step(action);
      if (clueId && action !== 'hear-school-bell') ctx.setVisitorGuideFeedback?.(clueId, action === 'select-visitor-badge' || action === 'select-campus-map');
    } else if (stage === 'visitor-predict' && ['predict-school-tour', 'predict-visitor-assembly', 'predict-visitor-lunch'].includes(action)) {
      academy.api.step(action);
      if (clueId) ctx.setVisitorGuideFeedback?.(clueId, action === 'predict-school-tour');
    } else if (stage === 'visitor-complete' && action === 'start-listening-main-topic') {
      academy.api.step(action);
    }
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
  let previousMeaningStage = '';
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
    worldFirstCue.hidden = visibleWorldPromptStage !== 'find-lamp' || !state.started || state.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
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
    if (id.startsWith('predict-meaning-')) {
      button.disabled = !(meaningPredictionClues.has('flag') && meaningPredictionClues.has('choir'));
    }
    if (id === 'use-desk-lamp') {
      const cue = document.createElement('span');
      cue.className = 'lesson-first-cue';
      cue.dataset.gaFirstCue = id;
      cue.setAttribute('aria-hidden', 'true');
      cue.textContent = '✦';
      button.prepend(cue);
    }
    const shareSequence = academy.api.state().stage === 'reading-share-guided-choice' && ['share-heading-and-detail-check-strategy', 'share-notice-topic-answer'].includes(id);
    if ((/(order|sequence|before)/i.test(id) || shareSequence) && /(?:→|\bthen\b|\bbefore\b|\bfirst\b)/i.test(label)) {
      sequenceOptions.push({ label: button.textContent, id });
      if (!sequenceBuildQueued) {
        sequenceBuildQueued = true;
        queueMicrotask(() => { sequenceBuildQueued = false; renderSequenceBuilder(); });
      }
    }
    button.addEventListener('click', () => {
      const beforeStage = academy.api.state().stage;
      if (beforeStage === 'listening-meaning-prediction' && id !== 'predict-meaning-celebration') meaningFeedbackStage = beforeStage;
      if (id === 'use-desk-lamp') deskLamp.onUse?.(ctx);
      else if (id === 'submit-guided-reading-reflection' || id === 'submit-revised-reading-reflection' || id === 'submit-new-reading-reflection' || id === 'submit-revised-new-reading-reflection') {
        const transfer = id.includes('new-');
        const inputId = id === 'submit-guided-reading-reflection' ? 'mda-l175-guided-draft'
          : id === 'submit-revised-reading-reflection' ? 'mda-l175-guided-revision'
            : id === 'submit-new-reading-reflection' ? 'mda-l175-transfer-draft' : 'mda-l175-transfer-revision';
        const draft = model.querySelector(`#${inputId}`)?.value.trim() || '';
        if (!draft) { prompt.textContent = 'Write your own response before continuing. It stays on this screen and is not stored.'; return; }
        if (transfer) schoolReflectionTransferDraft = draft;
        else schoolReflectionGuidedDraft = draft;
        academy.api.step(id);
      }
      else if (id === 'listen-to-classroom-supply-request' || id === 'listen-to-art-club-supply-request') {
        academy.api.step(id);
        if (!ctx.game.audio.isMuted) {
          const request = id === 'listen-to-classroom-supply-request' ? classroomRequestAudio : artRequestAudio;
          request.currentTime = 0;
          request.play()?.catch?.(() => { prompt.textContent = 'Ses oynatılamadı. Yeniden dinle ya da metni oku.'; });
        }
      }
      else if (permissionRequestWorldIdByAction.has(id)) ctx.onPermissionRequestCardTap?.(id);
      else if (statementIntonationActions.has(id)) ctx.onStatementIntonationCardTap?.(id);
      else if (id === 'play-school-announcement' || id === 'play-details-announcement' || id === 'play-republic-day-announcement' || id === 'play-republic-day-meaning-announcement' || id === 'play-responsibility-announcement' || id === 'play-class-leader-assembly-announcement' || id === 'replay-class-leader-assembly-announcement' || id === 'play-listening-reflection-announcement' || id === 'play-quiet-entry-announcement' || id === 'play-visitor-guide-announcement' || id === 'play-permission-request-model' || id === 'play-positive-statement-model' || id === 'play-class-leader-duty-model') {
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
    const pool = [...new Set(candidates.flatMap((option) => option.parts))].sort((left, right) => left.length % 7 - right.length % 7 || right.localeCompare(left));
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
      const action = candidate || candidates.find((option) => option.id === academy.twinOf?.()) || candidates[1];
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
    for (const option of candidates) {
      const answerButton = choices.querySelector(`[data-ga-action="${CSS.escape(option.id)}"]`);
      if (answerButton) answerButton.hidden = true;
    }
    paint();
  }

  function renderAnalogClock(targetHour, targetMinute, submitAction, missAction = submitAction === 'check-opening-clock' ? 'miss-opening-clock' : 'miss-closing-clock') {
    const wrap = document.createElement('section');
    wrap.className = 'lesson-analog-clock';
    const clock = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    clock.setAttribute('viewBox', '0 0 240 240');
    clock.setAttribute('role', 'img');
    clock.setAttribute('aria-label', 'Drag the hour and minute hands to set the timetable time');
    clock.style.cssText = 'width:min(100%,230px);height:auto;touch-action:none;display:block;margin:8px auto;border-radius:50%;background:#fff9eb;box-shadow:inset 0 0 0 8px #d0a75d,0 4px 12px #07172955;user-select:none;';
    const svgEl = (name, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', name); for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value)); clock.append(node); return node; };
    svgEl('circle',{cx:120,cy:120,r:101,fill:'#fff9eb',stroke:'#754b2d','stroke-width':3});
    for (let i=0;i<60;i++) { const a=(i*6-90)*Math.PI/180,major=i%5===0; const r1=major?86:91,r2=98; svgEl('line',{x1:120+Math.cos(a)*r1,y1:120+Math.sin(a)*r1,x2:120+Math.cos(a)*r2,y2:120+Math.sin(a)*r2,stroke:major?'#754b2d':'#ad8e67','stroke-width':major?3:1.2,'stroke-linecap':'round'}); }
    for (let n=1;n<=12;n++) { const a=(n*30-90)*Math.PI/180; const text=svgEl('text',{x:120+Math.cos(a)*73,y:120+Math.sin(a)*73+6,'text-anchor':'middle','font-size':17,'font-weight':700,fill:'#463224'}); text.textContent=String(n); }
    const hourLine=svgEl('line',{x1:120,y1:120,x2:120,y2:80,stroke:'#163958','stroke-width':8,'stroke-linecap':'round'});
    const minuteLine=svgEl('line',{x1:120,y1:120,x2:120,y2:53,stroke:'#d5583a','stroke-width':5,'stroke-linecap':'round'});
    svgEl('circle',{cx:120,cy:120,r:7,fill:'#bf8a3e',stroke:'#694324','stroke-width':2});
    const hourHandle=svgEl('circle',{cx:120,cy:80,r:20,fill:'transparent',stroke:'transparent','data-hand':'hour',class:'clock-hand-hit'});
    const minuteHandle=svgEl('circle',{cx:120,cy:53,r:20,fill:'transparent',stroke:'transparent','data-hand':'minute',class:'clock-hand-hit'});
    const digital=document.createElement('strong'); digital.className='lesson-clock-digital'; digital.style.cssText='display:block;width:max-content;min-width:76px;margin:3px auto 8px;padding:5px 12px;text-align:center;font-size:1.2rem;color:#163958;background:#fff9eb;border:2px solid #d0a75d;border-radius:999px;';
    const help=document.createElement('p'); help.textContent='Kısa ibreyi saate, uzun ibreyi dakikaya sürükle.';
    const check=document.createElement('button'); check.type='button'; check.className='lesson-choice'; check.textContent='Saat ayarını kontrol et';
    let hour=7,minute=0,activeHand='';
    const point=(a,r)=>({x:120+Math.sin(a)*r,y:120-Math.cos(a)*r});
    const paint=()=>{const hp=point((hour%12+minute/60)*Math.PI/6,48),mp=point(minute*Math.PI/30,72);hourLine.setAttribute('x2',hp.x);hourLine.setAttribute('y2',hp.y);minuteLine.setAttribute('x2',mp.x);minuteLine.setAttribute('y2',mp.y);hourHandle.setAttribute('cx',hp.x);hourHandle.setAttribute('cy',hp.y);minuteHandle.setAttribute('cx',mp.x);minuteHandle.setAttribute('cy',mp.y);digital.textContent=`${hour}:${String(minute).padStart(2,'0')}`;};
    const angleFrom=(event)=>{const r=clock.getBoundingClientRect(),x=(event.clientX-r.left)*240/r.width-120,y=(event.clientY-r.top)*240/r.height-120;let a=(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2);return a;};
    clock.addEventListener('pointerdown',event=>{if(!event.target.matches('.clock-hand-hit'))return;activeHand=event.target.dataset.hand;clock.setPointerCapture(event.pointerId);event.preventDefault();});
    clock.addEventListener('pointermove',event=>{if(!activeHand)return;const a=angleFrom(event);if(activeHand==='minute')minute=(Math.round(a/(Math.PI/6))%12)*5;else {hour=(Math.round(a/(Math.PI/6)-minute/60)+12)%12;if(hour===0)hour=12;}paint();});
    const release=()=>{activeHand='';}; clock.addEventListener('pointerup',release); clock.addEventListener('pointercancel',release);
    check.addEventListener('click',()=>academy.api.step(hour===targetHour&&minute===targetMinute?submitAction:missAction));
    paint(); wrap.append(clock,digital,help,check); choices.append(wrap);
  }

  function showModel(html) {
    model.innerHTML = html;
    // Avoid platform emoji in the lesson card; scene props are the visual evidence.
    model.querySelector('.lesson-model-icon')?.remove();
  }

  // The hand-over button of each finished block in the second half of the path.
  const NEXT_BUTTONS = {
    'school-routine-transfer-complete': ['Plan the study week', 'start-weekly-study-planner'],
    'school-inventory-transfer-complete': ["Read the teacher's instruction card", 'start-quiet-listening-scene'],
    'school-quiet-transfer-complete': ['Tidy the study desk', 'start-next-study-desk'],
    'school-study-transfer-complete': ['Check the visitor schedule', 'start-next-schedule'],
    'school-schedule-transfer-complete': ['Repair the event notice', 'start-next-event-notice'],
    'school-notice-transfer-complete': ['Design a classroom game', 'start-next-game-design'],
    'school-game-design-transfer-complete': ['Take the supply request', 'start-next-courier'],
    'school-courier-transfer-complete': ['Read the study diary', 'start-next-reading-reflection'],
    'school-reflection-transfer-complete': ['Oyunu bitir', 'finish-game'],
  };
  function render(state, meta) {
    renderStage(state, meta);
    const next = NEXT_BUTTONS[state.stage];
    if (next && !choices.querySelector(`[data-ga-action="${next[1]}"]`)) addAction(...next);
    decorateChoices(state);
    if (state.stage.endsWith('-playing')) offerText(state.stage);
    if (state.stage === 'school-reflection-transfer-complete') {
      const name = academy.learnerName?.() || '';
      prompt.textContent = `${name ? `Harikasın ${name}! ` : 'Harikasın! '}Okul maceranı tamamladın.`;
    }
  }

  // Third answer, replaced silly answers and a fixed mixed order (the right one is not always first).
  function decorateChoices(state) {
    const extra = CHOICES[state.stage];
    const twin = extra && academy.twinOf?.();
    const twinButton = twin && choices.querySelector(`[data-ga-action="${twin}"]`);
    if (twinButton) {
      const [label, why, replacement] = extra;
      if (replacement) twinButton.textContent = replacement;
      const id = `alt:${state.stage}`;
      addAction(label, id);
      choices.querySelector(`[data-ga-action="${id}"]`)?.addEventListener('click', () => setTimeout(() => { prompt.textContent = why; }, 0));
    }
    const answers = [...choices.querySelectorAll(':scope > button[data-ga-action]')]
      .filter((button) => !/^(play|replay|listen|start|inspect|open)-|hint|^read-/.test(button.dataset.gaAction));
    if (answers.length < 2) return;
    const rank = (button) => [...`${state.stage}|${button.dataset.gaAction}`].reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
    const first = answers[0].previousSibling;
    const sorted = [...answers].sort((left, right) => rank(left) - rank(right));
    for (const button of answers) button.remove();
    let anchor = first;
    for (const button of sorted) {
      if (anchor) anchor.after(button); else choices.prepend(button);
      anchor = button;
    }
  }

  // A child who cannot hear (sound off, broken speaker) reads the sentence and goes on;
  // that run does not count as independent listening.
  function offerText(stage) {
    const key = Object.keys(SPOKEN).find((prefix) => stage.startsWith(prefix));
    if (!key) return;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'lesson-choice lesson-read-offer';
    open.textContent = 'Duyamıyorum, metni göster';
    const show = () => {
      open.remove();
      const line = document.createElement('p');
      line.className = 'lesson-transcript';
      line.lang = 'en';
      line.textContent = SPOKEN[key];
      choices.append(line);
      addAction('Okudum, devam et', 'read-instead');
    };
    open.addEventListener('click', show);
    choices.append(open);
    if (ctx.game.audio.isMuted) show();
  }

  function renderStage(state, { actions: legalActions }) {
    const gameState = ctx.game.state, ui = ctx.game.ui;
    visibleWorldPromptStage = state.stage;
    if (openingCue) openingCue.hidden = state.stage !== 'find-lamp';
    const useControl = document.querySelector('[data-touch-action="use"]');
    panel.hidden = !gameState.started || gameState.photo || ui.introOpen || ui.pauseOpen || ui.completeOpen;
    worldFirstCue.hidden = state.stage !== 'find-lamp' || gameState.photo || ui.pauseOpen || ui.completeOpen;
    // At find-lamp the opening cue above already shows this goal.
    goal.hidden = state.stage !== 'match-event' && !(state.stage === 'find-lamp' && !openingCue);
    if (state.stage === 'match-event') {
      goal.textContent = 'Yeni hedef: Tahtadaki bayrak, kitap ve yemek ipuçlarından duyurudaki okul bağlamını bul.';
    } else if (state.stage === 'find-lamp') {
      goal.textContent = 'Odanın ipuçlarını incele, okul etkinliğini belirle ve seçimini kanıtlarla doğrula.';
    }
    if (state.stage === 'find-lamp') {
      model.removeAttribute('data-ga-prompt');
      model.dataset.gaLabelFor = 'use-desk-lamp';
      worldFirstCue.dataset.gaPrompt = 'use-desk-lamp';
      worldFirstCue.dataset.gaAction = 'use-desk-lamp';
      worldFirstCue.setAttribute('role', 'button');
      worldFirstCue.setAttribute('tabindex', '0');
      worldFirstCue.setAttribute('aria-label', 'Masa lambasını aç');
      worldFirstCue.textContent = 'Masa lambasını aç · Turn on the desk lamp';
      worldFirstCue.removeAttribute('data-ga-confirmed');
      worldActionSurface.removeAttribute('data-ga-action');
      worldActionSurface.removeAttribute('role');
      worldActionSurface.removeAttribute('tabindex');
      worldActionSurface.removeAttribute('aria-label');
      worldActionSurface.removeAttribute('aria-describedby');
      useControl?.removeAttribute('data-ga-action');
      useControl?.removeAttribute('data-ga-prompt');
      useControl?.setAttribute('aria-label', 'Use nearby object');
    } else {
      model.removeAttribute('data-ga-prompt');
      // A reload mid-task must not keep the first screen's lamp card.
      if (model.dataset.gaLabelFor === 'use-desk-lamp') model.textContent = '';
      model.removeAttribute('data-ga-label-for');
      // The first-action cue sits over the lamp in the home room. Once the
      // learner arrives at the classroom board, keep that world unobstructed.
      if (state.stage === 'match-event') {
        worldFirstCue.removeAttribute('data-ga-prompt');
        worldFirstCue.removeAttribute('data-ga-action');
        worldFirstCue.removeAttribute('role');
        worldFirstCue.removeAttribute('tabindex');
        worldFirstCue.removeAttribute('data-ga-confirmed');
        worldFirstCue.textContent = '';
        prompt.dataset.gaPrompt = 'choose-assembly';
        prompt.dataset.gaConfirmed = 'use-desk-lamp';
      } else {
        worldFirstCue.removeAttribute('data-ga-action');
        worldFirstCue.removeAttribute('role');
        worldFirstCue.removeAttribute('tabindex');
        worldFirstCue.removeAttribute('data-ga-prompt');
        worldFirstCue.removeAttribute('data-ga-confirmed');
        worldFirstCue.textContent = '';
        prompt.removeAttribute('data-ga-prompt');
        prompt.removeAttribute('data-ga-confirmed');
      }
      worldActionSurface.removeAttribute('data-ga-action');
      worldActionSurface.removeAttribute('role');
      worldActionSurface.removeAttribute('tabindex');
      worldActionSurface.setAttribute('aria-label', 'Etkileşimli 3D okul dünyası');
      worldActionSurface.removeAttribute('aria-describedby');
      useControl?.removeAttribute('data-ga-prompt');
      if (useControl) useControl.setAttribute('aria-label', 'Use nearby object');
    }
    const inClassroom = state.stage.startsWith('classroom-') || state.stage.startsWith('responsibility-') || state.stage.startsWith('leader-') || state.stage.startsWith('reflection-') || state.stage.startsWith('quiet-entry-') || state.stage.startsWith('permission-request-') || state.stage.startsWith('statement-intonation-') || state.stage.startsWith('duty-sentence-') || state.stage.startsWith('reading-notice-') || state.stage.startsWith('reading-role-') || state.stage.startsWith('reading-transfer-') || state.stage.startsWith('reading-skim-model-') || state.stage.startsWith('reading-scan-guided-') || state.stage.startsWith('reading-detail-') || state.stage.startsWith('reading-meaning-model-') || state.stage.startsWith('reading-relation-guided-') || state.stage.startsWith('reading-inference-') || state.stage.startsWith('reading-reflection-model-') || state.stage.startsWith('reading-share-guided-') || state.stage.startsWith('reading-revision-') || state.stage.startsWith('vocabulary-model-') || state.stage.startsWith('vocabulary-guided-') || state.stage.startsWith('vocabulary-transfer-') || state.stage.startsWith('grammar-model-') || state.stage.startsWith('grammar-guided-') || state.stage.startsWith('grammar-transfer-') || state.stage.startsWith('writing-prep-') || state.stage.startsWith('writing-duty-') || state.stage.startsWith('writing-transfer-') || state.stage.startsWith('writing-model-') || state.stage.startsWith('writing-guided-model-') || state.stage.startsWith('writing-model-transfer-') || state.stage.startsWith('writing-content-') || state.stage.startsWith('writing-guided-content-') || state.stage.startsWith('writing-content-transfer-') || state.stage.startsWith('writing-compose-') || state.stage.startsWith('writing-responsibility-') || state.stage.startsWith('writing-leader-transfer-') || state.stage.startsWith('writing-reorganize-') || state.stage.startsWith('writing-quiet-reorg-') || state.stage.startsWith('writing-assembly-transfer-') || state.stage.startsWith('writing-revision-model-') || state.stage.startsWith('writing-revision-transfer-') || state.stage.startsWith('speaking-prep-model-') || state.stage.startsWith('speaking-prep-guided-') || state.stage.startsWith('speaking-prep-transfer-') || state.stage.startsWith('speaking-expression-model-') || state.stage.startsWith('speaking-expression-guided-') || state.stage.startsWith('speaking-expression-transfer-') || state.stage.startsWith('speaking-content-model-') || state.stage.startsWith('speaking-content-guided-') || state.stage.startsWith('speaking-content-transfer-') || state.stage.startsWith('school-description-') || state.stage.startsWith('school-time-') || state.stage.startsWith('school-activity-') || state.stage.startsWith('school-rules-') || state.stage.startsWith('school-duty-') || state.stage.startsWith('school-classroom-') || state.stage.startsWith('school-groups-') || state.stage.startsWith('school-permission-') || state.stage.startsWith('school-listening-') || state.stage.startsWith('school-prohibition-') || state.stage.startsWith('school-route-') || state.stage.startsWith('school-team-') || state.stage.startsWith('school-routine-') || state.stage.startsWith('school-frequency-') || state.stage.startsWith('school-ownership-') || state.stage.startsWith('school-adverb-') || state.stage.startsWith('school-tags-') || state.stage.startsWith('school-inventory-') || state.stage.startsWith('school-quiet-') || state.stage.startsWith('school-schedule-') || state.stage.startsWith('school-study-') || state.stage.startsWith('school-notice-') || state.stage.startsWith('school-game-design-') || state.stage.startsWith('school-courier-') || state.stage.startsWith('school-reflection-');
    const inVisitorHall = state.stage.startsWith('visitor-') || state.stage.startsWith('writing-revision-guided-');
    const inListening = state.stage.startsWith('listening-');
    const inSpeakingContent = state.stage.startsWith('speaking-content-');
    const openingEventBoard = ['match-event', 'match-evidence', 'complete'].includes(state.stage);
    const grammarGuidedStage = state.stage.startsWith('grammar-guided-');
    ctx.setLessonLocation?.(grammarGuidedStage || inVisitorHall ? 'visitor' : inClassroom || inListening || inSpeakingContent || openingEventBoard ? 'classroom' : 'home');
    ctx.setPermissionRequestStage?.(state.stage);
    ctx.setStatementIntonationStage?.(state.stage);
    ctx.setDutySentenceStage?.(state.stage);
    ctx.setReadingNoticeStage?.(state.stage);
    ctx.setGrammarTableCountStage?.(state.stage);
    ctx.setGrammarPosterStage?.(state.stage);
    ctx.setWritingPrepStage?.(state.stage);
    ctx.setTopicDispatchReady?.(['match-event', 'match-evidence', 'listening-topic-answer', 'classroom-clues', 'classroom-predict'].includes(state.stage));
    ctx.setClassroomPredictionStage?.(state.stage);
    ctx.setClassroomNextReady?.(state.stage === 'complete');
    ctx.setListeningDetailStage?.(state.stage);
    if (state.stage === 'listening-meaning-prediction' && previousMeaningStage !== state.stage) {
      meaningPredictionClues.clear();
      meaningFeedbackStage = '';
      ctx.setMeaningClueSelection?.([]);
    }
    if (state.stage !== previousMeaningStage) {
      if (state.stage !== 'listening-meaning-compare') meaningCompareClues.clear();
      previousMeaningStage = state.stage;
    }
    ctx.setMeaningClueBoard?.(state.stage.startsWith('listening-meaning-'), state.stage);
    const responsibilityStage = state.stage.startsWith('responsibility-');
    if (!responsibilityStage || state.stage !== 'responsibility-evidence') responsibilityEvidenceClues.clear();
    ctx.setResponsibilityBoard?.(responsibilityStage, state.stage);
    ctx.setResponsibilityBooksReturned?.(state.stage === 'responsibility-complete');
    const leaderStage = state.stage.startsWith('leader-');
    const reflectionStage = state.stage.startsWith('reflection-');
    if (state.stage !== 'reflection-evidence') reflectionEvidenceClues.clear();
    ctx.setClassLeaderBoard?.(leaderStage || reflectionStage, state.stage);
    ctx.setSchoolDescriptionMap?.(state.stage);
    ctx.setSchoolActivityBoard?.(state.stage);
    ctx.setSchoolRulesBoard?.(state.stage);
    ctx.setSchoolDutyBoard?.(state.stage);
    ctx.setClassroomDescriptionBoard?.(state.stage);
    ctx.setSchoolGroupWorkBoard?.(state.stage);
    ctx.setSchoolCourierStage?.(state.stage);
    ctx.setSchoolReflectionStage?.(state.stage);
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
        : 'Masa lambası okul ipuçlarını açtı. Tahtadaki üç ipucunu incele: bayrak, kitaplar ve yemek tabağından hangisi duyurudaki okul bağlamını gösteriyor? Seçimini tahtadaki ilgili nesneye dokunarak yap.';
      for (const action of legalActions) {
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
        : 'School assembly bağlamını seçtin. Şimdi tahtadaki bayrak ipucunu seçerek bağlam kararını kanıtla.';
      for (const action of legalActions) {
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
        : 'Sınıftaki nesneleri incele. Karşılıklı iki sıraya ve etkinlik soru kartlarına dokun; bu iki ipucu birlikte yapılan bir çalışmayı düşündürür.';
      for (const action of legalActions) {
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
          : 'İki ipucu birlikte yapılan bir etkinliği destekliyor. Masadaki eşli çalışma alanına, kitap rafına veya bayrak panosuna dokunarak tahminini dünyada uygula.';
      for (const action of legalActions) {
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
        ? state.visitorClues.length === 1 && state.visitorClues.includes('select-visitor-badge')
          ? `${state.visitorMistakes ? 'Bayrak tören ipucu, yemek tepsisi öğün molası ipucudur. ' : ''}Ziyaretçi kartını buldun. İkinci kanıt olarak okul haritasını seç ve yeni öğrencinin yön bulmasına yardım gerektiğini doğrula.`
          : state.visitorClues.length === 1 && state.visitorClues.includes('select-campus-map')
            ? `${state.visitorMistakes ? 'Bayrak tören ipucu, yemek tepsisi öğün molası ipucudur. ' : ''}Okul haritasını buldun. Zil sesinin gösterdiği bu girişte, ziyaretçi kartını seçerek kimin yardıma ihtiyacı olduğunu doğrula.`
            : state.visitorMistakes
              ? 'Bayrak tören ipucu, yemek tepsisi öğün molası ipucudur. Ziyaretçi kartı ve okul haritasını birlikte bul.'
              : state.visitorClues.length === 1
                ? 'Bir ipucu seçtin. Ziyaretçi kartı ile okul haritasını eşleştir; bayrak ve yemek tepsisi başka görevleri gösterir.'
                : 'Zil sesini duydun. Ziyaretçiye okulda yardım edileceğini gösteren iki kanıtı seç.'
        : 'Zil sesini ve girişteki ipuçlarını incele. Zili, ziyaretçi kartını ve okul haritasını sahnedeki nesnelere dokunarak kullan.';
      return;
    }

    if (state.stage === 'visitor-predict') {
      showModel('<span class="lesson-model-icon">🔔 + 🪪 + 🗺️</span><span>School bell, visitor badge and a map point to a visitor arriving during the school day.</span>');
      prompt.textContent = state.visitorMistakes
        ? 'Kanıtları yeniden karşılaştır: ziyaretçi kartı ve harita, okulda yön bulmaya yardım edilmesini gösteriyor.'
        : 'Duyuru başlamadan önce yeni öğrencinin okul deneyimini tahmin et. Harita, bayrak veya öğle yemeği alanındaki ilgili nesneye dokun.';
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
      showModel('<span class="lesson-model-icon">🕘</span><span>İpucu ve çalışılmış örnek yok. Duyduğun saati sahnedeki “WHEN” panosunda bul ve anons planına yerleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Seçtiğin saat bu yeni anonsla eşleşmedi. Panodaki üç saat kartını karşılaştır; kırmızı işaret hatalı seçimi gösteriyor.' : 'Bağımsız görev · Pano yuvasına dokunarak anonsun başlangıç saatini yerleştir.';
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-place') {
      showModel('<span class="lesson-model-icon">📍</span><span>Şimdi yeni bağlamdaki yeri “WHERE” panosundan seç. Önceki leveldeki cevapları burada kullanamazsın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu yer seçimi anonsla eşleşmedi. Panodaki üç yer kartını karşılaştır; kırmızı işaret hatalı seçimi gösteriyor.' : 'Bağımsız görev · Anonsta Republic Day assembly için söylenen yeri pano yuvasına yerleştir.';
      addAction('↻ Anonsu tekrar dinle', 'play-republic-day-announcement');
      return;
    }

    if (state.stage === 'listening-transfer-item') {
      showModel('<span class="lesson-model-icon">🎒</span><span>Son olarak, öğrencilerden getirmeleri istenen eşyayı “BRING” panosundaki kartlardan yerleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu eşya anonsla eşleşmedi. Panodaki üç nesneyi karşılaştır; kırmızı işaret hatalı seçimi gösteriyor.' : 'Bağımsız görev · Duyduğun eşyayı pano yuvasına yerleştir.';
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
      prompt.textContent = meaningFeedbackStage === state.stage
        ? 'Bu bağlam ipuçları açıklamıyor. Bayrak ve koro kartlarının ikisini de inceleyip kanıta göre yeniden dene.'
        : 'Önce tahtadaki bayrak ve koro kartlarının ikisini de incele; ardından ipuçlarının desteklediği okul bağlamını seç.';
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
      prompt.textContent = meaningFeedbackStage === state.stage ? 'Yanlış ayrıntı. Reading corner sözü kutlama hazırlığı değil; bayrak takımının süsleri asmasını bul.' : 'Anons hangi ayrıntıyı Republic Day hazırlığı olarak veriyor?';
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-classify-anthem') {
      showModel('<span class="lesson-model-icon">🎶 🥪</span><span><b>Sınıflandırma 2/2:</b> İkinci kutlama ayrıntısını bul. Millî marş provası, bayrak hazırlığıyla aynı kutlama bağlamına aittir.</span>');
      prompt.textContent = meaningFeedbackStage === state.stage ? 'Lunch tray öğün molası ipucudur. Koronun yaptığı işi tekrar dinleyip seç.' : 'Koronun yaptığı iş hangi kutlama ayrıntısıdır?';
      addAction('↻ Tekrar dinle', 'play-republic-day-meaning-announcement');
      return;
    }

    if (state.stage === 'listening-meaning-compare') {
      meaningCompareClues.clear();
      showModel('<span class="lesson-model-icon">🏳️ + 🎶 → 🇹🇷</span><span>Şimdi karşılaştır: ilk tahmindeki kutlama fikri, bayrak hazırlığı ve millî marş provasıyla destekleniyor. Bu iki ayrıntı aynı ana bağlamda birleşiyor.</span>');
      prompt.textContent = meaningFeedbackStage === state.stage ? 'Reading corner ayrıntısı başka bir gruba ait. Bayrak ve koro ayrıntılarını ilk tahmininle karşılaştır.' : 'Sahne ipuçları ile iki duyulan ayrıntı ilk tahminini nasıl kontrol ediyor?';
      prompt.textContent += ' Tahtadaki bayrak ve koro kanıtlarının ikisini de seçerek karşılaştır.';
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
        ? 'Rengi veya öğle yemeğini değil, sahnedeki sınıf listesi ile hazır bekleyen grubu bul. İki kanıtı birlikte seç.'
        : 'Doğru cevabı seçmeden önce sahnedeki sınıf listesini ve hazır bekleyen grubu bul. İki kanıt, liderin yalnızca bayrağı taşımadığını gösterir.';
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
      showModel('<span class="lesson-model-icon">MODEL: BİLDİRME</span><span>Olumlu bildirme cümlesinde son ezgi aşağı iner. Önce “Students listen while the teacher is speaking.” örneğini dikkatle dinle; sonra tahtada duyduğun yolu seç.</span>');
      prompt.textContent = state.stage === 'permission-request-playing' ? 'Örnek bitince sesin sonundaki yönü seç.' : 'Okul cümlesinin model sesini dinle.';
      addAction('Play the positive-statement model', 'play-permission-request-model');
      return;
    }
    if (state.stage === 'permission-request-statement-contour') {
      showModel('<span class="lesson-model-icon">MODELİ İNCELE</span><span>Bir bildirme cümlesi bilgi verir. Bu örneğin son ezgisi alçalır (↘). Yükselen (↗) ezgi soru örneğine aittir.</span>');
      prompt.textContent = state.listeningMistakes ? 'Duyduğun cümle soru değil; son sözcüklerdeki ezgi aşağı iner.' : 'Duyduğun olumlu bildirme cümlesinin son ezgisi hangisi?';
      addAction('Falling intonation · ↘', 'permission-model-statement-falling-contour');
      addAction('Rising intonation · ↗', 'permission-model-statement-rising-contour');
      addAction('Replay statement model', 'play-permission-request-model');
      return;
    }
    if (state.stage === 'permission-request-question-ready' || state.stage === 'permission-request-question-playing') {
      showModel('<span class="lesson-model-icon">KARŞILAŞTIR: İZİN SORUSU</span><span>“May I work in pairs for this activity, please?” bir izin sorusudur. Soru örneğini dinle; sonundaki ezgiyi bildirme cümlesiyle karşılaştır.</span>');
      prompt.textContent = state.stage === 'permission-request-question-playing' ? 'Soru bitince son ezginin yönüne dikkat et.' : 'İzin sorusu model sesini dinle.';
      addAction('Play the pair-work permission question', 'play-permission-question-intonation-model');
      return;
    }
    if (state.stage === 'permission-request-question-contour') {
      showModel('<span class="lesson-model-icon">İKİNCİ ÖRNEK</span><span>Bu izin sorusunda ses yükselir. Bildirme cümlesi (↘) ile soru (↗) arasındaki farkı dinleyerek ayırt et.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bu örnek bilgi isteyen bir sorudur; son ezgi yukarı çıkar.' : 'İzin sorusunun son ezgisi hangisi?';
      addAction('Rising intonation · ↗', 'permission-model-question-rising-contour');
      addAction('Falling intonation · ↘', 'permission-model-question-falling-contour');
      addAction('Replay question model', 'play-permission-question-intonation-model');
      return;
    }
    if (state.stage === 'permission-request-complete') {
      showModel('<span class="lesson-model-icon">MODEL TAMAM</span><span>Bildirme cümlesinin sonu alçalır (↘); izin sorusunun sonu yükselir (↗). Sıradaki levelde bildirme sesini üç kez dinleyip tekrar etme pratiği yapacaksın.</span>');
      prompt.textContent = 'Bu model iki ses ezgisini dinleyerek karşılaştırdı; P1.d/e spontan konuşma kullanımı ölçülmedi.';
      addAction('Continue to positive statement intonation', 'start-positive-statement-intonation');
      return;
    }
    if (state.stage === 'statement-intonation-ready' || state.stage === 'statement-intonation-playing') {
      showModel('<span class="lesson-model-icon">DİNLE</span><span>Okulda olumlu bildirme cümlelerinin sonunda ses genellikle alçalır. Örneği dinle; sonra duyduğun ezgiyi ve anlamı eşleştir.</span>');
      prompt.textContent = state.stage === 'statement-intonation-playing' ? 'Cümle bitince sesin son bölümüne dikkat et.' : 'Örneği dinleyerek başla.';
      addAction('Play the positive statement', 'play-positive-statement-model');
      return;
    }
    const repeatStages = {
      'statement-intonation-repeat-1-ready': { play: 'play-positive-statement-repeat-1', number: 1 },
      'statement-intonation-repeat-1-playing': { play: 'play-positive-statement-repeat-1', number: 1 },
      'statement-intonation-repeat-1-heard': { done: 'acknowledge-positive-statement-repeat-1', number: 1 },
      'statement-intonation-repeat-2-ready': { play: 'play-positive-statement-repeat-2', number: 2 },
      'statement-intonation-repeat-2-playing': { play: 'play-positive-statement-repeat-2', number: 2 },
      'statement-intonation-repeat-2-heard': { done: 'acknowledge-positive-statement-repeat-2', number: 2 },
      'statement-intonation-repeat-3-ready': { play: 'play-positive-statement-repeat-3', number: 3 },
      'statement-intonation-repeat-3-playing': { play: 'play-positive-statement-repeat-3', number: 3 },
      'statement-intonation-repeat-3-heard': { done: 'acknowledge-positive-statement-repeat-3', number: 3 },
    };
    const repeat = repeatStages[state.stage];
    if (repeat) {
      showModel('<span class="lesson-model-icon">DİNLE VE TEKRAR ET</span><span>Önce kaydı dinle. Ardından “Students listen while the teacher is speaking.” cümlesini sesli tekrar et; son kelimelerde sesin alçalmasına dikkat et. Kayıt alınmaz ve sesin otomatik puanlanmaz.</span>');
      prompt.textContent = state.stage.endsWith('-playing') ? `Tekrar ${repeat.number}/3: örnek cümleyi dinle.` : state.stage.endsWith('-heard') ? `Tekrar ${repeat.number}/3: cümleyi sesli tekrar ettiysen aşağıdan devam et.` : `Tekrar ${repeat.number}/3: örneği dinle, sonra cümleyi sesli tekrar et.`;
      if (repeat.play) addAction(`Play model · repeat ${repeat.number}/3`, repeat.play);
      if (repeat.done) addAction('I repeated the sentence · continue', repeat.done);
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
      prompt.textContent = state.listeningMistakes ? 'Cümleyi düzelttin; bu tur bağımsız puan vermez. Şimdi yeni bir okul durumunda kendi sözlerinle dene.' : 'Rolü, fiili, görevi ve bildirme ezgisini kurdun. Şimdi farklı bir okul durumunda bu ezgiyi kendi sözlerinle kullan.';
      addAction('Try a fresh school situation with a partner', 'start-duty-peer-communication-practice');
      return;
    }
    if (state.stage === 'duty-sentence-oral-ready') {
      showModel('<span class="lesson-model-icon">YENİ DURUM</span><span>Bir sınıf arkadaşın soruyor: “What must students do when the teacher is speaking?”</span>');
      prompt.textContent = 'Tahtadaki örneği okumadan bir arkadaşına kendi sözlerinle olumlu bir bildirme cümlesi söyle; son ezgiyi doğal biçimde alçalt ve arkadaşının cevabını dinle. Partner/öğretmen üç şeye bakar: cümle bildirme mi, son ezgi alçalıyor mu, mesaj anlaşılır mı? Ses kaydedilmez veya otomatik puanlanmaz.';
      addAction('I shared my own answer aloud with a partner', 'acknowledge-duty-peer-communication-practice');
      return;
    }
    if (state.stage === 'duty-sentence-oral-complete') {
      showModel('<span class="lesson-model-icon">ALIŞTIRMA ADIMI</span><span>Yeni sınıf sorusu için partner alıştırmasını işaretledin.</span>');
      prompt.textContent = 'Bu düğme yalnızca alıştırmayı tamamlar; konuşma doğruluğu için öğretmen veya partner gözlemi gerekir. Oyun sesi kaydetmedi ve bağımsız konuşma ustalığı puanı vermedi.';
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
      showModel('<div class="school-notice-preview" aria-label="National Day helpers notice"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Model: kutlama hazırlığı tahminini sınıftaki duyuru panosunu inceleyerek kontrol et. Sonra kanıt kartlarını dünyadaki panodan seç.</span>');
      prompt.textContent = 'Duvardaki duyuru panosunu incele.';
      addAction('Read the notice', 'inspect-national-day-prediction-evidence');
      return;
    }
    if (state.stage === 'reading-meaning-model-prediction') {
      showModel('<div class="school-notice-preview" aria-label="National Day helpers notice"><strong>NATIONAL DAY HELPERS</strong><div class="notice-scan-lines"><span>ROLE <b>Class leaders</b></span><span>ACTION <b>Place flags</b></span><span>TIME <b>8:30</b></span><span>PLACE <b>Room 6</b></span></div></div><span>Ön tahmin kutlama hazırlığıydı. Duyurudaki “place flags” işi tahminle uyuşuyor. Panodaki fiziksel kanıt kartını seçip karşılaştır.</span>');
      prompt.textContent = state.listeningMistakes ? 'Bayrak yerleştirme işi kutlama hazırlığını destekler; kitap iadesi bu duyuruda yok.' : 'İlk tahmini hangi kanıt destekliyor?';
      addAction('Class leaders place flags', 'confirm-flag-duty-supports-celebration-prediction');
      addAction('Students return library books', 'choose-library-detail-for-celebration');
      return;
    }
    if (state.stage === 'reading-meaning-model-classify') {
      showModel('<span class="lesson-model-icon">METNİ SINIFLANDIR</span><span>Duvardaki kanıt kartında “place flags” yazıyor. Bu işin kendisini anlatır. Zaman olan “8:30” ile karşılaştır ve kartı doğru türdeki alana yerleştir.</span>');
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
      showModel('<div class="school-notice-preview" aria-label="Visitor route notice"><strong>WELCOME VISITOR</strong><div class="notice-scan-lines"><span>FIRST <b>Sign in at office</b></span><span>THEN <b>Follow student guide</b></span><span>DESTINATION <b>Assembly hall</b></span></div></div><span>Rehberli okuma: duvardaki rota duyurusunu incele. FIRST, THEN ve varış yeri ipuçlarını bir arada kullan.</span>');
      prompt.textContent = 'Ziyaretçi rotası duyurusunu panodan incele.';
      addAction('Open the visitor route notice', 'inspect-visitor-route-notice');
      return;
    }
    if (state.stage === 'reading-relation-guided-order') {
      showModel('<div class="school-notice-preview" aria-label="Visitor route notice"><strong>WELCOME VISITOR</strong><div class="notice-scan-lines"><span>FIRST <b>Sign in at office</b></span><span>THEN <b>Follow student guide</b></span><span>DESTINATION <b>Assembly hall</b></span></div></div><span>FIRST ve THEN sözcüklerini sıraya koy. Fiziksel rota kartında önce ofise kayıt, sonra öğrenci rehberi olmalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'FIRST ofiste kayıt, THEN rehberi izleme. Salon varış yeri, ilk adım değil.' : 'Duvardaki doğru FIRST → THEN rota kartını seç.';
      addAction('Sign in first, then follow the student guide', 'compare-sign-in-then-guide-order');
      addAction('Go to the hall before signing in', 'choose-hall-before-sign-in');
      return;
    }
    if (state.stage === 'reading-relation-guided-infer') {
      showModel('<span class="lesson-model-icon">İPUÇLARINI BİRLEŞTİR</span><span>“Follow student guide” ve “Assembly hall” birlikte gösteriliyor. Fiziksel görev kartlarında rehberin sorumluluğunu bu iki ipucuyla eşleştir.</span>');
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
      addAction('I also used the heading → Then I checked the details', 'share-heading-and-detail-check-strategy');
      addAction('The notice is about class helpers → Then I checked the details', 'share-notice-topic-answer');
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
      showModel('<div class="school-notice-preview" aria-label="Two team tables classroom scene"><strong>TEAM TABLES</strong><div class="notice-scan-lines"><span>COUNT <b>Two tables</b></span><span>PLACE <b>Classroom</b></span><span>CHUNK <b>There are</b></span></div></div><span>Önce masaları dünyada tek tek say, sonra sayıyı İngilizce cümle parçasıyla eşleştir. Dokunma, sözlü tekrar kanıtı değildir.</span>');
      prompt.textContent = 'Sınıftaki iki öğrenci masasını incele.';
      addAction('Inspect the two-table sentence example', 'inspect-two-team-tables-scene');
      return;
    }
    if (state.stage === 'grammar-model-count-first') {
      showModel('<div class="school-notice-preview" aria-label="Count the first team table"><strong>COUNT THE TABLES</strong><div class="notice-scan-lines"><span>STEP 1 <b>Tap the first glowing desk</b></span><span>THEN <b>Count the other desk</b></span></div></div><span>Parlayan ilk öğrenci masasını seç. Saydığın masa yeşil işaretlenecek; sonra diğer masaya dokun.</span>');
      prompt.textContent = 'İlk parlayan masaya dokun.';
      return;
    }
    if (state.stage === 'grammar-model-count-second') {
      showModel('<div class="school-notice-preview" aria-label="Count the second team table"><strong>COUNT THE TABLES</strong><div class="notice-scan-lines"><span>COUNTED <b>1 table</b></span><span>THEN <b>Tap the other desk</b></span></div></div><span>Bir masayı saydın. İkinci masaya dokun; toplamın kaç olduğunu gözünle kontrol et.</span>');
      prompt.textContent = 'Şimdi ikinci masaya dokun.';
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
      showModel('<div class="school-notice-preview" aria-label="One visitor guide at the school entrance"><strong>WELCOME DESK</strong><div class="notice-scan-lines"><span>COUNT <b>One guide</b></span><span>PLACE <b>School entrance</b></span><span>ROLE <b>Helps a visitor</b></span></div></div><span>Okul giriş salonundaki rehber rozetini dünyada bulup dokun. Sahnedeki tek kişi ipucunu gördükten sonra cümle parçasını eşleştir.</span>');
      prompt.textContent = 'Giriş salonunda tek rehber rozetini bulup dokun.';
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
      showModel('<div class="school-notice-preview" aria-label="Four class posters celebration board"><strong>CELEBRATION BOARD</strong><div class="notice-scan-lines"><span>COUNT <b>Inspect each poster</b></span><span>TOPIC <b>School celebration</b></span><span>NEW SENTENCE <b>Build with word tiles</b></span></div></div><span>İpucu gizli. Kutlama panosundaki parlayan afişlere tek tek dokun; saydığın her afiş yeşil işaretlenecek.</span>');
      prompt.textContent = 'İlk parlayan sınıf afişine dokun.';
      return;
    }
    if (['grammar-transfer-count-2', 'grammar-transfer-count-3', 'grammar-transfer-count-4'].includes(state.stage)) {
      const counted = state.stage === 'grammar-transfer-count-2' ? 1 : state.stage === 'grammar-transfer-count-3' ? 2 : 3;
      showModel(`<div class="school-notice-preview" aria-label="Count the class celebration posters"><strong>CELEBRATION BOARD</strong><div class="notice-scan-lines"><span>COUNT <b>${counted} / 4</b></span></div></div><span>Şimdiye kadar ${counted} afiş saydın. Sıradaki parlayan afişe dokun ve panodaki toplamı gör.</span>`);
      prompt.textContent = 'Sıradaki parlayan afişe dokun.';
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
    if (state.stage === 'writing-leader-transfer-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR CLASS LEADER NOTE</strong><div class="notice-scan-lines"><span>READER <b>Student team</b></span><span>DUTY <b>Put flags on the stage</b></span><span>WHEN + WHERE <b>9:00 · Assembly hall</b></span></div></div><label class="lesson-draft-label" for="leader-transfer-draft">Bu kanıtları kullanarak kendi kısa İngilizce notunu yaz.</label><textarea class="lesson-draft-input" id="leader-transfer-draft" maxlength="180" rows="3" autocomplete="off" spellcheck="true" aria-describedby="leader-transfer-draft-note"></textarea><small id="leader-transfer-draft-note">Gerçek adını veya özel bilgini yazma. Metin kaydedilmez ve otomatik puanlanmaz.</small>');
      prompt.textContent = 'Notunda öğrenci ekibine seslen, bayrak görevini ve karttaki yer/zaman bilgisini kendi sözlerinle aktar.';
      addAction('Taslağımı yazdım ve kontrol ettim', 'submit-class-leader-message-draft');
      const draftInput = model.querySelector('#leader-transfer-draft');
      const submitDraft = choices.querySelector('[data-ga-action="submit-class-leader-message-draft"]');
      if (draftInput && submitDraft) {
        submitDraft.disabled = !draftInput.value.trim();
        draftInput.addEventListener('input', () => { submitDraft.disabled = !draftInput.value.trim(); });
      }
      const lessonScroll = document.getElementById('lesson-scroll');
      if (lessonScroll) lessonScroll.scrollTop = lessonScroll.scrollHeight;
      return;
    }
    if (state.stage === 'writing-leader-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Class leader message evidence"><strong>CLASS LEADER · DUTY NOTE</strong><div class="notice-scan-lines"><span>Reader <b>Student helpers</b></span><span>Duty <b>Put flags on the stage</b></span><span>When + where <b>Assembly hall · 9:00</b></span></div></div><span>Kendi notunu yazma adımını tamamladın. Uygulama metni kaydetmedi veya puanlamadı; yazma ustalığı için öğretmen incelemesi gerekir.</span>');
      prompt.textContent = 'Kaydedilmeyen taslak alıştırması tamamlandı; bu seviye otomatik bağımsız ustalık puanı vermez.';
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
    if (state.stage === 'writing-assembly-transfer-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR NEW MESSAGE</strong><div class="notice-scan-lines"><span>Source: Monday · 8:30 · Main hall · Class flag</span><span>Reader: Class helpers</span></div></div><span>Artık parçaları seçmek yerine, sınıf yardımcılarına kendi kısa mesajını yaz. Saat, yer ve getirilecek eşyayı kaynak kartından kullan.</span>');
      prompt.textContent = 'Kendi cümlelerini yaz. Gerçek kişi adı veya özel bilgi ekleme.';
      model.insertAdjacentHTML('beforeend', '<label class="lesson-draft-label" for="assembly-transfer-draft">Write your own message to the class helpers.</label><textarea class="lesson-draft-input" id="assembly-transfer-draft" maxlength="180" rows="3" autocomplete="off" spellcheck="true" aria-describedby="assembly-transfer-draft-note"></textarea><small id="assembly-transfer-draft-note">Use the source facts (Monday, 8:30, main hall, class flag). Show it to your teacher or partner before finishing. Your text is not stored or automatically scored.</small>');
      addAction('I showed and checked my message', 'submit-assembly-helper-message-draft');
      const draftInput = model.querySelector('#assembly-transfer-draft');
      const submitDraft = choices.querySelector('[data-ga-action="submit-assembly-helper-message-draft"]');
      if (draftInput && submitDraft) {
        submitDraft.disabled = !draftInput.value.trim();
        draftInput.addEventListener('input', () => { submitDraft.disabled = !draftInput.value.trim(); });
      }
      const lessonScroll = document.getElementById('lesson-scroll');
      if (lessonScroll) lessonScroll.scrollTop = lessonScroll.scrollHeight;
      return;
    }
    if (state.stage === 'writing-assembly-transfer-complete') {
      showModel('<div class="school-notice-preview" aria-label="Assembly helper message evidence"><strong>MONDAY · ASSEMBLY SOURCE</strong><div class="notice-scan-lines"><span>Source facts: 8:30 · Main hall · Class flag</span><span>Reader: Class helpers</span></div></div><span>Kendi mesajını yazma adımını tamamladın. Metin saklanmadı veya otomatik puanlanmadı; bağımsız yazma ustalığı için öğretmen incelemesi gerekir.</span>');
      prompt.textContent = 'Kaydedilmeyen yeni bağlam mesajı tamamlandı; otomatik bağımsız ustalık puanı verilmedi.';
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
    if (state.stage === 'speaking-expression-transfer-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR ASSEMBLY MESSAGE</strong><div class="notice-scan-lines"><span>READER <b>Class helpers</b></span><span>WHY <b>Prepare the assembly hall</b></span><span>NOTICE <b>Main hall · 8:30 · flag and chairs</b></span></div></div><span>Parçaları artık sen birleştir: sınıf yardımcılarına kendi kısa mesajını yaz. Duyurudaki yer, saati ve gerekli eşyaları kullan.</span>');
      prompt.textContent = 'Kendi mesajını İngilizce yaz. Gerçek ad veya özel bilgi ekleme.';
      model.insertAdjacentHTML('beforeend', '<label class="lesson-draft-label" for="s2-assembly-message-draft">Write your own message to the class helpers.</label><textarea class="lesson-draft-input" id="s2-assembly-message-draft" maxlength="180" rows="3" autocomplete="off" spellcheck="true" aria-describedby="s2-assembly-message-draft-note"></textarea><small id="s2-assembly-message-draft-note">Use the notice facts: Monday · 8:30 · main hall · flag and chairs. Your text stays on this screen; it is not saved or automatically scored. Show it to a teacher or partner for feedback.</small>');
      addAction('I wrote and checked my message', 'submit-s2-assembly-message-draft');
      const draftInput = model.querySelector('#s2-assembly-message-draft');
      const submitDraft = choices.querySelector('[data-ga-action="submit-s2-assembly-message-draft"]');
      if (draftInput && submitDraft) {
        submitDraft.disabled = !draftInput.value.trim();
        draftInput.addEventListener('input', () => { submitDraft.disabled = !draftInput.value.trim(); });
      }
      document.getElementById('lesson-scroll')?.scrollTo({ top: document.getElementById('lesson-scroll').scrollHeight });
      return;
    }
    if (state.stage === 'speaking-expression-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY HELPER MESSAGE PLAN</strong><div class="notice-scan-lines"><span>WHO <b>Class helpers</b></span><span>WHY <b>Prepare the hall</b></span><span>WHEN & WHERE <b>Main hall · 8:30</b></span><span>REQUEST <b>Bring a chair and help with the flag</b></span></div></div><span>Kendi mesajını yazdın ve kaynak ayrıntılarıyla kontrol ettin. Metin saklanmadı veya otomatik puanlanmadı; bağımsız İngilizce üretim kanıtı için öğretmen/partner geri bildirimi gerekir.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Özgün mesaj taslağı tamamlandı; otomatik bağımsız ustalık puanı verilmedi.' : 'Düzeltilmiş plan ve özgün taslak tamamlandı; otomatik bağımsız ustalık puanı verilmedi.';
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
    if (state.stage === 'speaking-content-transfer-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR REPUBLIC DAY MESSAGE</strong><div class="notice-scan-lines"><span>Reader <b>Class helpers</b></span><span>Purpose <b>Prepare the entrance display</b></span><span>Evidence <b>Flags beside the board · 10:00</b></span></div></div><span>Şimdi parçaları kendi kısa mesajında birleştir. Mesajını öğretmenine veya eşine göster; metin kaydedilmez ve otomatik puanlanmaz.</span>');
      prompt.textContent = 'Kendi kısa mesajını yaz. Gerçek kişi adı veya özel bilgi ekleme.';
      model.insertAdjacentHTML('beforeend', '<label class="lesson-draft-label" for="republic-day-message-draft">Write your own message to the class helpers.</label><textarea class="lesson-draft-input" id="republic-day-message-draft" maxlength="180" rows="3" autocomplete="off" spellcheck="true" aria-describedby="republic-day-message-draft-note"></textarea><small id="republic-day-message-draft-note">Use the celebration evidence from the scene. Show your draft to a teacher or partner before finishing. Your text is not stored or automatically scored.</small>');
      addAction('I showed and checked my message', 'submit-republic-day-helper-message-draft');
      const draftInput = model.querySelector('#republic-day-message-draft');
      const submitDraft = choices.querySelector('[data-ga-action="submit-republic-day-helper-message-draft"]');
      if (draftInput && submitDraft) {
        submitDraft.disabled = !draftInput.value.trim();
        draftInput.addEventListener('input', () => { submitDraft.disabled = !draftInput.value.trim(); });
      }
      const lessonScroll = document.getElementById('lesson-scroll');
      if (lessonScroll) lessonScroll.scrollTop = lessonScroll.scrollHeight;
      return;
    }
    if (state.stage === 'speaking-content-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>REPUBLIC DAY HELPER PLAN</strong><div class="notice-scan-lines"><span>FORM <b>Celebration helper note</b></span><span>ORDER <b>Greeting → purpose → supported detail</b></span><span>VISUAL <b>Flags by entrance display</b></span><span>CLOSING <b>Can you help set up the flags?</b></span></div></div><span>Mesaj taslağın yazıldı ve öğretmen/eş incelemesine gösterildi. Metin kaydedilmedi veya otomatik puanlanmadı; bu adım sözlü performansı ölçmez.</span>');
      prompt.textContent = 'Bağımsız plan tamamlandı; taslak öğretmen/eş incelemesi olmadan puanlanmaz.';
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
      addAction('Continue to “Can you describe your school?”', 'start-school-description-map');
      return;
    }

    if (state.stage === 'school-description-ready') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · QUICK PROFILE</strong><div class="notice-scan-lines"><span>VIEW <b>A friendly school near the river</b></span><span>LIBRARY <b>Behind the main hall</b></span><span>GARDEN <b>Beside the east entrance</b></span><span>SCIENCE ROOM <b>Next to the library</b></span></div></div><span>Önce profili hızlıca tara; sonra her ipucunu okul planındaki doğru yere yerleştir. Bu konu öğretmeninin verdiği sınav başlığıdır; MEB sorusu değildir.</span>');
      prompt.textContent = 'Maple School profilini incele. Örnek: “behind the main hall” bir yer ilişkisi verir; metni baştan sona çevirmeden ana ipuçlarını bul.';
      addAction('Read the profile and open the campus map', 'inspect-fictional-school-profile');
      return;
    }
    if (state.stage === 'school-description-library') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · CAMPUS PLAN</strong><div class="notice-scan-lines"><span>HALL <b>Centre · main building</b></span><span>LIBRARY <b>Behind the main hall</b></span><span>GARDEN <b>Beside east entrance</b></span><span>SCIENCE <b>Next to library</b></span></div></div><span>İlk yer ipucunu eşleştir. “Behind the main hall” ifadesi, binanın arka tarafındaki tesis adını bulmana yardım eder.</span>');
      prompt.textContent = state.listeningMistakes ? 'Yanlış yerleşimde “behind” sözcüğünü ve main hall bilgisini yeniden tara; ipucu kütüphaneyi anlatıyor.' : 'Haritaya ilk tesis jetonunu yerleştir: main hall arkasındaki yer hangisi?';
      addAction('Library · behind the main hall', 'place-library-on-school-map'); addAction('Playground · behind the main hall', 'place-playground-on-school-map');
      return;
    }
    if (state.stage === 'school-description-garden') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · CAMPUS PLAN</strong><div class="notice-scan-lines"><span>LIBRARY <b>Placed · behind the hall</b></span><span>GARDEN <b>Beside the east entrance</b></span><span>SCIENCE <b>Next to the library</b></span></div></div><span>İkinci ipucunda “beside” yan yana olmayı anlatır. Girişin doğu tarafındaki alanı profile göre adlandır.</span>');
      prompt.textContent = state.listeningMistakes ? '“Beside the east entrance” ipucunu kullan; öğle yemeği yeri metinde geçmiyor.' : 'Doğu girişinin yanındaki alana hangi tesis jetonunu yerleştirirsin?';
      addAction('Garden · beside the east entrance', 'place-garden-on-school-map'); addAction('Lunch room · beside the east entrance', 'place-lunch-room-on-school-map');
      return;
    }
    if (state.stage === 'school-description-science') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · CAMPUS PLAN</strong><div class="notice-scan-lines"><span>LIBRARY <b>Placed · behind the hall</b></span><span>GARDEN <b>Placed · east entrance</b></span><span>SCIENCE <b>Next to the library</b></span></div></div><span>Son tesis, kütüphaneyle yan yana. Metinde adı verilen özel odayı seç; genel ana salonu karıştırma.</span>');
      prompt.textContent = state.listeningMistakes ? '“Next to the library” yakınlığı söyler; tesisin adı science room.' : 'Kütüphanenin yanındaki son tesisi yerleştir.';
      addAction('Science room · next to the library', 'place-science-room-on-school-map'); addAction('Main hall · next to the library', 'place-hall-on-school-map');
      return;
    }
    if (state.stage === 'school-description-order') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · DESCRIPTION STRIPS</strong><div class="notice-scan-lines"><span>GENERAL <b>Our school is a friendly place near the river.</b></span><span>FACILITIES <b>It has a library and a garden.</b></span><span>DETAIL <b>The science room is next to the library.</b></span></div></div><span>Artık ayrıntıları bir ziyaretçiye anlatacak kısa plana dönüştür. Genel görünüş önce gelir; tesis örnekleri onu destekler.</span>');
      prompt.textContent = 'Cümle parçalarını genel tanımdan destekleyici ayrıntılara doğru sırala.';
      addAction('Our school is a friendly place near the river. → It has a library and a garden. → The science room is next to the library.', 'order-school-description-strips');
      addAction('The science room is next to the library. → It has a library and a garden. → Our school is a friendly place near the river.', 'order-school-description-strips-missed');
      return;
    }
    if (state.stage === 'school-description-complete') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · DESCRIPTION PLAN READY</strong><div class="notice-scan-lines"><span>1 <b>General view</b></span><span>2 <b>Facilities</b></span><span>3 <b>Supporting location detail</b></span></div></div><span>Profil ipuçlarını harita yerleriyle eşleştirdin ve açıklamayı anlaşılır bir sıraya koydun. Bu rehberli görev bağımsız ustalık puanı vermez; yeni harita uygulaması ve öğretmen değerlendirmesi sonraki kapıdır.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Okul haritası ve açıklama planı tamamlandı.' : 'İpucu kullanarak düzeltme yaptın; bu görev tek başına bağımsız ustalık kanıtı sayılmaz.';
      addAction('Continue to the school timetable', 'start-school-time-clocks');
      return;
    }
    if (state.stage === 'school-time-ready') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · DAY SCHEDULE</strong><div class="notice-scan-lines"><span>GATES OPEN <b>8:00</b></span><span>LESSONS START <b>8:30</b></span><span>LESSONS FINISH <b>2:40</b></span></div></div><span>Bu örnekte okul rutini için “School starts at …” ve “School finishes at …” kalıplarını görüyoruz. Bunları analiz etmek yerine saat kanıtıyla kullanacağız.</span>');
      prompt.textContent = 'Çizelgeyi oku; önce derslerin başladığı saati, ardından bittiği saati analog saatlere ayarla.';
      addAction('Open the timetable clocks', 'inspect-fictional-school-timetable');
      return;
    }
    if (state.stage === 'school-time-opening') {
      showModel(`<div class="school-notice-preview"><strong>SET THE OPENING CLOCK</strong><div class="notice-scan-lines"><span>SCHEDULE <b>Lessons start at 8:30</b></span><span>LANGUAGE <b>School starts at …</b></span></div></div><span>${state.listeningMistakes ? 'Saat 8:30 olmalı. Uzun ibre 6 üzerinde; kısa ibre 8 ile 9 arasındadır.' : 'Saat ibrelerini sürükle. 8:30’da uzun ibre 6’yı, kısa ibre 8 ile 9 arasındaki yeri gösterir.'}</span>`);
      prompt.textContent = 'Çizelgeden açılış saatini analog saate aktar.';
      renderAnalogClock(8,30,'check-opening-clock');
      return;
    }
    if (state.stage === 'school-time-closing') {
      showModel(`<div class="school-notice-preview"><strong>SET THE FINISH CLOCK</strong><div class="notice-scan-lines"><span>SCHEDULE <b>Lessons finish at 2:40</b></span><span>LANGUAGE <b>School finishes at …</b></span></div></div><span>${state.listeningMistakes ? 'Derslerin bitişi 2:40. Uzun ibre 8’i gösterir; kısa ibre 2’yi geçmiş olmalıdır.' : 'İki ibreyi sürükleyerek 2:40’ı göster. Uzun ibre 8’de; kısa ibre 2’yi biraz geçmiş yerde olmalı.'}</span>`);
      prompt.textContent = 'Bu kez bitiş saatini ayrı bir analog saate kur.';
      renderAnalogClock(2,40,'check-closing-clock');
      return;
    }
    if (state.stage === 'school-time-route') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · DAY ROUTE</strong><div class="notice-scan-lines"><span>FIRST <b>School starts at 8:30</b></span><span>LAST <b>School finishes at 2:40</b></span></div></div><span>İki saati de ayarladın. Şimdi kalıpları okul gününün zaman çizgisine bağla: başlangıç önce, bitiş sonra gelir.</span>');
      prompt.textContent = 'Başlangıç ve bitiş cümlelerini okul günü sırasına yerleştir.';
      addAction('School starts at 8:30 → School finishes at 2:40', 'order-school-day-route');
      addAction('School finishes at 2:40 → School starts at 8:30', 'order-school-day-route-missed');
      return;
    }
    if (state.stage === 'school-time-complete') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · TIMETABLE REPAIRED</strong><div class="notice-scan-lines"><span>START <b>8:30 · clock set</b></span><span>FINISH <b>2:40 · clock set</b></span><span>ROUTE <b>Start → finish</b></span></div></div><span>İki saat çizelgeyle eşleşti ve “starts at / finishes at” kalıpları yeni bir okul günü bağlamında kullanıldı. Bu hazırlık görevi bağımsız ustalık puanı vermez.</span>');
      prompt.textContent = state.listeningMistakes ? 'Saat veya sıra düzeltildi; bu rehberli deneme bağımsız ustalık sayılmaz.' : 'Saatler ve başlangıç/bitiş sırası doğru.';
      addAction('Begin the independent timetable challenge', 'start-new-school-timetable-transfer');
      return;
    }
    if (state.stage === 'school-time-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · INDEPENDENT DAY PLAN</strong><div class="notice-scan-lines"><span>LESSONS START <b>9:00</b></span><span>SCIENCE BREAK <b>11:00</b></span><span>LESSONS FINISH <b>3:15</b></span></div></div><span>Yeni okulun saatleri değişti. Yardım örneği kapandı; çizelge kanıtından başlayıp iki saati kendin ayarla ve günü sırala.</span>');
      prompt.textContent = 'Yeni çizelgeyi oku ve kendi okul günü rotanı hazırla.';
      addAction('Inspect the new timetable', 'inspect-new-school-timetable');
      return;
    }
    if (state.stage === 'school-time-transfer-opening') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · FIRST BELL</strong><div class="notice-scan-lines"><span>LESSONS START <b>9:00</b></span><span>YOUR SENTENCE <b>School starts at …</b></span></div></div><span>Bu yeni çizelgedeki kanıtı kullan. Kısa ibre saati, uzun ibre dakikayı gösterir.</span>');
      prompt.textContent = 'Derslerin başladığı saati yeni çizelgeden analog saate aktar.';
      renderAnalogClock(9,0,'check-transfer-opening-clock','miss-transfer-opening-clock');
      return;
    }
    if (state.stage === 'school-time-transfer-closing') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · LAST BELL</strong><div class="notice-scan-lines"><span>LESSONS FINISH <b>3:15</b></span><span>YOUR SENTENCE <b>School finishes at …</b></span></div></div><span>İkinci çizelge kanıtı farklı bir saatte. Uzun ibre 3’ü, kısa ibre 3’ü geçmiş yeri gösterir.</span>');
      prompt.textContent = 'Derslerin bittiği saati analog saate kendin ayarla.';
      renderAnalogClock(3,15,'check-transfer-closing-clock','miss-transfer-closing-clock');
      return;
    }
    if (state.stage === 'school-time-transfer-route') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · DAY ROUTE</strong><div class="notice-scan-lines"><span>START <b>9:00</b></span><span>SCIENCE BREAK <b>11:00</b></span><span>FINISH <b>3:15</b></span></div></div><span>İki yeni saati saat yüzünde kurdun. Son kanıt olarak günün üç durağını kendi zaman çizgine yerleştir.</span>');
      prompt.textContent = 'Başlangıç, ara ve bitiş duraklarını kronolojik sıraya koy.';
      addAction('School starts at 9:00 → Science break is at 11:00 → School finishes at 3:15', 'order-transfer-school-day-route');
      addAction('Science break is at 11:00 → School finishes at 3:15 → School starts at 9:00', 'order-transfer-school-day-route-missed');
      return;
    }
    if (state.stage === 'school-time-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · ROUTE REPAIRED</strong><div class="notice-scan-lines"><span>START <b>9:00 · set from evidence</b></span><span>BREAK <b>11:00 · middle of the day</b></span><span>FINISH <b>3:15 · set from evidence</b></span></div></div><span>Yeni okul çizelgesini ayrı saatlerde uyguladın. Başlangıç, ara ve bitişi saat kanıtına göre sıraladın.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız aktarım doğru tamamlandı.' : 'Bu aktarımda düzeltme kullandın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to the school activity board', 'start-school-activity-board');
      return;
    }
    if (state.stage === 'school-activity-ready') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · ACTIVITY BOARD</strong><div class="notice-scan-lines"><span>LIBRARY VISIT <b>new comics</b></span><span>SCIENCE CLUB <b>small experiments</b></span><span>SPORTS PRACTICE <b>play as a team</b></span></div></div><span>Örnek: “I like the library visit because I can read new comics.” “Because” sonrasındaki neden seçtiğin etkinliği açıklamalı. Sevdiğin etkinliğin hangisi olduğu için puan kırılmaz.</span>');
      prompt.textContent = 'Etkinlik panosunu aç; bir etkinlik seç ve onu açıklayan nedeni bul.';
      addAction('Open the activity board', 'inspect-school-activity-board');
      return;
    }
    if (state.stage === 'school-activity-guided-choose') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · PICK AN ACTIVITY</strong><div class="notice-scan-lines"><span>LIBRARY VISIT <b>read new comics</b></span><span>SCIENCE CLUB <b>try experiments</b></span><span>SPORTS PRACTICE <b>play with classmates</b></span></div></div><span>Herhangi bir etkinliği seçebilirsin. Bir sonraki panoda nedenin seçiminle eşleşip eşleşmediğini kontrol edeceğiz.</span>');
      prompt.textContent = 'Bir etkinlik kartını tahtaya taşı.';
      addAction('Library visit', 'choose-guided-library-visit'); addAction('Science club', 'choose-guided-science-club'); addAction('Sports practice', 'choose-guided-sports-practice');
      return;
    }
    if (state.stage.startsWith('school-activity-guided-') && state.stage.endsWith('-reason')) {
      const library = state.stage.includes('library'), science = state.stage.includes('science');
      const activity = library ? 'library visit' : science ? 'science club' : 'sports practice';
      const good = library ? 'read a new comic' : science ? 'try a small experiment' : 'play with my classmates';
      const other = library ? 'practise basketball' : science ? 'read quietly in the library' : 'care for the school garden';
      showModel(`<div class="school-notice-preview"><strong>GUIDED · MATCH A REASON</strong><div class="notice-scan-lines"><span>MY ACTIVITY <b>${activity}</b></span><span>REASON A <b>${good}</b></span><span>REASON B <b>${other}</b></span></div></div><span>“Because” cevabın nedenini söyler. Etkinlik ayrıntısını gerçekten açıklayan kartı seç; sevdiğin etkinliğin türü önemli değil.</span>`);
      prompt.textContent = state.listeningMistakes ? 'İpucu: “because” sonrasında seçtiğin etkinlikte gerçekten yapabileceğin bir şey söyle.' : 'Seçtiğin etkinliği açıklayan neden kartını panoya yerleştir.';
      addAction(`Because I can ${good}`, library ? 'reason-guided-library-visit' : science ? 'reason-guided-science-club' : 'reason-guided-sports-practice'); addAction(`Because I can ${other}`, 'reason-guided-activity-mismatch');
      return;
    }
    if (state.stage.startsWith('school-activity-guided-') && state.stage.endsWith('-sentence')) {
      const library = state.stage.includes('library'), science = state.stage.includes('science');
      const activity = library ? 'the library visit' : science ? 'science club' : 'sports practice';
      const good = library ? 'read new comics' : science ? 'try experiments' : 'play with my classmates';
      const other = library ? 'practise basketball' : science ? 'read quietly in the library' : 'care for plants';
      showModel(`<div class="school-notice-preview"><strong>GUIDED · BUILD YOUR REASON</strong><div class="notice-scan-lines"><span>ACTIVITY <b>${activity}</b></span><span>BECAUSE <b>${good}</b></span></div></div><span>Etkinlik ve nedeni tek mesajda birleştir. “I like … because …” kalıbında iki parça aynı tercihi anlatmalı.</span>`);
      prompt.textContent = 'Etkinlik ve onu destekleyen nedeni bir cümlede birleştir.';
      addAction(`I like ${activity} because I can ${good}.`, library ? 'build-guided-library-sentence' : science ? 'build-guided-science-sentence' : 'build-guided-sport-sentence'); addAction(`I like ${activity} because I can ${other}.`, 'build-guided-activity-sentence-mismatch');
      return;
    }
    if (state.stage === 'school-activity-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>ACTIVITY MESSAGE · READY</strong><div class="notice-scan-lines"><span>ACTIVITY <b>your choice</b></span><span>REASON <b>supports that choice</b></span></div></div><span>Senin sevdiğin etkinlik doğru cevap olarak dayatılmadı. Yalnızca nedeninin etkinliği açıklayıp açıklamadığına baktık.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme yaptın; yeni panodaki temiz uygulama bağımsız aktarımı gösterecek.' : 'Etkinlik ve nedeni birbirini destekliyor.';
      addAction('Try a new activity board', 'start-new-activity-board-transfer');
      return;
    }
    if (state.stage === 'school-activity-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · NEW ACTIVITIES</strong><div class="notice-scan-lines"><span>ART STUDIO <b>make a poster</b></span><span>SCHOOL GARDEN <b>care for seedlings</b></span><span>MUSIC GROUP <b>practise a song</b></span></div></div><span>Yeni okul, yeni etkinlikler. Önce bir tane seç; ardından daha önce görmediğin nedenlerden uygun olanı seçip mesajını kur.</span>');
      prompt.textContent = 'Yeni okulun panosunu aç ve farklı bağlamdaki etkinlikleri incele.';
      addAction('Open the new school activity board', 'inspect-new-activity-board');
      return;
    }
    if (state.stage === 'school-activity-transfer-choose') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · ACTIVITY BOARD</strong><div class="notice-scan-lines"><span>ART STUDIO <b>make a poster</b></span><span>SCHOOL GARDEN <b>care for seedlings</b></span><span>MUSIC GROUP <b>practise a song</b></span></div></div><span>Bu okulda sevdiğin bir etkinliği seç. Tercihinin kendisi puanlanmayacak; yalnızca gerekçenin seçiminle tutarlı olup olmadığını göstereceksin.</span>');
      prompt.textContent = 'Yeni okul panosunda bir etkinlik seç.';
      addAction('Art studio', 'choose-transfer-art-studio'); addAction('School garden', 'choose-transfer-school-garden'); addAction('Music group', 'choose-transfer-music-group');
      return;
    }
    if (state.stage.startsWith('school-activity-transfer-') && state.stage.endsWith('-reason')) {
      const art = state.stage.includes('art'), garden = state.stage.includes('garden');
      const activity = art ? 'art studio' : garden ? 'school garden' : 'music group';
      const good = art ? 'design a colourful poster' : garden ? 'look after the seedlings' : 'practise a new song';
      const other = art ? 'water the seedlings' : garden ? 'sing with the music group' : 'design a poster';
      showModel(`<div class="school-notice-preview"><strong>TRANSFER · NEW REASONS</strong><div class="notice-scan-lines"><span>MY ACTIVITY <b>${activity}</b></span><span>REASON A <b>${good}</b></span><span>REASON B <b>${other}</b></span></div></div><span>Bu yeni panoda aynı “because” fikrini farklı okul etkinliklerine uygula. Neden, seçtiğin etkinlikteki işi açıklamalı.</span>`);
      prompt.textContent = 'Yeni etkinliği gerçekten açıklayan nedeni bul.';
      addAction(`Because I can ${good}`, art ? 'reason-transfer-art-studio' : garden ? 'reason-transfer-school-garden' : 'reason-transfer-music-group'); addAction(`Because I can ${other}`, 'reason-transfer-activity-mismatch');
      return;
    }
    if (state.stage.startsWith('school-activity-transfer-') && state.stage.endsWith('-sentence')) {
      const art = state.stage.includes('art'), garden = state.stage.includes('garden');
      const activity = art ? 'the art studio' : garden ? 'the school garden' : 'the music group';
      const good = art ? 'design a colourful poster' : garden ? 'look after seedlings' : 'practise a new song';
      const other = art ? 'water the seedlings' : garden ? 'sing with the music group' : 'design a poster';
      showModel(`<div class="school-notice-preview"><strong>TRANSFER · BUILD A NEW MESSAGE</strong><div class="notice-scan-lines"><span>ACTIVITY <b>${activity}</b></span><span>BECAUSE <b>${good}</b></span></div></div><span>Yeni bağlamdaki seçimini destekleyen bir “I like … because …” cümlesi kur.</span>`);
      prompt.textContent = 'Etkinlik ve nedenini yeni mesajında birleştir.';
      addAction(`I like ${activity} because I can ${good}.`, art ? 'build-transfer-art-sentence' : garden ? 'build-transfer-garden-sentence' : 'build-transfer-music-sentence'); addAction(`I like ${activity} because I can ${other}.`, 'build-transfer-activity-sentence-mismatch');
      return;
    }
    if (state.stage === 'school-activity-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · MESSAGE BUILT</strong><div class="notice-scan-lines"><span>ACTIVITY <b>new choice</b></span><span>BECAUSE <b>new supporting reason</b></span></div></div><span>Seçtiğin etkinliği yeni bağlamda, onu açıklayan bir nedenle ilişkilendirdin.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız yeni okul aktarımı doğru tamamlandı.' : 'Bu aktarımda düzeltme yaptın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to school rules', 'start-school-rules-board');
      return;
    }
    if (state.stage === 'school-rules-ready') {
      showModel('<div class="school-notice-preview"><strong>CLASSROOM · RULE BOARD</strong><div class="notice-scan-lines"><span>TEACHER SPEAKS <b>listen</b></span><span>CORRIDOR <b>walk safely</b></span><span>NEW CONTEXT <b>lab · queue</b></span></div></div><span>Bir okul kuralı, ortak güvenliği ve öğrenmeyi destekleyen eylemi açıklar. Örnek: “Students must listen when the teacher is speaking.” Buradaki must/mustn’t kalıbı öğretmeninin verdiği sınav konusu olarak çalışılıyor; resmî MEB tema sayfası bu kalıbı ayrıca doğrulamıyor.</span>');
      prompt.textContent = 'Sınıf panosunu incele ve kuralları durumlarla eşleştir.';
      addAction('Inspect the classroom rule board', 'inspect-school-rules-board');
      return;
    }
    if (state.stage === 'school-rules-guided-listen') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · TEACHER IS SPEAKING</strong><div class="notice-scan-lines"><span>GOOD FOR LEARNING <b>listen</b></span><span>BREAKS THE RULE <b>shout</b></span></div></div><span>“Must” gerekli eylemi; “mustn’t” yapılmaması gereken eylemi anlatır. Öğretmen konuşurken dinlemek öğrenmeyi sürdürür, bağırmak dersi böler.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Sınıfın öğrenmeye devam etmesini sağlayan eylemi düşün.' : 'Öğretmen konuşurken hangi eylem sınıf kuralına uyar?';
      addAction('Listen while the teacher is speaking', 'place-listen-rule-on-board');
      addAction('Shout while the teacher is speaking', 'place-shout-rule-on-board');
      return;
    }
    if (state.stage === 'school-rules-guided-walk') {
      showModel('<div class="school-notice-preview"><strong>GUIDED · BUSY CORRIDOR</strong><div class="notice-scan-lines"><span>SAFE ACTION <b>walk</b></span><span>UNSAFE ACTION <b>run</b></span></div></div><span>Aynı anlam ayrımını yeni bir okul anında kullan: kalabalık koridorda yürümek çarpışma riskini azaltır; koşmak riski artırır.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Kalabalık koridorda hangi hareket çarpışma riskini azaltır?' : 'Koridordaki güvenli eylemi seç.';
      addAction('Walk in the corridor', 'place-walk-rule-on-board');
      addAction('Run in the corridor', 'place-run-rule-on-board');
      return;
    }
    if (state.stage === 'school-rules-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>RULES · GUIDED PRACTICE</strong><div class="notice-scan-lines"><span>CLASSROOM <b>listen</b></span><span>CORRIDOR <b>walk safely</b></span></div></div><span>İki farklı durumdaki eylemi ve sonucunu eşleştirdin. Şimdi yeni bir okulda yardımsız uygula.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Rehberli iki kural doğru eşleşti.' : 'Düzeltme yaptın; aktarım bölümünde yeni durumlarla yeniden dene.';
      addAction('Try new school situations', 'start-new-school-rules-transfer');
      return;
    }
    if (state.stage === 'school-rules-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · NEW SITUATIONS</strong><div class="notice-scan-lines"><span>SCIENCE LAB <b>protect your eyes</b></span><span>LUNCH QUEUE <b>take turns</b></span></div></div><span>Yeni okulda önce laboratuvar, sonra yemek kuyruğu durumu gelecek. Her seçimde eylemin sonucunu düşün; önceki sınıf örneklerini kopyalama.</span>');
      prompt.textContent = 'Yeni durum panosunu aç ve kuralları uygula.';
      addAction('Open the new situation board', 'inspect-new-school-rules-board');
      return;
    }
    if (state.stage === 'school-rules-transfer-lab') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · SCIENCE LAB</strong><div class="notice-scan-lines"><span>PROTECT YOUR EYES <b>wear safety goggles</b></span><span>RISKY ACTION <b>touch lab tools</b></span></div></div><span>Yeni laboratuvar durumunda güvenlik sonucunu düşün: göz koruması, deney sıçramalarına karşı korur.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Gözleri deney sıçramalarından hangi eşya korur?' : 'Laboratuvardaki güvenli kuralı panoya yerleştir.';
      addAction('Wear safety goggles', 'place-goggles-rule-on-board');
      addAction('Touch the lab tools without permission', 'place-touch-tools-rule-on-board');
      return;
    }
    if (state.stage === 'school-rules-transfer-queue') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · LUNCH QUEUE</strong><div class="notice-scan-lines"><span>FAIR TURN <b>wait in line</b></span><span>UNFAIR ACTION <b>push forward</b></span></div></div><span>Son yeni durumda herkesin sırasını korumasını sağlayan eylemi seç. Bu, bağımsız aktarımın son adımıdır.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Herkesin sırasını koruyan eylem hangisi?' : 'Kuyrukta adil ve güvenli davranışı seç.';
      addAction('Wait in line', 'place-wait-line-rule-on-board');
      addAction('Push to the front', 'place-push-rule-on-board');
      return;
    }
    if (state.stage === 'school-rules-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · RULES APPLIED</strong><div class="notice-scan-lines"><span>SCIENCE LAB <b>goggles protect eyes</b></span><span>LUNCH QUEUE <b>waiting gives fair turns</b></span></div></div><span>Yeni laboratuvar ve kuyruk bağlamlarında okul kurallarını sonuçlarına göre uyguladın.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız aktarım doğru tamamlandı.' : 'Bu aktarımda düzeltme kullandın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to school responsibilities', 'start-school-responsibility-board');
      return;
    }
    if (state.stage === 'school-duty-ready') {
      showModel('<div class="school-notice-preview"><strong>MAPLE SCHOOL · HELPER STATIONS</strong><div class="notice-scan-lines"><span>LIBRARY HELPER <b>books and shelves</b></span><span>CLASS HELPER <b>worksheets and desks</b></span><span>NEW EVENT <b>welcome cards</b></span></div></div><span>Bir sorumluluk, okul rolüne ve görülen ihtiyaca uyan iştir. Örnek: kitaplar masada kaldıysa library helper onları rafa döndürür; bitmiş bir görev için ilgisiz bir işi seçmezsin.</span>');
      prompt.textContent = 'İpucu nesnelerini incele, sonra rolün uygun görevini seç.';
      addAction('Inspect the helper stations', 'inspect-school-responsibility-board');
      return;
    }
    if (state.stage === 'school-duty-guided-library') {
      showModel('<div class="school-notice-preview"><strong>ROLE 1 · LIBRARY HELPER</strong><div class="notice-scan-lines"><span>CLUE ON TABLES <b>storybooks remain</b></span><span>CLUE ON SHELF <b>empty spaces</b></span><span>RESPONSIBILITY <b>prepare for next class</b></span></div></div><span>İki nesne ipucunu birleştir: kitaplar kullanılmış, rafta yer var. Library helper için iki eylemden hangisi bu ihtiyacı çözer?</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Kitapları başka yere taşımak yerine boş raf yerlerini kullan.' : 'Kitap ve raf ipuçlarının desteklediği sorumluluğu seç.';
      addAction('Return the storybooks to the shelf', 'match-library-helper-to-return-books');
      addAction('Water the classroom plants', 'match-library-helper-to-water-plants');
      return;
    }
    if (state.stage === 'school-duty-guided-classroom') {
      showModel('<div class="school-notice-preview"><strong>ROLE 2 · CLASS HELPER</strong><div class="notice-scan-lines"><span>CLUE ON DESKS <b>worksheets are ready</b></span><span>CLUE BY BOARD <b>class is about to begin</b></span><span>RESPONSIBILITY <b>help classmates start</b></span></div></div><span>Bu kez farklı nesne ve rol ipuçları var. Sınıf başlayacak; masalarda çalışma kâğıtları hazır. Class helper hangi işi yapmalı?</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Masadaki çalışma kâğıtları bu rolün şu anki görevini gösteriyor.' : 'Class helper rolünü çalışma kâğıdı ipucuyla eşleştir.';
      addAction('Hand out the worksheets to classmates', 'match-class-helper-to-hand-out-worksheets');
      addAction('Move sports balls to the gym', 'match-class-helper-to-move-sports-balls');
      return;
    }
    if (state.stage === 'school-duty-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>HELPER BOARD · GUIDED</strong><div class="notice-scan-lines"><span>LIBRARY HELPER <b>returns books</b></span><span>CLASS HELPER <b>hands out worksheets</b></span></div></div><span>İki farklı rolü o anki nesne ipuçlarıyla eşleştirdin. Sıradaki okul etkinliği yeni görev ve yeni bir mesaj gerektiriyor.</span>');
      prompt.textContent = state.listeningMistakes ? 'Rehberli bölümde düzeltme yaptın; yeni etkinlikte temiz aktarım dene.' : 'Her iki rolün sorumluluğu, sahnedeki ihtiyaca uydu.';
      addAction('Try a new school event', 'start-new-school-duty-transfer');
      return;
    }
    if (state.stage === 'school-duty-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · VISITOR MORNING</strong><div class="notice-scan-lines"><span>EVENT HELPER <b>visitor cards at entrance</b></span><span>MESSAGE <b>who does what?</b></span></div></div><span>Yeni okulda yeni rol: ziyaretçiler gelmek üzere ve karşılama kartları giriş masasının yanında. Bu sorumluluğu seç, sonra bir cümlede kimin ne yaptığını kur.</span>');
      prompt.textContent = 'Etkinlik panosunu aç ve role uyan yeni görevi bul.';
      addAction('Open the visitor morning board', 'inspect-school-event-duty-board');
      return;
    }
    if (state.stage === 'school-duty-transfer-event') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · EVENT HELPER</strong><div class="notice-scan-lines"><span>OBJECT CLUE <b>welcome cards by entrance</b></span><span>ROLE CLUE <b>visitors arrive soon</b></span></div></div><span>Yeni okul etkinliğinde görev, nesne ve zaman ipuçlarına göre seçilir. Karşılama kartları ziyaretçiler gelmeden görünür olmalı.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Girişteki kartlar etkinlik görevlisinin işi; bitki bakımı bu ipucunu açıklamıyor.' : 'Event helper için kanıtla desteklenen görevi seç.';
      addAction('Place welcome cards at the entrance', 'match-event-helper-to-place-welcome-cards');
      addAction('Water the classroom plants', 'match-event-helper-to-water-plants');
      return;
    }
    if (state.stage === 'school-duty-transfer-sentence') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER · BUILD THE DUTY MESSAGE</strong><div class="notice-scan-lines"><span>ROLE <b>event helper</b></span><span>SUPPORTED ACTION <b>place welcome cards</b></span></div></div><span>Mesajda rolü ve sorumluluğu birleştir. Yeni bağlamdaki ipuçlarıyla desteklenen cümleyi kur.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Cümlenin eylemi, girişteki ziyaretçi kartı kanıtıyla aynı olmalı.' : 'Kimin ne yaptığını açıkça söyleyen mesajı kur.';
      addAction('I am the event helper. I place the welcome cards.', 'build-event-helper-duty-sentence');
      addAction('I am the event helper. I water the classroom plants.', 'build-event-helper-mismatch-sentence');
      return;
    }
    if (state.stage === 'school-duty-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>HILLSIDE SCHOOL · DUTY MESSAGE READY</strong><div class="notice-scan-lines"><span>ROLE <b>event helper</b></span><span>RESPONSIBILITY <b>places welcome cards</b></span></div></div><span>Yeni rolü ve sorumluluğu, okul sahnesindeki kanıtla eşleştirip kendi mesajında kurdun.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız rol-görev aktarımı tamamlandı.' : 'Bu aktarımda düzeltme kullandın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to the classroom tour', 'start-classroom-description-exploration');
      return;
    }
    if (state.stage === 'school-classroom-ready') {
      showModel('<div class="school-notice-preview"><strong>MAPLE CLASSROOM · ROOM TOUR</strong><div class="notice-scan-lines"><span>FRONT WALL <b>class board</b></span><span>LEFT WALL <b>large window</b></span><span>RIGHT SIDE <b>bookcase</b></span><span>FRONT OF CLASS <b>teacher desk</b></span></div></div><span>Bir sınıfı tarif ederken nesne adını ve yerini birlikte kullan. Örnek: “The board is on the front wall.” Kamerayı 3D oda içinde sürükleyip nesnelere dokunabilirsin; sol panel kamerayı döndürmez.</span>');
      prompt.textContent = 'Oda turunu başlat ve ipucunda anlatılan gerçek nesneyi 3D sahnede bul.';
      addAction('Start the room tour', 'inspect-the-classroom-room');
      return;
    }
    if (state.stage.startsWith('school-classroom-hunt-')) {
      const board = state.stage.endsWith('board'), window = state.stage.endsWith('window'), bookcase = state.stage.endsWith('bookcase');
      const item = board ? 'the classroom board' : window ? 'the large window' : bookcase ? 'the bookcase' : "the teacher's desk";
      const relation = board ? 'on the front wall' : window ? 'on the left wall' : bookcase ? 'beside the window on the right' : 'at the front of the class';
      const clue = board ? 'front wall' : window ? 'large glass and curtains' : bookcase ? 'shelves and books' : 'teacher chair and front workspace';
      showModel(`<div class="school-notice-preview"><strong>ROOM SCAN · ${board ? 'FRONT' : window ? 'LEFT' : bookcase ? 'RIGHT' : 'FRONT DESK'}</strong><div class="notice-scan-lines"><span>OBJECT <b>${item}</b></span><span>LOCATION <b>${relation}</b></span><span>VISUAL CLUE <b>${clue}</b></span></div></div><span>Oda görünüşünü çevirip sahnedeki ipucunu bul. Nesneye dokun; doğru konumu keşfedince kısa tarif cümlesini gör.</span>`);
      prompt.textContent = state.listeningMistakes ? 'İpucu: Nesne adını ve tarif edilen duvar/konumu birlikte kontrol et.' : `Sahnedeki ${item} nesnesini bul (${relation}).`;
      return;
    }
    if (state.stage === 'school-classroom-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>MAPLE CLASSROOM · TOUR COMPLETE</strong><div class="notice-scan-lines"><span>BOARD <b>front wall</b></span><span>WINDOW <b>left wall</b></span><span>BOOKCASE + DESK <b>right side · class front</b></span></div></div><span>Dört gerçek 3D nesneyi bulup adlarını konumlarıyla ilişkilendirdin. Şimdi yeni sınıfın planında üç farklı konum ipucunu bağımsız uygula.</span>');
      prompt.textContent = state.listeningMistakes ? 'Rehberli turda düzeltmeler yaptın; yeni planda temiz aktarım dene.' : 'Sınıftaki nesne-konum ilişkilerini keşfettin.';
      addAction('Open Pine Classroom plan', 'start-new-classroom-layout-transfer');
      return;
    }
    if (state.stage === 'school-classroom-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>PINE CLASSROOM · BLUEPRINT</strong><div class="notice-scan-lines"><span>OBJECTS <b>clock · shelves · desks</b></span><span>LOCATIONS <b>above board · beside window · room centre</b></span></div></div><span>Bu yeni sınıfta nesneler farklı bir düzenle yerleştiriliyor. Her nesneyi tarifteki yer ilişkisine göre plan üzerinde konumlandır.</span>');
      prompt.textContent = 'Pine Classroom planını aç.';
      addAction('Inspect the new classroom blueprint', 'inspect-new-classroom-layout');
      return;
    }
    if (state.stage.startsWith('school-classroom-transfer-') && ['school-classroom-transfer-clock','school-classroom-transfer-shelves','school-classroom-transfer-desks'].includes(state.stage)) {
      const clock = state.stage.endsWith('clock'), shelves = state.stage.endsWith('shelves');
      const object = clock ? 'the clock' : shelves ? 'the shelves' : 'the desks';
      const correct = clock ? 'above the board' : shelves ? 'beside the window' : 'in the middle of the room';
      const stepId = clock ? 'clock' : shelves ? 'shelf' : 'desk';
      showModel(`<div class="school-notice-preview"><strong>PINE CLASSROOM · PLACE THE OBJECT</strong><div class="notice-scan-lines"><span>OBJECT <b>${object}</b></span><span>CLUE <b>${correct}</b></span><span>PLAN <b>tap the matching area</b></span></div></div><span>Metindeki yer ilişkisini planla karşılaştır. Nesneyi sadece adından değil, tarifteki konumdan da bul.</span>`);
      prompt.textContent = state.listeningMistakes ? `İpucu: “${correct}” ifadesindeki yer sözcüklerini plana göre yeniden kontrol et.` : `Plan üzerinde ${object} için “${correct}” konumunu seç.`;
      return;
    }
    if (state.stage === 'school-classroom-transfer-description') {
      showModel('<div class="school-notice-preview"><strong>PINE CLASSROOM · DESCRIPTION STRIPS</strong><div class="notice-scan-lines"><span>GENERAL <b>Our classroom is bright and tidy.</b></span><span>OBJECT 1 <b>The clock is above the board.</b></span><span>OBJECT 2 <b>The shelves are beside the window; desks are in the middle.</b></span></div></div><span>Planı bir okurun anlayacağı kısa tarife dönüştür. Önce odanın genel görünüşünü, sonra kanıtladığın nesne-konum ayrıntılarını söyle.</span>');
      prompt.textContent = 'Genel sınıf cümlesini, konum ayrıntılarından önce sırala.';
      addAction('Our classroom is bright and tidy. → The clock is above the board. → The shelves are beside the window; desks are in the middle.', 'order-classroom-description');
      addAction('The shelves are beside the window; desks are in the middle. → The clock is above the board. → Our classroom is bright and tidy.', 'order-classroom-description-missed');
      return;
    }
    if (state.stage === 'school-classroom-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>PINE CLASSROOM · DESCRIPTION READY</strong><div class="notice-scan-lines"><span>ROOM <b>bright and tidy</b></span><span>LOCATIONS <b>clock above board · shelves beside window · desks in middle</b></span></div></div><span>Yeni sınıf planındaki üç konumu eşleştirip anlaşılır bir tarif sırasına koydun.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız sınıf tarifi aktarımı tamamlandı.' : 'Bu aktarımda düzeltme kullandın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to the pair or group activity', 'start-classroom-group-work');
      return;
    }
    if (state.stage === 'school-groups-ready') {
      showModel('<div class="school-notice-preview"><strong>ROUTE CLUE TEAM</strong><div class="notice-scan-lines"><span>CLUE CARDS <b>two classroom stops</b></span><span>ROLES <b>reader · time · route · sign</b></span></div></div><span>İki ipucunu çözmek için sınıf ekibini iki çift halinde çalıştırabilir ya da dört rolü ortak masada buluşturabilirsin. Bir düzeni diğerinden otomatik olarak üstün saymayacağız: göreve uyan gerekçeyi sen belirle.</span>');
      prompt.textContent = 'Dört görev rolünü iki çift halinde yerleştirerek karşılaştırmaya başla.';
      addAction('Inspect the route clue team board', 'inspect-group-work-task-board');
      return;
    }
    if (state.stage === 'school-groups-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>BUILD TWO PAIRS</strong><div class="notice-scan-lines"><span>PAIR A <b>reader + clock checker</b></span><span>PAIR B <b>route spotter + sign checker</b></span></div></div><span>Her çift farklı bir ipucu parçasını kontrol eder. İlk rolü kendi yerine koy; sonra kalan rolleri sırayla yerleştir.</span>');
      prompt.textContent = 'Reader rolünü Pair A’daki ilk koltuğa yerleştir.';
      addAction('Place the reader in Pair A, seat 1', 'place-reader-in-pair-seat');
      return;
    }
    if (/^school-groups-guided-pairs-[1-4]$/.test(state.stage)) {
      const index = Number(state.stage.slice(-1));
      const roles = ['Reader','Clock checker','Route spotter','Sign checker'];
      showModel('<div class="school-notice-preview"><strong>PAIR LAYOUT</strong><div class="notice-scan-lines"><span>PAIR A <b>two roles check one clue</b></span><span>PAIR B <b>two roles check the other clue</b></span></div></div><span>Rolleri iki çiftte topla. Her öğrenci kartı bir koltuğa taşınır; yerleşen roller sahnede görünür.</span>');
      prompt.textContent = state.listeningMistakes ? `İpucu: Pair A’da iki koltuk vardır; ${roles[index - 1]} rolü sıradaki boş koltuğa gitmeli.` : `${roles[index - 1]} rolünü ${index < 3 ? 'Pair A' : 'Pair B'} koltuğu ${index % 2 ? '1' : '2'} üzerine yerleştir.`;
      addAction('Pair A · seat 1', 'place-reader-in-pair-seat'); addAction('Pair A · seat 2', 'place-clock-checker-in-pair-seat'); addAction('Pair B · seat 1', 'place-route-spotter-in-pair-seat'); addAction('Pair B · seat 2', 'place-sign-checker-in-pair-seat');
      return;
    }
    if (state.stage === 'school-groups-guided-pairs-complete') {
      showModel('<div class="school-notice-preview"><strong>TWO PAIRS · TWO CLUES</strong><div class="notice-scan-lines"><span>PAIR A <b>checks clue 1</b></span><span>PAIR B <b>checks clue 2</b></span></div></div><span>İki çift aynı anda farklı ipuçlarını inceleyebilir. Şimdi dört rolün aynı masada iki ipucunu birlikte çapraz kontrol ettiği düzeni kur.</span>');
      prompt.textContent = 'Rolleri ortak masaya taşı.';
      addAction('Build the shared group arrangement', 'compare-pair-work-with-group-work');
      return;
    }
    if (state.stage === 'school-groups-guided-group-ready') {
      showModel('<div class="school-notice-preview"><strong>ONE SHARED TABLE</strong><div class="notice-scan-lines"><span>ALL FOUR ROLES <b>compare both clue cards together</b></span></div></div><span>Bu kez Reader rolünü ortak masaya yerleştir; ardından diğer üç rolü de aynı gruba getir.</span>');
      prompt.textContent = 'Reader rolünü ortak masanın ilk koltuğuna yerleştir.';
      addAction('Place the reader at shared seat 1', 'place-reader-at-shared-table');
      return;
    }
    if (/^school-groups-guided-group-[1-4]$/.test(state.stage)) {
      const index = Number(state.stage.slice(-1));
      const roles = ['Reader','Clock checker','Route spotter','Sign checker'];
      showModel('<div class="school-notice-preview"><strong>SHARED GROUP LAYOUT</strong><div class="notice-scan-lines"><span>WHOLE TEAM <b>checks both clues together</b></span><span>ALL FOUR <b>contribute to the route</b></span></div></div><span>Rolleri sırayla ortak masadaki koltuklara yerleştir. Her rolü tamamlayınca tahtadaki düzen değişir.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Ortak masa dört rolü de aynı ekipte toplar; sıradaki rolü boş koltuğa koy.' : `${roles[index - 1]} rolünü ortak masa koltuğu ${index} üzerine yerleştir.`;
      addAction('Shared table · seat 1', 'place-reader-at-shared-table'); addAction('Shared table · seat 2', 'place-clock-checker-at-shared-table'); addAction('Shared table · seat 3', 'place-route-spotter-at-shared-table'); addAction('Shared table · seat 4', 'place-sign-checker-at-shared-table');
      return;
    }
    if (state.stage === 'school-groups-guided-preference') {
      showModel('<div class="school-notice-preview"><strong>COMPARE THE CONSEQUENCES</strong><div class="notice-scan-lines"><span>PAIRS <b>split two clues across two teams</b></span><span>GROUP <b>everyone can compare the whole route</b></span></div></div><span>Her iki düzen de sınıf görevinde işe yarayabilir. Seçtiğin “I prefer…” ifadesini onu gerçekten destekleyen “because…” gerekçesiyle birleştir.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: “because” gerekçesi, seçtiğin düzenin sonucunu açıklamalı.' : 'Kendi tercihini ve o tercihe uyan gerekçeyi seç.';
      addAction('I prefer pairs because we can split the two clues.', 'prefer-pairs-because-clues-can-be-split'); addAction('I prefer pairs because everyone checks the whole route together.', 'prefer-pairs-because-everyone-checks-together'); addAction('I prefer a group because we can split the two clues.', 'prefer-group-because-clues-can-be-split'); addAction('I prefer a group because everyone checks the whole route together.', 'prefer-group-because-everyone-checks-together');
      return;
    }
    if (state.stage === 'school-groups-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>YOUR TEAM CHOICE</strong><div class="notice-scan-lines"><span>PAIR OPTION <b>split the two clues</b></span><span>GROUP OPTION <b>check the whole route together</b></span></div></div><span>Tercihini ve onunla tutarlı gerekçeyi eşleştirdin. Yeni bir welcome display görevinde seçtiğin düzeni baştan kur.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Rehberli karşılaştırma tamamlandı.' : 'Düzeltme kullandın; bağımsız aktarımda yeni görevi temiz dene.';
      addAction('Try the welcome display team task', 'start-new-welcome-display-task');
      return;
    }
    if (state.stage === 'school-groups-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW TASK · WELCOME DISPLAY</strong><div class="notice-scan-lines"><span>FOUR CLUES <b>entrance · room · time · sign</b></span><span>GOAL <b>prepare a clear welcome display</b></span></div></div><span>Yeni sınıf görevinde, yerleşimi ve gerekçeyi sen seç. İki çift farklı display ipuçlarını bölebilir; grup dört ipucunu birlikte karşılaştırabilir.</span>');
      prompt.textContent = 'Yeni welcome display görevi için bir ekip düzeni seç.';
      addAction('Build two pairs for the display', 'inspect-welcome-display-clue-card');
      return;
    }
    if (state.stage === 'school-groups-transfer-choice') {
      showModel('<div class="school-notice-preview"><strong>CHOOSE A TEAM STRUCTURE</strong><div class="notice-scan-lines"><span>PAIRS <b>divide the display clues</b></span><span>GROUP <b>check the whole welcome plan</b></span></div></div><span>Bu iki düzen de yeni göreve uygun olabilir. Birini seçip dört rolü sahnedeki koltuklara kendin yerleştir.</span>');
      prompt.textContent = 'Welcome display ekibini nasıl kuracaksın?';
      addAction('Choose pairs', 'choose-pairs-for-welcome-display'); addAction('Choose one group', 'choose-group-for-welcome-display');
      return;
    }
    if (/^school-groups-transfer-(pairs|group)-[1-4]$/.test(state.stage)) {
      const index = Number(state.stage.slice(-1));
      const isPairs = state.stage.includes('-pairs-');
      const roles = ['Reader','Clock checker','Route spotter','Sign checker'];
      const layout = isPairs ? 'two pairs' : 'one shared group';
      showModel(`<div class="school-notice-preview"><strong>WELCOME DISPLAY · ${isPairs ? 'PAIRS' : 'GROUP'}</strong><div class="notice-scan-lines"><span>TEAM <b>${layout}</b></span><span>ROLES <b>place all four on the board</b></span></div></div><span>Yeni display bağlamında dört rolü seçtiğin düzene yerleştir. Model görünmüyor; her rolü kendi koltuğuna sen taşı.</span>`);
      prompt.textContent = state.listeningMistakes ? `İpucu: Seçtiğin ${layout} düzenine göre sıradaki rolü uygun boş koltuğa koy.` : `${roles[index - 1]} rolünü ${isPairs ? index < 3 ? 'Pair A' : 'Pair B' : 'ortak grup'} koltuğu ${isPairs ? index % 2 ? 1 : 2 : index} üzerine yerleştir.`;
      if (isPairs) { addAction('Pair A · seat 1', 'place-reader-in-transfer-pair-seat'); addAction('Pair A · seat 2', 'place-clock-checker-in-transfer-pair-seat'); addAction('Pair B · seat 1', 'place-route-spotter-in-transfer-pair-seat'); addAction('Pair B · seat 2', 'place-sign-checker-in-transfer-pair-seat'); }
      else { addAction('Shared table · seat 1', 'place-reader-in-transfer-shared-group'); addAction('Shared table · seat 2', 'place-clock-checker-in-transfer-shared-group'); addAction('Shared table · seat 3', 'place-route-spotter-in-transfer-shared-group'); addAction('Shared table · seat 4', 'place-sign-checker-in-transfer-shared-group'); }
      return;
    }
    if (state.stage === 'school-groups-transfer-pair-reason' || state.stage === 'school-groups-transfer-group-reason') {
      const pairs = state.stage.endsWith('pair-reason');
      showModel(`<div class="school-notice-preview"><strong>WHY THIS STRUCTURE?</strong><div class="notice-scan-lines"><span>YOUR PLAN <b>${pairs ? 'two pairs' : 'one group'}</b></span><span>DISPLAY <b>entrance · room · time · sign clues</b></span></div></div><span>Yeni display görevini düşün. Yapılandırdığın ekibe uyan nedeni seç; model yanıt görünmüyor.</span>`);
      prompt.textContent = state.listeningMistakes ? `İpucu: ${pairs ? 'pairs split the clues' : 'a group checks the whole display'} ifadesi seçtiğin yapıya uymalı.` : 'Ekip düzeninin bu görevde nasıl yardımcı olacağını açıkla.';
      if (pairs) { addAction('Because the pairs can split the display clues.', 'explain-pair-choice-by-splitting-clues'); addAction('Because everyone can compare the whole display together.', 'explain-pair-choice-by-whole-group-check'); }
      else { addAction('Because the group can split the display clues.', 'explain-group-choice-by-splitting-clues'); addAction('Because everyone can compare the whole display together.', 'explain-group-choice-by-whole-group-check'); }
      return;
    }
    if (state.stage === 'school-groups-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>WELCOME DISPLAY TEAM · READY</strong><div class="notice-scan-lines"><span>STRUCTURE <b>roles placed by the learner</b></span><span>REASON <b>connected to the new task</b></span></div></div><span>Yeni görev için ekibi kurup seçtiğin yapıyı bir gerekçeyle açıkladın.</span>');
      prompt.textContent = state.listeningMistakes === 0 ? 'Bağımsız yeni bağlam aktarımı tamamlandı.' : 'Bu aktarımda düzeltme kullandın; bağımsız ustalık puanı verilmedi.';
      addAction('Continue to asking for permission', 'start-classroom-permission-task');
      return;
    }
    if (state.stage === 'school-permission-ready') {
      showModel('<div class="school-notice-preview"><strong>CLASSROOM SUPPLY COUNTER</strong><div class="notice-scan-lines"><span>NEED <b>borrow a ruler</b></span><span>POLITE REQUEST <b>May I borrow your ruler, please?</b></span></div></div><span>Bir nesneyi istemek için izin cümlesi kur. “May I …, please?” kibar bir soru çerçevesidir. Önce cümleyi parçalara ayırıp kur, sonra öğretmenin yanıtıyla eşleştir.</span>');
      prompt.textContent = 'Rehberli örneği başlatmak için malzeme tezgâhını incele.';
      addAction('Inspect the supply counter', 'inspect-classroom-supply-counter');
      return;
    }
    if (/^school-permission-guided-build-[1-4]$/.test(state.stage)) {
      const index = Number(state.stage.slice(-1));
      const prompts = [
        'Cümlenin kibar başlangıcını seç.',
        'Cetveli ödünç istemek için uygun eylemi seç.',
        'İstenen nesneyi görev ipucuyla eşleştir.',
        'İzin sorusunu kibarca tamamla.',
      ];
      const hints = [
        'İpucu: “May I” izin isteyen bir soruyla başlar; “I want” daha buyurgan duyulur.',
        'İpucu: Cetvel ödünç alınır; pencere açılır.',
        'İpucu: Görev kartında cetvel var; pencere ya da kitap başka bir nesnedir.',
        'İpucu: “Please” isteği kibarca tamamlar.',
      ];
      showModel(`<div class="school-notice-preview"><strong>BUILD THE REQUEST · PART ${index}/4</strong><div class="notice-scan-lines"><span>SCENARIO <b>borrow a ruler</b></span><span>REQUEST SO FAR <b>${['','May I','May I borrow','May I borrow your ruler'][index]}</b></span></div></div><span>Önceki parçayı koru ve tezgâhtaki uygun parçayı seç. Yanlış seçim cümleyi ilerletmez; ipucu görevin nesnesi ya da amacını hatırlatır.</span>`);
      prompt.textContent = state.listeningMistakes ? hints[index - 1] : prompts[index - 1];
      const choices = [
        [['May I','choose-may-i-for-ruler-request'],['Can I','choose-can-i-for-ruler-request'],['I want','choose-i-want-for-ruler-request']],
        [['borrow','choose-borrow-for-ruler-request'],['open','choose-open-for-ruler-request'],['take','choose-take-for-ruler-request']],
        [['your ruler','choose-your-ruler-for-request'],['the window','choose-the-window-for-ruler-request'],['a book','choose-a-book-for-ruler-request']],
        [['please?','choose-please-for-ruler-request'],['now.','choose-now-for-ruler-request'],['no.','choose-no-for-ruler-request']],
      ][index - 1];
      for (const [label,id] of choices) addAction(label, id);
      return;
    }
    if (state.stage === 'school-permission-guided-response') {
      showModel('<div class="school-notice-preview"><strong>THE TEACHER ANSWERS</strong><div class="notice-scan-lines"><span>REQUEST <b>a polite request to borrow a ruler</b></span><span>NOW <b>match the reply to the request</b></span></div></div><span>A reply should answer the request. “Yes, here you are.” fits borrowing a classroom object.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Cetvel isteniyorsa uygun yanıt, cetveli vermeyi kabul eder.' : 'Cetvel isteğine uyan öğretmen yanıtını seç.';
      addAction('Yes, here you are.', 'match-ruler-request-to-teacher-response'); addAction('I am a ruler.', 'match-ruler-request-to-unrelated-response');
      return;
    }
    if (state.stage === 'school-permission-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>REQUEST BUILT</strong><div class="notice-scan-lines"><span>YOU <b>May I / Can I + borrow + your ruler + please?</b></span><span>TEACHER <b>Yes, here you are.</b></span></div></div><span>İzin sorusunu amaca uygun kurdun ve yanıtla eşleştirdin. Şimdi yeni bir ihtiyaçta cümleyi model olmadan kur.</span>');
      prompt.textContent = state.listeningMistakes ? 'Rehberli bölümde ipucu kullandın; bağımsız aktarım puanı verilmez.' : 'Rehberli istek tamamlandı.';
      addAction('Try a new window request', 'start-new-window-permission-task');
      return;
    }
    if (state.stage === 'school-permission-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CLASSROOM MOMENT</strong><div class="notice-scan-lines"><span>NEED <b>the room feels warm</b></span><span>GOAL <b>ask to open the window</b></span></div></div><span>Yeni durumda ne yapmak istediğini düşün. Uygun nesneyi ve eylemi içeren kibar bir izin sorusu kur; sonra öğretmenin yanıtını seç.</span>');
      prompt.textContent = 'Yeni pencere görevi için malzeme ipucunu incele.';
      addAction('Inspect the window request clue', 'inspect-window-request-clue');
      return;
    }
    if (/^school-permission-transfer-build-[1-4]$/.test(state.stage)) {
      const index = Number(state.stage.slice(-1));
      const prompts = ['Kibar izin sorusunun başlangıcını seç.','Yeni ihtiyaca uygun eylemi seç.','Eylemin nesnesini sıcak oda ipucuyla eşleştir.','İsteği kibarca tamamla.'];
      const hints = ['İpucu: Yeni görevde de izin soruyorsun; “May I” soru başlangıcıdır.','İpucu: Pencereyi açarsın; cetveli ödünç almazsın.','İpucu: Sıcak oda ipucu pencereye yönlendiriyor.','İpucu: Kibar isteği “please” ile tamamla.'];
      const progress = ['', 'First part placed', 'Opening and action placed', 'Opening, action and object placed'];
      showModel(`<div class="school-notice-preview"><strong>NEW REQUEST · PART ${index}/4</strong><div class="notice-scan-lines"><span>NEED <b>open the window</b></span><span>YOUR PROGRESS <b>${progress[index]}</b></span></div></div><span>Rehberli cetvel örneği artık görünmüyor. İpuçları yeni senaryonun anlamından gelir.</span>`);
      prompt.textContent = state.listeningMistakes ? hints[index - 1] : prompts[index - 1];
      const choices = [
        [['May I','choose-may-i-for-window-request'],['Can I','choose-can-i-for-window-request'],['I want','choose-i-want-for-window-request']],
        [['open','choose-open-for-window-request'],['borrow','choose-borrow-for-window-request'],['take','choose-take-for-window-request']],
        [['the window','choose-the-window-for-window-request'],['your ruler','choose-your-ruler-for-window-request'],['a book','choose-a-book-for-window-request']],
        [['please?','choose-please-for-window-request'],['now.','choose-now-for-window-request'],['no.','choose-no-for-window-request']],
      ][index - 1];
      for (const [label,id] of choices) addAction(label, id);
      return;
    }
    if (state.stage === 'school-permission-transfer-response') {
      showModel('<div class="school-notice-preview"><strong>TEACHER REPLY · NEW CONTEXT</strong><div class="notice-scan-lines"><span>REQUEST <b>May I open the window, please?</b></span><span>WHICH REPLY <b>answers this request?</b></span></div></div><span>Yanıtı, pencereyi açma isteğine göre seç.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucu: Bu kez pencereyi açmak için izin istedin.' : 'Yeni pencere isteğine uyan öğretmen yanıtını seç.';
      addAction('Yes, you may.', 'match-window-request-to-teacher-response'); addAction('I am a window.', 'match-window-request-to-unrelated-response');
      return;
    }
    if (state.stage === 'school-permission-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW REQUEST COMPLETE</strong><div class="notice-scan-lines"><span>YOU <b>polite opening + open + the window + please</b></span><span>TEACHER <b>Yes, you may.</b></span></div></div><span>İzin isteme çerçevesini yeni nesne ve eylemle kullandın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu denemeden bağımsız ustalık puanı verilmedi.' : 'Yeni bağlama bağımsız aktarım tamamlandı.';
      addAction('Continue to the teacher-speaking routine', 'start-teacher-speaking-routine');
      return;
    }
    if (state.stage === 'school-listening-ready') {
      showModel('<div class="school-notice-preview"><strong>TEACHER IS EXPLAINING</strong><div class="notice-scan-lines turn-routine-lines"><span>WHILE THE TEACHER TALKS <b>listen and wait</b></span><span>AFTER THE TEACHER CALLS YOU <b>give your answer</b></span></div></div><span>Sınıf panosundaki sırayı kur. Öğretmen açıklama yaparken dikkatle dinle ve söz almadan önce el kaldırıp bekle; öğretmen sana söz verince yanıt ver.</span>');
      prompt.textContent = 'Rehberli üç kareli sınıf hikâyesini aç.';
      addAction('Inspect the classroom storyboard', 'inspect-teacher-speaking-storyboard');
      return;
    }
    if (/^school-listening-guided-[1-3]$/.test(state.stage)) {
      const step = Number(state.stage.slice(-1));
      const prompts = ['Öğretmen açıklama yaparken doğru ilk davranışı seç.','Soru sormak istiyorsun. Öğretmen hâlâ konuşurken nasıl beklersin?','Öğretmen sana söz verdi. Şimdi ne yaparsın?'];
      const hints = ['İpucu: Öğretmen açıklarken dinle; konuşmasının üstüne konuşma.','İpucu: Elini kaldırıp öğretmenin bitirmesini bekle; yanıtı bağırma.','İpucu: Öğretmen sana söz verince yanıtını söyle.'];
      showModel(`<div class="school-notice-preview"><strong>GUIDED STORYBOARD · FRAME ${step}/3</strong><div class="notice-scan-lines turn-routine-lines"><span>SCENE <b>teacher gives a class explanation</b></span><span>TURN <b>${step === 1 ? 'teacher speaking' : step === 2 ? 'student has a question' : 'teacher calls on the student'}</b></span></div></div><span>Her karede olanı incele ve davranışı o ana göre seç. Yanlış davranış sınıfın yönergeyi duymasını zorlaştırır.</span>`);
      prompt.textContent = state.listeningMistakes ? hints[step - 1] : prompts[step - 1];
      const choices = [
        [['Listen carefully','choose-listen-while-teacher-speaks'],['Interrupt the teacher','choose-interrupt-while-teacher-speaks']],
        [['Wait and raise your hand','choose-wait-and-raise-hand'],['Shout out now','choose-shout-out-before-called']],
        [['Speak when the teacher calls you','choose-speak-after-teacher-calls'],['Walk away','choose-walk-away-while-teacher-speaks']],
      ][step - 1];
      for (const [label,id] of choices) addAction(label, id);
      return;
    }
    if (state.stage === 'school-listening-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>CLASSROOM TURN READY</strong><div class="notice-scan-lines turn-routine-lines"><span>WHILE EXPLAINING <b>listen · wait · raise your hand</b></span><span>WHEN CALLED <b>respond to the teacher</b></span></div></div><span>Öğretmen konuşurken dinleme ve bekleme sırasını kurdun. Şimdi farklı bir ders yönergesine uygula.</span>');
      prompt.textContent = state.listeningMistakes ? 'Rehberli örnekte ipucu kullandın; yeni görev bağımsız deneme olacak.' : 'Rehberli sınıf hikâyesi tamamlandı.';
      addAction('Try the science-directions task', 'start-new-teacher-directions-task');
      return;
    }
    if (state.stage === 'school-listening-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW SCIENCE TASK</strong><div class="notice-scan-lines turn-routine-lines"><span>TEACHER <b>will explain how to prepare materials</b></span><span>YOUR JOB <b>choose what to do at each moment</b></span></div></div><span>Bu yeni sınıf durumunda doğru davranış sırasını kur. Rehberli hikâye görünmüyor; kararlarını yönergenin hangi aşamada olduğuna göre ver.</span>');
      prompt.textContent = 'Yeni bilim etkinliği storyboard’unu incele.';
      addAction('Inspect the science-directions storyboard', 'inspect-science-directions-storyboard');
      return;
    }
    if (/^school-listening-transfer-[1-3]$/.test(state.stage)) {
      const step = Number(state.stage.slice(-1));
      const prompts = ['Öğretmen malzemeleri anlatmaya başladı. Önce ne yaparsın?','Yönergeyi anlamadın. Öğretmen hâlâ açıklarken ne yaparsın?','Öğretmen “Now, begin” dedi. Sonraki doğru adım hangisi?'];
      const hints = ['İpucu: Önce tüm yönergeyi dinle; açıklama bitmeden işe başlama.','İpucu: Elini kaldırıp sıranı bekle; karşıya bağırma.','İpucu: Öğretmen başlama işareti verdi; yönergeyi izle, rastgele başlama.'];
      showModel(`<div class="school-notice-preview"><strong>NEW SCIENCE TASK · STEP ${step}/3</strong><div class="notice-scan-lines turn-routine-lines"><span>CONTEXT <b>prepare the activity materials</b></span><span>MOMENT <b>${step === 1 ? 'teacher explains' : step === 2 ? 'you need help' : 'teacher says begin'}</b></span></div></div><span>Bu, rehberli hikâyeden farklı bir görevdir. Üç kararın tamamı yeni sınıf durumuna uymalı.</span>`);
      prompt.textContent = state.listeningMistakes ? hints[step - 1] : prompts[step - 1];
      const choices = [
        [['Listen to all directions first','choose-listen-to-directions-first'],['Start before directions finish','choose-start-before-directions-finish']],
        [['Raise your hand if confused','choose-raise-hand-if-confused'],['Call across the room','choose-call-across-the-room']],
        [['Follow directions when the teacher says go','choose-follow-directions-when-teacher-says-go'],['Start at random','choose-start-at-random']],
      ][step - 1];
      for (const [label,id] of choices) addAction(label, id);
      return;
    }
    if (state.stage === 'school-listening-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>SCIENCE TASK READY</strong><div class="notice-scan-lines turn-routine-lines"><span>FIRST <b>listen to the full direction</b></span><span>NEXT <b>raise hand if confused</b></span><span>THEN <b>follow when the teacher says begin</b></span></div></div><span>Öğretmen konuşurken dinleme, yardım isteme ve yönergeyi uygulama sırasını yeni etkinliğe aktardın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bağımsız ustalık verilmedi.' : 'Bağımsız yeni bağlam aktarımı tamamlandı.';
      addAction('Continue to the lesson rule challenge', 'start-lesson-rule-challenge');
      return;
    }
    if (state.stage === 'school-prohibition-ready') {
      showModel('<div class="school-notice-preview"><strong>CLASSROOM RULE · MODEL</strong><div class="notice-scan-lines turn-routine-lines"><span>SCENE <b>teacher explains a new task</b></span><span>RULE <b>some actions interrupt the lesson</b></span></div></div><span>Mustn’t, bir davranışın yapılmaması gerektiğini söyler. Önce derste neyin sorun çıkardığını bul; sonra kuralın olumsuz anlamını ve zamanını kur.</span>');
      prompt.textContent = 'Öğretmen açıklama yaparken sınıf kuralını kur.';
      addAction('Inspect the lesson-rule storyboard', 'inspect-lesson-rule-storyboard');
      return;
    }
    if (/^school-prohibition-guided-[123]$/.test(state.stage)) {
      const step = Number(state.stage.slice(-1));
      const previews = [
        ['NOTICE THE ACTION', 'shout during the explanation', 'listen to the explanation'],
        ['RULE MEANING', 'mustn’t · do not do it', 'must · it is required'],
        ['WHEN DOES IT APPLY?', 'during the explanation', 'after the lesson'],
      ];
      const [label, first, second] = previews[step - 1];
      showModel(`<div class="school-notice-preview"><strong>GUIDED RULE · STEP ${step}/3</strong><div class="notice-scan-lines turn-routine-lines"><span>${label}<b>${first}</b></span><span>NEAR-MISS<b>${second}</b></span></div></div><span>Görünen sınıf durumuna göre seç. Bir kural; yasaklanan davranış, olumsuz anlam ve uygun zaman bilgisini birlikte taşımalı.</span>`);
      const prompts = ['Açıklama sürerken hangi davranış dersi böler?','“Yapmamalı” anlamını hangi sözcük kurar?','Bu yasak hangi anda geçerlidir?'];
      const hints = ['İpucu: Bağırmak öğretmenin açıklamasını böler; dinlemek dersi destekler.','İpucu: Mustn’t olumsuz yasak anlamı verir; must bir gerekliliği söyler.','İpucu: Bu kural açıklama devam ederken geçerlidir; ders sonrasını anlatmıyor.'];
      prompt.textContent = state.listeningMistakes ? hints[step - 1] : prompts[step - 1];
      const choices = step === 1 ? [['Shout during the explanation','choose-shout-during-explanation'],['Listen to the explanation','choose-listen-as-prohibited-action']] : step === 2 ? [['Mustn’t','choose-mustnt-for-class-rule'],['Must','choose-must-for-class-rule']] : [['During the explanation','choose-during-explanation-for-rule'],['After class','choose-after-class-for-rule']];
      for (const [labelText, id] of choices) addAction(labelText, id);
      return;
    }
    if (state.stage === 'school-prohibition-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>RULE BUILT</strong><div class="notice-scan-lines turn-routine-lines"><span>STUDENTS<b>mustn’t shout</b></span><span>WHEN<b>during the explanation</b></span></div></div><span>Bir davranışı ve uygun zamanı seçtin; mustn’t cümleye “yapmamalı” anlamı verdi.</span>');
      prompt.textContent = 'Aynı kural fikrini farklı bir derste dene.';
      addAction('Try the art-demonstration transfer', 'start-art-demo-rule-transfer');
      return;
    }
    if (state.stage === 'school-prohibition-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW ART DEMONSTRATION</strong><div class="notice-scan-lines turn-routine-lines"><span>TEACHER<b>demonstrates a careful paint technique</b></span><span>CLASS<b>learners need to see each step</b></span></div></div><span>Rehberli sınıf örneği artık yok. Yeni durumda dersi bölen davranışı bul ve uygun yasak kuralını kur.</span>');
      prompt.textContent = 'Yeni resim dersi durumunu incele.';
      addAction('Inspect the art-demonstration scene', 'inspect-art-demo-rule-scene');
      return;
    }
    if (/^school-prohibition-transfer-[123]$/.test(state.stage)) {
      const step = Number(state.stage.slice(-1));
      const previews = [
        ['SCENE ACTION', 'walk around during the demo', 'wait for the demonstration'],
        ['RULE MEANING', 'mustn’t · do not do it', 'must · it is required'],
        ['WHEN DOES IT APPLY?', 'during the demonstration', 'after class'],
      ];
      const [label, first, second] = previews[step - 1];
      showModel(`<div class="school-notice-preview"><strong>NEW RULE · STEP ${step}/3</strong><div class="notice-scan-lines turn-routine-lines"><span>${label}<b>${first}</b></span><span>NEAR-MISS<b>${second}</b></span></div></div><span>Yeni sanat etkinliğindeki görsel ipucunu kullan. Bu uygulama, rehberli “shout” örneğinden farklıdır.</span>`);
      const prompts = ['Tekniği gösterirken hangi davranış uygun değil?','Yasak kuralının olumsuz anlamını seç.','Yasağı gösterim anıyla eşleştir.'];
      const hints = ['İpucu: Gösterim sırasında etrafta dolaşmak, öğrencilerin adımları görmesini engeller.','İpucu: Mustn’t “yapmamalı” anlamıdır; must “yapmalı” der.','İpucu: Yasak, tekniğin gösterildiği sıraya aittir; ders sonrasına değil.'];
      prompt.textContent = state.listeningMistakes ? hints[step - 1] : prompts[step - 1];
      const choices = step === 1 ? [['Walk around during the demo','choose-walk-around-during-demo'],['Wait for the demonstration','choose-wait-as-prohibited-action']] : step === 2 ? [['Mustn’t','choose-mustnt-for-art-demo-rule'],['Must','choose-must-for-art-demo-rule']] : [['During the demonstration','choose-during-demo-for-rule'],['After class','choose-after-class-for-art-rule']];
      for (const [labelText, id] of choices) addAction(labelText, id);
      return;
    }
    if (state.stage === 'school-prohibition-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>ART ROOM RULE</strong><div class="notice-scan-lines turn-routine-lines"><span>STUDENTS<b>mustn’t walk around</b></span><span>WHEN<b>during the demonstration</b></span></div></div><span>Aynı olumsuz kural yapısını farklı bir sınıf etkinliğine aktardın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bağımsız ustalık verilmedi.' : 'Bağımsız yeni bağlam aktarımı tamamlandı.';
      addAction('Plan a school arrival route', 'start-school-arrival-route');
      return;
    }
    if (state.stage === 'school-route-ready') {
      showModel('<div class="school-notice-preview"><strong>ARRIVAL ROUTE · BEFORE YOU MOVE</strong><div class="notice-scan-lines turn-routine-lines"><span>START <b>quiet arrival at the main gate</b></span><span>NEW CLUE <b>assembly hall is closed for setup</b></span></div></div><span>Rota kurarken önce işaretleri oku. İlk tahminini yap; yeni bir kapanış işareti görünce güzergâhı değiştirmek doğru bir öğrenme hamlesidir.</span>');
      prompt.textContent = 'Haritayı inceleyip ilk durağı seç.';
      addAction('Inspect the arrival map', 'inspect-school-arrival-route-map');
      return;
    }
    if (/^school-route-guided-(start|path|revise)$/.test(state.stage)) {
      const stage = state.stage.slice('school-route-guided-'.length);
      const prompts = { start: 'Duyurudaki sessiz geliş ipucuna göre nereden başlamalısın?', path: 'İlk tahmininde hangi yolu kurarsın?', revise: 'Yeni işaret salonun kapalı olduğunu gösteriyor. Rotanı nasıl güncellersin?' };
      const hints = { start: 'İpucu: Duyuru ana kapıda sessiz geliş diyor; spor salonu kapısından başlamıyor.', path: 'İpucu: İlk tahminini kur, ama bunu son karar sanma. Birazdan yeni bir işaret gelecek.', revise: 'İpucu: Kapalı salona devam etme. Yeni kanıta göre açık avlu yoluna dön.' };
      const cards = { start: 'MAP · START', path: 'FIRST ROUTE GUESS', revise: 'CLOSURE SIGN · REVISE' };
      showModel(`<div class="school-notice-preview"><strong>${cards[stage]}</strong><div class="notice-scan-lines turn-routine-lines"><span>SCENE <b>${stage === 'start' ? 'quiet arrival · main gate sign' : stage === 'path' ? 'main gate → hall or courtyard' : 'hall closed · courtyard open'}</b></span><span>ROUTE <b>${stage === 'revise' ? 'use the newest clue' : 'follow the evidence you have'}</b></span></div></div><span>${stage === 'revise' ? 'Rota planı düzeltilebilir. Son kararı güncel işaretle karşılaştır.' : 'Haritadaki ipuçlarını incele; hız puanı yok, seçimini kanıta dayandır.'}</span>`);
      prompt.textContent = state.listeningMistakes ? hints[stage] : prompts[stage];
      const choices = stage === 'start' ? [['Start at the main gate','choose-main-gate-start'],['Start at the gym door','choose-gym-door-start']] : stage === 'path' ? [['Try the hall route','route-through-assembly-hall'],['Go through the courtyard','route-through-courtyard']] : [['Revise to the open courtyard','revise-route-after-closure-clue'],['Keep going through the closed hall','keep-route-through-closed-hall']];
      for (const [label,id] of choices) addAction(label,id);
      return;
    }
    if (state.stage === 'school-route-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>ROUTE UPDATED</strong><div class="notice-scan-lines turn-routine-lines"><span>FIRST <b>main gate</b></span><span>THEN <b>open courtyard · avoid closed hall</b></span></div></div><span>Yeni görsel kanıt önceki tahminle çelişince rotayı güncelledin. Şimdi farklı bir okul haritasında aynı yöntemi yardımsız uygula.</span>');
      prompt.textContent = 'Rehberli rotadan sonra yeni bir haritaya geç.';
      addAction('Try the new visitor map', 'start-new-visitor-route-transfer');
      return;
    }
    if (state.stage === 'school-route-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW VISITOR MAP</strong><div class="notice-scan-lines turn-routine-lines"><span>START <b>west gate · welcome sign</b></span><span>ROADWORK <b>library corridor is closed</b></span></div></div><span>Rehberli örnek gizlendi. Yeni öğrenci için başlangıç ve açık güzergâhı haritadaki işaretlerden kendin kur.</span>');
      prompt.textContent = 'Yeni haritadaki işaretleri aç.';
      addAction('Inspect the new visitor map', 'inspect-new-visitor-route-map');
      return;
    }
    if (state.stage === 'school-route-transfer-start' || state.stage === 'school-route-transfer-path') {
      const isStart = state.stage === 'school-route-transfer-start';
      showModel(`<div class="school-notice-preview"><strong>INDEPENDENT ROUTE · ${isStart ? 'START' : 'OPEN PATH'}</strong><div class="notice-scan-lines turn-routine-lines"><span>MAP EVIDENCE <b>${isStart ? 'welcome sign at west gate' : 'library corridor closed · garden path open'}</b></span><span>YOUR PLAN <b>${isStart ? 'choose the marked entrance' : 'choose a route the map permits'}</b></span></div></div><span>Bu yeni haritada önceki cevabı ezberleyerek değil, görünen işaretleri kullanarak karar ver.</span>`);
      prompt.textContent = state.listeningMistakes ? (isStart ? 'İpucu: Welcome sign batı kapısını gösteriyor.' : 'İpucu: Kütüphane koridoru kapalı; bahçe yolu açık.') : (isStart ? 'Yeni öğrencinin başlangıç yerini seç.' : 'Açık güzergâhı seç.');
      const choices = isStart ? [['Start at the west gate','transfer-start-at-west-gate'],['Start at the library','transfer-start-at-library']] : [['Take the open garden path','transfer-route-via-garden'],['Use the closed library corridor','transfer-route-through-closed-hall']];
      for (const [label,id] of choices) addAction(label,id);
      return;
    }
    if (state.stage === 'school-route-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>VISITOR ROUTE READY</strong><div class="notice-scan-lines turn-routine-lines"><span>START <b>west gate</b></span><span>ROUTE <b>open garden path · library corridor avoided</b></span></div></div><span>Yeni haritadaki işaretlere göre başlangıç ve rotayı seçtin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu transfer denemesinden bağımsız ustalık verilmedi.' : 'Bağımsız yeni bağlam aktarımı tamamlandı.';
      addAction('Balance the school team', 'start-school-duty-team-plan');
      return;
    }
    if (state.stage === 'school-team-ready') {
      showModel('<div class="school-notice-preview"><strong>TEAM DUTY BOARD</strong><div class="notice-scan-lines turn-routine-lines"><span>THREE STATIONS <b>gate · desks · assembly hall</b></span><span>THREE ROLES <b>one role for each station</b></span></div></div><span>Bir rolün kim olduğunu, duty kartının ise o kişinin ne yaptığını anlattığını hatırla. Her istasyona kanıta uyan farklı bir ekip üyesi yerleştir; aynı rol iki işi üstlenemez.</span>');
      prompt.textContent = 'Görev kanıtlarını içeren takım panosunu aç.';
      addAction('Inspect the duty stations', 'inspect-duty-stations');
      return;
    }
    const guidedTeamStage = state.stage.match(/^school-team-guided-(gate|desk|hall)$/)?.[1];
    if (guidedTeamStage) {
      const data = {
        gate: { heading: 'GATE · NEW STUDENT', clue: 'new student needs the route', prompt: 'Kapıda yeni öğrenci bekliyor. Hangi rol rehberlik etmeli?', hint: 'İpucu: Visitor guide, ziyaretçiye yol gösterir. Gate istasyonunu helper veya leader ile kapatma.', choices: [['Visitor guide · gate','assign-visitor-guide-to-gate'],['Class helper · gate','assign-class-helper-to-gate'],['Leader · gate','assign-leader-to-gate']] },
        desk: { heading: 'DESKS · WORKSHEETS', clue: 'worksheet tray needs handing out', prompt: 'Masalardaki çalışma kâğıtlarını kim dağıtmalı?', hint: 'İpucu: Helper sınıftaki malzemeleri dağıtır. Gate görevi zaten visitor guide’da.', choices: [['Class helper · desks','assign-class-helper-to-desk'],['Visitor guide · desks','assign-visitor-guide-to-desk'],['Leader · desks','assign-leader-to-desk']] },
        hall: { heading: 'HALL · ASSEMBLY LIST', clue: 'assembly list needs checking', prompt: 'Tören başlamadan listeyi kim kontrol etmeli?', hint: 'İpucu: Leader, grubun hazırlık listesini kontrol eder. Her rolü yalnız bir istasyonda kullan.', choices: [['Leader · assembly hall','assign-leader-to-hall'],['Class helper · assembly hall','assign-class-helper-to-hall'],['Visitor guide · assembly hall','assign-visitor-guide-to-hall']] },
      }[guidedTeamStage];
      const progress = guidedTeamStage === 'gate' ? 'ASSIGNMENT 1 · 3' : guidedTeamStage === 'desk' ? 'GATE → VISITOR GUIDE · ASSIGNMENT 2 · 3' : 'GATE → VISITOR GUIDE · DESKS → CLASS HELPER · ASSIGNMENT 3 · 3';
      showModel(`<div class="school-notice-preview"><strong>${data.heading}</strong><div class="notice-scan-lines turn-routine-lines"><span>TEAM PLAN <b>${progress}</b></span><span>EVIDENCE <b>${data.clue}</b></span></div></div><span>Her istasyonu kendi ipucuna göre doldur. Bir rolü tekrar kullanırsan başka istasyon boş kalır.</span>`);
      prompt.textContent = state.listeningMistakes ? data.hint : data.prompt;
      for (const [label,id] of data.choices) addAction(label,id);
      return;
    }
    if (state.stage === 'school-team-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY TEAM · READY</strong><div class="notice-scan-lines turn-routine-lines"><span>GATE <b>visitor guide · show the route</b></span><span>DESKS + HALL <b>class helper · hand out sheets · leader · check list</b></span></div></div><span>Üç farklı rolü üç kanıta dayalı istasyona dağıttın. Şimdi yeni bir etkinlikte takımı yeniden kur.</span>');
      prompt.textContent = 'Rehberli plan tamamlandı.';
      addAction('Try the visitor event transfer', 'start-new-duty-team-transfer');
      return;
    }
    if (state.stage === 'school-team-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW EVENT · TEAM DISPATCH</strong><div class="notice-scan-lines turn-routine-lines"><span>STATIONS <b>library · welcome desk · schedule board</b></span><span>RULE <b>assign each role once from new clues</b></span></div></div><span>Önceki takım planı artık görünmüyor. Yeni ipuçlarıyla her istasyona bir rol yerleştir; aynı rolü iki kez kullanma.</span>');
      prompt.textContent = 'Yeni etkinlik istasyonlarını incele.';
      addAction('Inspect the event stations', 'inspect-new-event-stations');
      return;
    }
    const transferTeamStage = state.stage.match(/^school-team-transfer-(library|welcome|schedule)$/)?.[1];
    if (transferTeamStage) {
      const data = {
        library: { heading: 'LIBRARY · BOOK CART', clue: 'return the class books', prompt: 'Kitap arabası kütüphaneye geldi. Hangi rol sınıf kitaplarını yerleştirmeli?', hint: 'İpucu: Class helper sınıfın kitaplarını kaldırabilir. Her rol bir istasyon içindir.', choices: [['Class helper · library','transfer-assign-helper-to-library'],['Visitor guide · library','transfer-assign-guide-to-library'],['Leader · library','transfer-assign-leader-to-library']] },
        welcome: { heading: 'WELCOME DESK · VISITORS', clue: 'visitors need the room route', prompt: 'Ziyaretçiler sınıfa giden yolu soruyor. Kim yardımcı olmalı?', hint: 'İpucu: Visitor guide yeni gelenlere yolu gösterir; library görevi zaten class helper’da.', choices: [['Visitor guide · welcome desk','transfer-assign-guide-to-welcome'],['Class helper · welcome desk','transfer-assign-helper-to-welcome'],['Leader · welcome desk','transfer-assign-leader-to-welcome']] },
        schedule: { heading: 'SCHEDULE BOARD · EVENT', clue: 'check the order of activities', prompt: 'Etkinlik programının sırasını kim kontrol etmeli?', hint: 'İpucu: Leader program sırasını denetler; diğer roller önceki istasyonlarda.', choices: [['Leader · schedule board','transfer-assign-leader-to-schedule'],['Class helper · schedule board','transfer-assign-helper-to-schedule'],['Visitor guide · schedule board','transfer-assign-guide-to-schedule']] },
      }[transferTeamStage];
      const progress = transferTeamStage === 'library' ? 'ASSIGNMENT 1 · 3' : transferTeamStage === 'welcome' ? 'LIBRARY → CLASS HELPER · ASSIGNMENT 2 · 3' : 'LIBRARY → CLASS HELPER · WELCOME → VISITOR GUIDE · ASSIGNMENT 3 · 3';
      showModel(`<div class="school-notice-preview"><strong>${data.heading}</strong><div class="notice-scan-lines turn-routine-lines"><span>NEW TEAM PLAN <b>${progress}</b></span><span>CLUE <b>${data.clue}</b></span></div></div><span>Bu, önceki görevden farklı bir olay. Rolü yeni istasyon ipucuna göre seç; tekrar kullanılan rol yeni bir istasyonu boş bırakır.</span>`);
      prompt.textContent = state.listeningMistakes ? data.hint : data.prompt;
      for (const [label,id] of data.choices) addAction(label,id);
      return;
    }
    if (state.stage === 'school-team-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>EVENT TEAM · READY</strong><div class="notice-scan-lines turn-routine-lines"><span>LIBRARY · WELCOME <b>helper · visitor guide</b></span><span>SCHEDULE <b>leader · check the activity order</b></span></div></div><span>Yeni olaydaki üç işi, aynı rolü iki kez kullanmadan dağıttın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bağımsız takım planı ustalığı verilmedi.' : 'Bağımsız yeni bağlam takım planı tamamlandı.';
      addAction('Sort a classroom routine', 'start-classroom-routine-contrast');
      return;
    }
    if (state.stage === 'school-routine-ready') {
      showModel('<div class="school-notice-preview"><strong>HABIT · NOW</strong><div class="notice-scan-lines turn-routine-lines"><span>EVERY DAY <b>I read after class.</b></span><span>RIGHT NOW <b>I am reading in class.</b></span></div></div><span>Bir alışkanlık düzenli tekrarlanır; “now” anında süren eylemi anlatır. Takvim ipucunu fiil biçimiyle eşleştir: habit → read, now → am reading.</span>');
      prompt.textContent = 'Örneği incele ve 3D tahtadaki iki ipucunu sınıflandır.';
      addAction('Inspect the habit and now cards', 'inspect-routine-and-now-board');
      return;
    }
    if (state.stage === 'school-routine-guided-habit') {
      showModel('<div class="school-notice-preview"><strong>STUDY DIARY · REPEATED</strong><div class="notice-scan-lines turn-routine-lines"><span>TIME CLUE <b>every weekday</b></span><span>ACTION <b>read after class</b></span></div></div><span>Günlükteki “every weekday” bir tekrar ipucudur. Bunu HABIT yoluna yerleştir; “now” tek anlık eylem içindir.</span>');
      prompt.textContent = state.listeningMistakes ? 'İpucunu yeniden oku: “every weekday” alışkanlığı gösteriyor.' : 'Bu günlük eylemi HABIT mi, NOW mı yoluna koyarsın?';
      addAction('HABIT · I read after class.', 'place-daily-study-in-habit-track');
      addAction('NOW · I am reading now.', 'place-daily-study-in-now-track');
      return;
    }
    if (state.stage === 'school-routine-guided-now') {
      showModel('<div class="school-notice-preview"><strong>LIVE CLASSROOM · HAPPENING</strong><div class="notice-scan-lines turn-routine-lines"><span>TIME CLUE <b>right now</b></span><span>ACTION <b>read the science card</b></span></div></div><span>Bu kez öğrenci eylemi şu anda yapıyor. Anlık sahne NOW yoluna ve “is reading” biçimine uyar.</span>');
      prompt.textContent = state.listeningMistakes ? '“Right now” şu anda olanı gösterir; HABIT yoluna geri dönme.' : 'Şu anda süren eylemi uygun yola yerleştir.';
      addAction('NOW · The student is reading.', 'place-live-reading-in-now-track');
      addAction('HABIT · The student reads every day.', 'place-live-reading-in-habit-track');
      return;
    }
    if (state.stage === 'school-routine-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>TWO TIME CUES · TWO FORMS</strong><div class="notice-scan-lines turn-routine-lines"><span>EVERY WEEKDAY <b>reads</b></span><span>RIGHT NOW <b>is reading</b></span></div></div><span>Tekrar eden günlük ve şu anda süren eylemi farklı zaman ipuçlarıyla ayırdın. Şimdi farklı bir okul bağlamında ipuçlarını kendin sınıflandır.</span>');
      prompt.textContent = 'Rehberli karşılaştırma tamamlandı.';
      addAction('Try a new classroom context', 'start-new-routine-contrast-transfer');
      return;
    }
    if (state.stage === 'school-routine-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · LIBRARY + ART</strong><div class="notice-scan-lines turn-routine-lines"><span>DIARY <b>every Friday</b></span><span>LIVE NOTICE <b>right now</b></span></div></div><span>Önceki örnek yanıtları gizlendi. İki yeni zaman ipucunu okuyup eylemleri alışkanlık ve şu an olarak ayır.</span>');
      prompt.textContent = 'Yeni bağlamdaki kartları incele; ipucu olmadan eşleştireceksin.';
      addAction('Inspect the new context cards', 'inspect-library-and-demo-cards');
      return;
    }
    if (state.stage === 'school-routine-transfer-habit') {
      showModel('<div class="school-notice-preview"><strong>LIBRARY LOG · REPEATED</strong><div class="notice-scan-lines turn-routine-lines"><span>TIME CLUE <b>every Friday</b></span><span>ACTION <b>return the class books</b></span></div></div><span>Yeni örneği rehberli günlükle karıştırma. Tekrarlanan günü ve eylemi kullanarak doğru yolu seç.</span>');
      prompt.textContent = 'Kütüphane görevi her cuma tekrarlanıyor. Hangi yol ve eylem biçimi uyar?';
      addAction('HABIT · The class returns books every Friday.', 'place-library-log-in-habit-track');
      addAction('NOW · The class is returning books now.', 'place-library-log-in-now-track');
      return;
    }
    if (state.stage === 'school-routine-transfer-now') {
      showModel('<div class="school-notice-preview"><strong>ART DEMO · LIVE</strong><div class="notice-scan-lines turn-routine-lines"><span>TIME CLUE <b>right now</b></span><span>ACTION <b>set up the paint table</b></span></div></div><span>Son kartta yalnız anlık ipucu var. Yeni eylemi şu anda gerçekleşiyor biçiminde kur.</span>');
      prompt.textContent = 'Sanat masası şu anda hazırlanıyor. Uygun yolu seç.';
      addAction('NOW · Students are setting up the table.', 'place-art-demo-in-now-track');
      addAction('HABIT · Students set up the table every day.', 'place-art-demo-in-habit-track');
      return;
    }
    if (state.stage === 'school-routine-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>TRANSFER COMPLETE</strong><div class="notice-scan-lines turn-routine-lines"><span>EVERY FRIDAY <b>returns books</b></span><span>RIGHT NOW <b>are setting up</b></span></div></div><span>Farklı bağlamdaki iki zaman ipucunu fiil biçimleriyle eşleştirdin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'Bağımsız transfer temiz tamamlandı.';
      return;
    }
    if (state.stage === 'school-frequency-ready') {
      showModel('<div class="school-notice-preview"><strong>WEEKLY STUDY BOARD</strong><div class="notice-scan-lines turn-routine-lines"><span>MON · WED · FRI <b>science club</b></span><span>COUNT DAYS <b>then choose a frequency marker</b></span></div></div><span>“How often” sorusu bir eylemin ne sıklıkta olduğunu sorar. Takvimdeki işaretli günleri say; three times a week = haftada üç kez.</span>');
      prompt.textContent = 'Örneği incele ve haftalık takvimdeki etkinlik günlerini say.';
      addAction('Inspect the study week', 'inspect-weekly-study-board');
      return;
    }
    if (state.stage === 'school-frequency-guided-ready') {
      showModel('<div class="school-notice-preview"><strong>SCIENCE CLUB · STUDY WEEK</strong><div class="notice-scan-lines turn-routine-lines"><span>MONDAY <b>science notes</b></span><span>WEDNESDAY + FRIDAY <b>same club routine</b></span></div></div><span>Tahtadaki üç dolu günü tek tek say: Monday, Wednesday, Friday. Üç gün, haftada üç kez demektir.</span>');
      prompt.textContent = 'Takvim tahtasında Monday gününü işaretle.';
      addAction('Mark Monday', 'count-guided-monday-study'); return;
    }
    if (state.stage === 'school-frequency-guided-mon') {
      showModel('<span>Monday sayıldı. Çarşamba kartındaki aynı kulüp işaretini bul; boş günleri sayma.</span>');
      prompt.textContent = 'İkinci işaretli günü takvimde bul.';
      addAction('Mark Wednesday', 'count-guided-wednesday-study'); addAction('Count an empty day', 'count-unmarked-guided-day'); return;
    }
    if (state.stage === 'school-frequency-guided-wed') {
      showModel('<span>İki gün bulundu. Son işaretli gün Friday; üç işaret tamamlanınca sıklık belirtecini seç.</span>');
      prompt.textContent = 'Üçüncü işaretli günü bul.';
      addAction('Mark Friday', 'count-guided-friday-study'); addAction('Count an empty day', 'count-unmarked-guided-day'); return;
    }
    if (state.stage === 'school-frequency-guided-fri') {
      showModel('<span>Monday + Wednesday + Friday = 3 gün. Haftalık tekrar için “three times a week” belirtecini seç.</span>');
      prompt.textContent = 'Üç çalışma gününü sıklık belirtecine dönüştür.';
      addAction('Three times a week', 'place-three-times-a-week-marker'); addAction('Once a week', 'place-once-a-week-marker'); return;
    }
    if (state.stage === 'school-frequency-guided-marker') {
      showModel('<span>Bir eylemin sıklığını sorarken “How often” ile başlarız. “Where” yer sorusudur.</span>');
      prompt.textContent = 'Sıklığı soran soru kartını kur.';
      addAction('How often does the club meet?', 'build-guided-how-often-question'); addAction('Where does the club meet?', 'build-guided-where-question'); return;
    }
    if (state.stage === 'school-frequency-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>QUESTION · ANSWER</strong><div class="notice-scan-lines turn-routine-lines"><span>HOW OFTEN? <b>Three times a week.</b></span><span>MON · WED · FRI <b>3 club days</b></span></div></div><span>Takvimdeki üç gerçek günü sayıp soruyu cevapla eşleştirdin. Şimdi farklı bir kulüp ve farklı günlerle aynı yöntemi bağımsız uygula.</span>');
      prompt.textContent = 'Rehberli örnek tamamlandı.'; addAction('Plan a new club week', 'start-new-weekly-routine'); return;
    }
    if (state.stage === 'school-frequency-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · ART CLUB</strong><div class="notice-scan-lines turn-routine-lines"><span>TUESDAY <b>paint demo</b></span><span>THURSDAY <b>studio practice</b></span></div></div><span>Önceki gün sayısı ve cevap gizli. Yeni kulüp takvimindeki etkin günleri kendin say, sonra sıklık sorusu kur.</span>');
      prompt.textContent = 'Yeni takvimde Tuesday gününü say.'; addAction('Mark Tuesday', 'count-transfer-tuesday-club'); return;
    }
    if (state.stage === 'school-frequency-transfer-tue') {
      prompt.textContent = 'İkinci etkinlik günü Thursday. Takvimdeki doğru günü say.';
      addAction('Mark Thursday', 'count-transfer-thursday-club'); return;
    }
    if (state.stage === 'school-frequency-transfer-thu') {
      showModel('<span>Tuesday sayıldı. Yeni takvimdeki ikinci kulüp günü Thursday; boş günleri ekleme.</span>');
      prompt.textContent = 'İkinci işaretli günü takvimde bul.';
      addAction('Mark Thursday', 'count-transfer-thursday-club'); addAction('Count an empty day', 'count-unmarked-transfer-day'); return;
    }
    if (state.stage === 'school-frequency-transfer-marker') {
      showModel('<span>Tuesday + Thursday = 2 farklı etkinlik günü. Haftalık karşılığı “twice a week”tir.</span>');
      prompt.textContent = 'İki etkinlik gününü haftalık sıklık belirtecine dönüştür.';
      addAction('Twice a week', 'place-twice-a-week-marker'); addAction('Every day', 'place-every-day-marker'); return;
    }
    if (state.stage === 'school-frequency-transfer-question') {
      prompt.textContent = 'Sıklığı soran soru kökünü seç; yer sorusunu değil.';
      addAction('How often does art club meet?', 'build-transfer-how-often-question'); addAction('Where does art club meet?', 'build-transfer-where-question'); return;
    }
    if (state.stage === 'school-frequency-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>INDEPENDENT TRANSFER</strong><div class="notice-scan-lines turn-routine-lines"><span>HOW OFTEN? <b>Twice a week.</b></span><span>TUE + THU <b>2 art club days</b></span></div></div><span>Yeni bağlamda iki etkinlik gününü sayıp cevapla eşleştirdin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'Bağımsız haftalık plan temiz tamamlandı.'; addAction('Sort classroom lost property', 'start-classroom-lost-property'); return;
    }
    if (state.stage === 'school-ownership-ready') {
      showModel('<div class="school-notice-preview"><strong>FICTIONAL LOST PROPERTY · CLASSROOM</strong><div class="notice-scan-lines turn-routine-lines"><span>NAME TAG <b>Maya · star badge</b></span><span>ITEM <b>notebook · star mark</b></span></div></div><span>Eşya üzerindeki işaret ve sahibinin rozetini karşılaştır. Eşya sahibini bulduktan sonra İngilizcede “her notebook” gibi bir iyelik sözcüğü kullan.</span>');
      prompt.textContent = 'Tezgâhtaki örneği incele.'; addAction('Inspect the lost-property workbench', 'inspect-ownership-workbench'); return;
    }
    if (state.stage === 'school-ownership-guided-item') {
      prompt.textContent = 'Yıldız işaretli eşyayı bul ve teslim etmek için kaldır.';
      addAction('Pick up the star-marked notebook', 'pick-guided-notebook'); return;
    }
    if (state.stage === 'school-ownership-guided-owner') {
      showModel('<span>Defterdeki yıldız, kurgusal Maya’nın yıldız rozetine uyuyor. Benzer görünen sahibin adını değil, ortak kanıtı kullan.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu: Defterdeki yıldız, Maya’nın yıldız rozetiyle eşleşiyor.' : 'Defteri işaretiyle eşleşen sahibine teslim et.';
      addAction('Deliver it to Maya', 'deliver-notebook-to-maya'); addAction('Deliver it to Leo', 'deliver-notebook-to-leo'); return;
    }
    if (state.stage === 'school-ownership-guided-possessive') {
      prompt.textContent = state.listeningMistakes ? 'Maya için her notebook kullanılır; “his” erkek sahip içindir.' : 'Maya için doğru iyelik sözcüğünü seç: her / his?';
      addAction('her notebook', 'match-her-notebook'); addAction('his notebook', 'match-his-notebook'); return;
    }
    if (state.stage === 'school-ownership-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>OWNER FOUND</strong><div class="notice-scan-lines turn-routine-lines"><span>ITEM <b>notebook</b></span><span>OWNER + POSSESSIVE <b>Maya · her notebook</b></span></div></div><span>Önce eşya üzerindeki kanıtı sahibin işaretiyle eşleştirdin, sonra iyelik sözcüğünü seçtin. Şimdi iki yeni eşyayı farklı kurgusal sahiplerle teslim et.</span>');
      prompt.textContent = 'Rehberli örnek tamamlandı.'; addAction('Sort a new lost-property set', 'start-new-lost-property-set'); return;
    }
    if (state.stage === 'school-ownership-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW FICTIONAL LOST-PROPERTY SET</strong><div class="notice-scan-lines turn-routine-lines"><span>ART CASE <b>Nora · sun badge</b></span><span>LUNCH CARD <b>Leo · 12 badge</b></span></div></div><span>Örnek eşyanın cevabı gizli. Yeni iki eşyayı rozet kanıtına göre teslim et ve sahibine uyan iyelik sözcüğünü seç.</span>');
      prompt.textContent = 'Yeni eşyaları ve rozet ipuçlarını incele.'; addAction('Inspect the new lost-property set', 'inspect-new-lost-property'); return;
    }
    if (state.stage === 'school-ownership-transfer-case-owner') {
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu: Güneş rozeti Nora’nın kartındaki güneşle eşleşiyor.' : 'Güneş rozeti ipucuyla eşleşen sahibi seç.';
      addAction('Deliver the art case to Nora', 'deliver-art-case-to-nora'); addAction('Deliver the art case to Leo', 'deliver-art-case-to-leo'); return;
    }
    if (state.stage === 'school-ownership-transfer-case-possessive') {
      prompt.textContent = state.listeningMistakes ? 'Nora için her art case kullanılır; “his” başka bir sahip içindir.' : 'Nora için doğru iyelik sözcüğü hangisi?';
      addAction('her art case', 'match-her-art-case'); addAction('his art case', 'match-his-art-case'); return;
    }
    if (state.stage === 'school-ownership-transfer-card-owner') {
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu: 12 rozeti Leo’nun ad kartıyla eşleşiyor.' : '12 rozeti ipucuyla eşleşen sahibi seç.';
      addAction('Deliver the lunch card to Leo', 'deliver-lunch-card-to-leo'); addAction('Deliver the lunch card to Nora', 'deliver-lunch-card-to-nora'); return;
    }
    if (state.stage === 'school-ownership-transfer-card-possessive') {
      prompt.textContent = state.listeningMistakes ? 'Leo için his lunch card kullanılır; “her” başka bir sahip içindir.' : 'Leo için doğru iyelik sözcüğü hangisi?';
      addAction('his lunch card', 'match-his-lunch-card'); addAction('her lunch card', 'match-her-lunch-card'); return;
    }
    if (state.stage === 'school-ownership-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW OWNERS · FOUND</strong><div class="notice-scan-lines turn-routine-lines"><span>NORA <b>her art case</b></span><span>LEO <b>his lunch card</b></span></div></div><span>İki yeni eşyayı rozet ipuçlarıyla kurgusal sahiplerine teslim ettin ve “her / his” sözcüklerini yeni eşyalara uyguladın.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'Bağımsız eşya teslimi temiz tamamlandı.'; addAction('Move adverb tiles on a sentence rail', 'start-routine-sentence-rail'); return;
    }
    if (state.stage === 'school-adverb-ready') {
      showModel('<div class="school-notice-preview"><strong>ROUTINE SENTENCE RAIL</strong><div class="notice-scan-lines turn-routine-lines"><span>ORDER CLUE <b>“First” opens the sequence.</b></span><span>ROUTINE VERB <b>I pack my bag.</b></span></div></div><span>“First” tells which routine action comes before the next one. Put it at the start of the sentence, then use the simple verb “pack” for a routine.</span>');
      prompt.textContent = 'Inspect the sentence rail before moving the adverb tile.'; addAction('Inspect the model sentence rail', 'inspect-firstly-model-rail'); return;
    }
    if (state.stage === 'school-adverb-guided-order') {
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu: “First” opens the routine step, before “I pack my bag.”' : 'Move “First” to the place that makes the routine order clear.';
      addAction('FIRST · I pack my bag.', 'place-first-at-sentence-start'); addAction('I pack my bag · FIRST', 'place-first-after-object'); return;
    }
    if (state.stage === 'school-adverb-guided-verb') {
      showModel('<span>“First” comes before the subject. A routine uses the base verb after “I”.</span>');
      prompt.textContent = state.listeningMistakes ? 'For “I”, use “pack”, not “packing”, in this simple routine.' : 'Complete the routine sentence with the matching verb form.';
      addAction('I pack my bag.', 'choose-pack-routine-verb'); addAction('I packing my bag.', 'choose-packing-routine-verb'); return;
    }
    if (state.stage === 'school-adverb-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>GUIDED SENTENCE</strong><div class="notice-scan-lines turn-routine-lines"><span>ORDER <b>First</b></span><span>ROUTINE <b>I pack my bag.</b></span></div></div><span>“First” marks the opening action and the simple verb completes the routine. Move a different adverb in a new context without the example answer.</span>');
      prompt.textContent = 'Rehberli cümle tamamlandı.'; addAction('Repair a new routine rail', 'start-new-routine-rail'); return;
    }
    if (state.stage === 'school-adverb-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · BEFORE-SCHOOL PLAN</strong><div class="notice-scan-lines turn-routine-lines"><span>ROUTINE <b>I check the timetable.</b></span><span>ADVERB TILE <b>normally</b></span></div></div><span>Örnek cümle cevabı gizli. “Normally” düzenli yapılan eylemi anlatır. Yeni cümlede uygun yeri ve rutin fiil biçimini kendin seç.</span>');
      prompt.textContent = 'Inspect the changed routine sentence.'; addAction('Inspect the new routine rail', 'inspect-timetable-routine-rail'); return;
    }
    if (state.stage === 'school-adverb-transfer-order') {
      prompt.textContent = state.listeningMistakes ? 'Düzeltme ipucu: “Normally” comes after the subject “I” and before “check”.' : 'Place “normally” where it fits in the new routine.';
      addAction('I normally check the timetable.', 'place-normally-after-subject'); addAction('I check the timetable normally.', 'place-normally-after-object'); return;
    }
    if (state.stage === 'school-adverb-transfer-verb') {
      prompt.textContent = state.listeningMistakes ? 'For “I”, use “check”, not “checking”, in this routine.' : 'Choose the verb form that completes the routine.';
      addAction('I normally check the timetable.', 'choose-check-routine-verb'); addAction('I normally checking the timetable.', 'choose-checking-routine-verb'); return;
    }
    if (state.stage === 'school-adverb-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>INDEPENDENT ROUTINE</strong><div class="notice-scan-lines turn-routine-lines"><span>ADVERB <b>normally</b></span><span>NEW SENTENCE <b>I normally check the timetable.</b></span></div></div><span>Yeni cümlede “normally” ve simple present fiilini doğru yere yerleştirdin.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'Bağımsız yeni cümle temiz tamamlandı.'; addAction('Match statement tags on the timeline', 'start-confirmation-tags'); return;
    }
    if (state.stage === 'school-tags-ready') {
      showModel('<div class="school-notice-preview"><strong>CHECK THE TIME CLUE</strong><div class="notice-scan-lines turn-routine-lines"><span>EVERY DAY <b>habit · reads</b></span><span>RIGHT NOW <b>live action · is reading</b></span></div></div><span>A question tag repeats the statement helper: simple present uses do/does; present continuous uses is/are. Use the timeline first, then connect each statement to its tag.</span>');
      prompt.textContent = 'Inspect the timeline clue and statement cards.'; addAction('Inspect the timeline board', 'inspect-habit-now-timeline'); return;
    }
    if (state.stage === 'school-tags-guided-habit') {
      prompt.textContent = state.listeningMistakes ? '“Every day” shows a repeated habit. Move Maya’s statement to the habit track.' : 'Sort the statement using its “every day” time clue.';
      addAction('Maya reads every day · HABIT', 'sort-habit-statement'); addAction('Maya reads every day · RIGHT NOW', 'sort-now-statement'); return;
    }
    if (state.stage === 'school-tags-guided-habit-tag') {
      prompt.textContent = state.listeningMistakes ? 'The statement uses “reads” (does); the tag uses “doesn’t” and the matching subject.' : 'Attach the tag that repeats the helper used by “reads”.';
      addAction('…doesn’t she?', 'attach-habit-tag'); addAction('…isn’t she?', 'attach-now-tag'); return;
    }
    if (state.stage === 'school-tags-guided-now') {
      prompt.textContent = state.listeningMistakes ? '“Right now” and “is reading” show a live action. Move the statement to NOW.' : 'Sort the live action by its “right now” clue.';
      addAction('Maya is reading now · RIGHT NOW', 'sort-now-statement'); addAction('Maya is reading now · HABIT', 'sort-habit-statement'); return;
    }
    if (state.stage === 'school-tags-guided-now-tag') {
      prompt.textContent = state.listeningMistakes ? '“Is reading” uses “is”; keep that helper in the tag.' : 'Attach the tag that repeats the helper “is”.';
      addAction('…isn’t she?', 'attach-now-tag'); addAction('…doesn’t she?', 'attach-habit-tag'); return;
    }
    if (state.stage === 'school-tags-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>TIMELINE MATCHED</strong><div class="notice-scan-lines turn-routine-lines"><span>HABIT <b>Maya reads every day, doesn’t she?</b></span><span>NOW <b>Maya is reading now, isn’t she?</b></span></div></div><span>First identify habit versus live action; then match the question tag to the helper verb.</span>');
      prompt.textContent = 'The two timeline clues and tags now agree.'; addAction('Try a new club and class scene', 'start-new-confirmation-scene'); return;
    }
    if (state.stage === 'school-tags-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · CLUB + CLASS</strong><div class="notice-scan-lines turn-routine-lines"><span>CLUB SCHEDULE <b>Leo practises every Tuesday.</b></span><span>CLASSROOM <b>Leo is drawing right now.</b></span></div></div><span>The guided names and sentences are gone. Use the schedule and live scene to identify each time meaning and matching tag.</span>');
      prompt.textContent = 'Inspect the new schedule and current classroom scene.'; addAction('Inspect new scene', 'inspect-new-confirmation-scene'); return;
    }
    if (state.stage === 'school-tags-transfer-habit') {
      prompt.textContent = state.listeningMistakes ? '“Every Tuesday” is a repeating club habit, not an action happening now.' : 'Place the club sentence on the track supported by “every Tuesday”.';
      addAction('Leo practises Tuesdays · HABIT', 'sort-club-habit-statement'); addAction('Leo practises Tuesdays · RIGHT NOW', 'sort-class-now-statement'); return;
    }
    if (state.stage === 'school-tags-transfer-habit-tag') {
      prompt.textContent = state.listeningMistakes ? '“Practises” uses does; match that helper and Leo’s subject.' : 'Attach the tag that matches “practises”.';
      addAction('…doesn’t he?', 'attach-club-habit-tag'); addAction('…isn’t he?', 'attach-class-now-tag'); return;
    }
    if (state.stage === 'school-tags-transfer-now') {
      prompt.textContent = state.listeningMistakes ? '“Right now” and “is drawing” identify the classroom live action.' : 'Sort the sentence that is happening in class now.';
      addAction('Leo is drawing · RIGHT NOW', 'sort-class-now-statement'); addAction('Leo is drawing · HABIT', 'sort-club-habit-statement'); return;
    }
    if (state.stage === 'school-tags-transfer-now-tag') {
      prompt.textContent = state.listeningMistakes ? '“Is drawing” uses is; match that helper in the tag.' : 'Attach the tag that matches “is drawing”.';
      addAction('…isn’t he?', 'attach-class-now-tag'); addAction('…doesn’t he?', 'attach-club-habit-tag'); return;
    }
    if (state.stage === 'school-tags-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT TRANSFER</strong><div class="notice-scan-lines turn-routine-lines"><span>CLUB · HABIT <b>Leo practises Tuesdays, doesn’t he?</b></span><span>CLASS · NOW <b>Leo is drawing, isn’t he?</b></span></div></div><span>Two new scenes used their time clues and verb helpers to support each tag.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'Independent tags matched the new context.'; addAction('Count book bundles and build the shelf label', 'start-resource-shelf-inventory'); return;
    }
    if (state.stage === 'school-inventory-ready') {
      showModel('<div class="school-notice-preview"><strong>RESOURCE SHELF · GROUP KEY</strong><div class="notice-scan-lines turn-routine-lines"><span>ONE LARGE BUNDLE <b>100 books</b></span><span>ONE SMALL PACK <b>10 books</b></span><span>ONE LOOSE BOOK <b>1 book</b></span></div></div><span>Count each size of group separately. For example, 2 hundreds, 3 tens and 6 single books make 200 + 30 + 6 = 236. Put each shelf count in place, then choose the label that keeps hundreds, tens and ones in order.</span>');
      prompt.textContent = 'Inspect the grouped books before counting the shelf.'; addAction('Inspect grouped books', 'inspect-grouped-resource-shelf'); return;
    }
    if (state.stage === 'school-inventory-guided-hundreds') {
      prompt.textContent = state.listeningMistakes ? 'There are two large bundles. Each bundle stands for 100 books.' : 'How many 100-book bundles are on this shelf?';
      addAction('2 groups of 100', 'count-two-hundred-book-groups'); addAction('3 groups of 100', 'count-three-hundred-book-groups'); return;
    }
    if (state.stage === 'school-inventory-guided-tens') {
      prompt.textContent = state.listeningMistakes ? 'Count only the small packs: there are three packs of 10.' : 'How many 10-book packs are shown?';
      addAction('3 groups of 10', 'count-three-ten-book-groups'); addAction('2 groups of 10', 'count-two-ten-book-groups'); return;
    }
    if (state.stage === 'school-inventory-guided-ones') {
      prompt.textContent = state.listeningMistakes ? 'The loose books are six single units; bundles were already counted.' : 'Count the loose books without recounting any bundle.';
      addAction('6 single books', 'count-six-single-books'); addAction('4 single books', 'count-four-single-books'); return;
    }
    if (state.stage === 'school-inventory-guided-label') {
      prompt.textContent = state.listeningMistakes ? 'Read the places from left to right: 2 hundreds, 3 tens, 6 ones.' : 'Build the shelf label from the three group counts.';
      addAction('236 books', 'label-shelf-two-hundred-thirty-six'); addAction('263 books', 'label-shelf-two-hundred-sixty-three'); return;
    }
    if (state.stage === 'school-inventory-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>SHELF LABEL BUILT</strong><div class="notice-scan-lines turn-routine-lines"><span>HUNDREDS · TENS · ONES <b>2 · 3 · 6</b></span><span>TOTAL <b>200 + 30 + 6 = 236</b></span></div></div><span>The grouped amounts were counted once each and kept in place-value order. Try a different restock shelf without the worked example.</span>');
      prompt.textContent = 'The inventory label matches the groups.'; addAction('Restock a new shelf', 'start-new-resource-restock'); return;
    }
    if (state.stage === 'school-inventory-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW SHELF · RESTOCK REQUEST</strong><div class="notice-scan-lines turn-routine-lines"><span>LARGE BUNDLES <b>3 groups of 100</b></span><span>SMALL PACK <b>1 group of 10</b></span><span>LOOSE BOOKS <b>4 books</b></span></div></div><span>The model label is hidden. Count the changed groups, then make a label for this shelf.</span>');
      prompt.textContent = 'Inspect the changed groups on the restock shelf.'; addAction('Inspect new restock', 'inspect-restock-book-groups'); return;
    }
    if (state.stage === 'school-inventory-transfer-hundreds') {
      prompt.textContent = state.listeningMistakes ? 'This shelf shows three large bundles of 100.' : 'Count the hundreds bundles on the new shelf.';
      addAction('3 groups of 100', 'count-three-hundred-restock-groups'); addAction('2 groups of 100', 'count-two-hundred-restock-groups'); return;
    }
    if (state.stage === 'school-inventory-transfer-tens') {
      prompt.textContent = state.listeningMistakes ? 'There is one small pack of 10.' : 'How many 10-book packs are on this shelf?';
      addAction('1 group of 10', 'count-one-ten-restock-group'); addAction('2 groups of 10', 'count-two-ten-restock-groups'); return;
    }
    if (state.stage === 'school-inventory-transfer-ones') {
      prompt.textContent = state.listeningMistakes ? 'Count the four loose books; do not count the 100 or 10 bundles again.' : 'Count only the loose books.';
      addAction('4 single books', 'count-four-single-restock-books'); addAction('5 single books', 'count-five-single-restock-books'); return;
    }
    if (state.stage === 'school-inventory-transfer-label') {
      prompt.textContent = state.listeningMistakes ? 'Three hundreds, one ten and four ones make 314, not 341.' : 'Choose the label that preserves the hundreds, tens and ones places.';
      addAction('314 books', 'label-restock-three-hundred-fourteen'); addAction('341 books', 'label-restock-three-hundred-forty-one'); return;
    }
    if (state.stage === 'school-inventory-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>RESTOCK LABEL</strong><div class="notice-scan-lines turn-routine-lines"><span>GROUPS <b>3 hundreds · 1 ten · 4 ones</b></span><span>NEW TOTAL <b>300 + 10 + 4 = 314 books</b></span></div></div><span>You counted a new grouping and built its label in place-value order.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'The new shelf label matches the restock groups.'; return;
    }

    if (state.stage === 'school-quiet-ready') {
      showModel('<div class="school-notice-preview"><strong>TEACHER IS SPEAKING</strong><div class="notice-scan-lines turn-routine-lines"><span>CLASS CARD <b>“Listen carefully and follow the steps.”</b></span><span>SCENE <b>Teacher gives a demonstration</b></span></div></div><span>Scan the instruction for the action phrase. Then place the matching action icon in the classroom scene so the learner can follow the demonstration.</span>');
      prompt.textContent = 'Read the classroom card before choosing an action.'; addAction('Inspect the instruction card', 'inspect-teacher-instruction-card'); return;
    }
    if (state.stage === 'school-quiet-guided-read') {
      prompt.textContent = state.listeningMistakes ? 'The instruction says “listen carefully”; it does not say to talk while the teacher speaks.' : 'Which action phrase tells students what to do while the teacher explains?';
      addAction('Listen carefully', 'find-quiet-listening-action'); addAction('Talk during instruction', 'find-talk-during-instruction-action'); return;
    }
    if (state.stage === 'school-quiet-guided-place') {
      prompt.textContent = state.listeningMistakes ? 'Place the listening icon by the demonstration scene so the next steps can be heard.' : 'Put the action icon where it helps the class follow the demonstration.';
      addAction('Place “listen” by the demonstration', 'place-listen-icon-at-learning-scene'); addAction('Place “talk” by the demonstration', 'place-talk-icon-at-learning-scene'); return;
    }
    if (state.stage === 'school-quiet-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>SCENE UPDATED</strong><div class="notice-scan-lines turn-routine-lines"><span>INSTRUCTION <b>Listen carefully</b></span><span>CLASS ACTION <b>Follow the demonstration</b></span></div></div><span>The action phrase matched the teacher’s instruction, so the class can hear and follow each step.</span>');
      prompt.textContent = 'Now use a different instruction in a new classroom scene.'; addAction('Open the new class scene', 'start-new-class-instruction-scene'); return;
    }
    if (state.stage === 'school-quiet-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW SCENE · CLASS DISCUSSION</strong><div class="notice-scan-lines turn-routine-lines"><span>INSTRUCTION <b>Raise your hand and wait.</b></span><span>SCENE <b>Another student is answering</b></span></div></div><span>Find the action in this new instruction, then place its icon in the scene. The earlier answer is not shown.</span>');
      prompt.textContent = 'Inspect the new class instruction.'; addAction('Inspect the class card', 'inspect-new-class-instruction'); return;
    }
    if (state.stage === 'school-quiet-transfer-read') {
      prompt.textContent = state.listeningMistakes ? 'The card says to raise a hand and wait for a turn; it does not say to call out.' : 'Scan the card: what should a student do before speaking?';
      addAction('Wait for a turn', 'find-wait-for-turn-action'); addAction('Call out', 'find-call-out-action'); return;
    }
    if (state.stage === 'school-quiet-transfer-place') {
      prompt.textContent = state.listeningMistakes ? 'Place the waiting icon beside the student listening to a classmate.' : 'Show the action in the new scene.';
      addAction('Place “wait” by the listening student', 'place-wait-icon-at-new-scene'); addAction('Place “call out” by the listening student', 'place-call-out-icon-at-new-scene'); return;
    }
    if (state.stage === 'school-quiet-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW SCENE COMPLETE</strong><div class="notice-scan-lines turn-routine-lines"><span>INSTRUCTION <b>Raise your hand and wait</b></span><span>SCENE ACTION <b>Wait for a turn</b></span></div></div><span>You found an action phrase in a different instruction and applied it to a new class scene.</span>');
      prompt.textContent = state.listeningMistakes ? 'Düzeltme kullandın; bu deneme bağımsız ustalık sayılmadı.' : 'The action matches the new instruction.'; return;
    }

    if (state.stage === 'school-schedule-ready') {
      showModel('<div class="school-notice-preview"><strong>NATIONAL DAY · TWO NOTICES</strong><div class="notice-scan-lines turn-routine-lines"><span>FLAG TEAM <b>Set up flags · 08:00–08:30</b></span><span>ASSEMBLY <b>Rehearsal after setup · assembly starts at 09:00</b></span></div></div><span>Both activities need the hall. Inspect the 3D day board, then place each event so they do not overlap.</span>');
      prompt.textContent = 'Start by inspecting both event notices on the classroom board.'; return;
    }
    if (state.stage === 'school-schedule-guided-read') {
      showModel('<div class="school-notice-preview"><strong>READ THE EVENT CLUES</strong><div class="notice-scan-lines turn-routine-lines"><span>NOTICE 1 <b>Flag setup takes 30 minutes · 08:00–08:30</b></span><span>NOTICE 2 <b>Rehearsal happens after setup and before 09:00 assembly</b></span></div></div><span>Choose the event that the first notice fixes in time. The rehearsal card is movable; placing it too early will overlap the setup.</span>');
      prompt.textContent = state.listeningMistakes ? 'The 08:00–08:30 notice fixes flag setup first. Select that event token.' : 'Which event has a fixed 08:00–08:30 time range? Select its token on the 3D board.'; return;
    }
    if (state.stage === 'school-schedule-guided-setup') {
      showModel('<div class="school-notice-preview"><strong>PLACE THE FIRST EVENT</strong><div class="notice-scan-lines turn-routine-lines"><span>FLAG SETUP <b>08:00–08:30 · fixed by notice</b></span><span>ASSEMBLY <b>Starts at 09:00</b></span></div></div><span>The setup token belongs in the time range printed on its notice. Watch how the timeline reserves that half-hour.</span>');
      prompt.textContent = state.listeningMistakes ? 'The notice gives the setup range directly: 08:00–08:30.' : 'Place the flag setup token into the time range on the notice.'; return;
    }
    if (state.stage === 'school-schedule-guided-rehearsal') {
      showModel('<div class="school-notice-preview"><strong>REPAIR THE OVERLAP</strong><div class="notice-scan-lines turn-routine-lines"><span>FLAG SETUP <b>08:00–08:30 · placed</b></span><span>REHEARSAL <b>After setup · before assembly at 09:00</b></span></div></div><span>The 08:00–08:30 slot is occupied by setup. Move rehearsal to the next half-hour so it follows setup and ends before assembly.</span>');
      prompt.textContent = state.listeningMistakes ? 'The overlap is still visible: setup is already in the first slot. Try 08:30–09:00.' : 'Move rehearsal to the first free slot after setup.'; return;
    }
    if (state.stage === 'school-schedule-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>HALL SCHEDULE · OVERLAP CLEARED</strong><div class="notice-scan-lines turn-routine-lines"><span>FLAG SETUP <b>08:00–08:30</b></span><span>REHEARSAL <b>08:30–09:00</b></span><span>ASSEMBLY <b>09:00 · starts after both</b></span></div></div><span>The timeline now fits both events. You used the “after setup” and “before 09:00” clues to clear the conflict.</span>');
      prompt.textContent = state.listeningMistakes ? 'You repaired the guided schedule; it does not count as independent mastery.' : 'Guided schedule repaired. Now apply the same reasoning at a new school venue.';
      addAction('Open the visitor-day challenge', 'start-new-visitor-schedule'); return;
    }
    if (state.stage === 'school-schedule-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW SCHOOL · VISITOR DAY</strong><div class="notice-scan-lines turn-routine-lines"><span>WELCOME DESK <b>Prepare visitor cards before arrival</b></span><span>VISITOR GROUP <b>Arrives at 10:30 · briefing starts then</b></span></div></div><span>The old schedule is gone. Read the new notices and move welcome-card preparation into a slot that finishes before the group arrives.</span>');
      prompt.textContent = 'Inspect the new visitor-day notices on the 3D board.'; return;
    }
    if (state.stage === 'school-schedule-transfer-read') {
      showModel('<div class="school-notice-preview"><strong>PLACE THE NEW EVENT</strong><div class="notice-scan-lines turn-routine-lines"><span>WELCOME CARDS <b>Must be ready before 10:30</b></span><span>VISITOR GROUP <b>Arrival · 10:30–11:00</b></span></div></div><span>Choose the half-hour that ends at the arrival boundary. The same time slot as the visitor group would keep the desk unprepared.</span>');
      prompt.textContent = state.listeningMistakes ? 'The welcome desk needs to be ready before the 10:30 arrival.' : 'Place welcome-card preparation before the group arrives.'; return;
    }
    if (state.stage === 'school-schedule-transfer-justify') {
      prompt.textContent = state.listeningMistakes ? 'Use the notice’s arrival time, 10:30, to explain why preparation belongs in the earlier slot.' : 'Which notice detail proves the welcome cards must be ready by the end of 10:00–10:30?'; return;
    }
    if (state.stage === 'school-schedule-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>VISITOR DAY · SCHEDULE READY</strong><div class="notice-scan-lines turn-routine-lines"><span>WELCOME CARDS <b>10:00–10:30</b></span><span>VISITORS <b>Arrive at 10:30</b></span></div></div><span>You used a new venue and new times, placed the preparation before arrival, and cited the time clue.</span>');
      prompt.textContent = state.listeningMistakes ? 'You used a repair hint; this is not independent mastery evidence.' : 'Independent schedule transfer complete.'; return;
    }

    if (state.stage === 'school-notice-ready') {
      showModel('<div class="school-notice-preview"><strong>SCHOOL OPEN DAY · INCOMPLETE NOTICE</strong><div class="notice-scan-lines turn-routine-lines"><span>EVENT <b>Welcome visitors</b></span><span>PLACE <b>?</b></span><span>TIME <b>10:00</b></span></div></div><span>A visitor notice is missing one important field. Inspect the board, then choose a question word that asks for the missing kind of information.</span>');
      prompt.textContent = 'Inspect the open-day notice on the 3D classroom board.'; return;
    }
    if (state.stage === 'school-notice-guided-read') {
      prompt.textContent = state.listeningMistakes ? 'The notice has no place yet. Ask WHERE for a place; WHAT asks for an item.' : 'The notice needs a place. Which question word asks where visitors should go?'; return;
    }
    if (state.stage === 'school-notice-guided-question') {
      showModel('<div class="school-notice-preview"><strong>QUESTION · WHERE?</strong><div class="notice-scan-lines turn-routine-lines"><span>MAP <b>School area names</b></span><span>HALL BOARD <b>Event times</b></span></div></div><span>A place question needs a place source. Use the campus map to find the missing location.</span>');
      prompt.textContent = state.listeningMistakes ? 'The hall board gives a time, not a place. Check the campus map.' : 'Take the place question to the source that can answer it.'; return;
    }
    if (state.stage === 'school-notice-guided-evidence') {
      prompt.textContent = state.listeningMistakes ? 'The campus map says SCHOOL GARDEN. Put that place in the PLACE field.' : 'Use the map answer to complete the missing place on the notice.'; return;
    }
    if (state.stage === 'school-notice-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>OPEN DAY · ROUTE READY</strong><div class="notice-scan-lines turn-routine-lines"><span>WHERE? <b>Campus map</b></span><span>PLACE <b>School garden</b></span><span>VISITOR ROUTE <b>Open</b></span></div></div><span>You asked for a place, checked a source that gives places, and used its answer to repair the notice.</span>');
      prompt.textContent = state.listeningMistakes ? 'You used a repair hint; this guided attempt is not independent mastery.' : 'Now repair a different event notice with a different missing field.';
      addAction('Try the new event notice', 'start-new-event-notice-transfer'); return;
    }
    if (state.stage === 'school-notice-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW EVENT · ASSEMBLY PREPARATION</strong><div class="notice-scan-lines turn-routine-lines"><span>EVENT <b>Prepare the assembly table</b></span><span>BRING <b>?</b></span><span>PLACE <b>Hall</b></span></div></div><span>The open-day notice is gone. Inspect the new event and discover which kind of detail is missing.</span>');
      prompt.textContent = 'Inspect the new assembly notice without a question-word hint.'; return;
    }
    if (state.stage === 'school-notice-transfer-read') {
      prompt.textContent = state.listeningMistakes ? 'The assembly notice needs an item to bring. Choose the question word that asks for an item.' : 'Which question word asks what item the helpers should bring?'; return;
    }
    if (state.stage === 'school-notice-transfer-question') {
      showModel('<div class="school-notice-preview"><strong>QUESTION · WHAT?</strong><div class="notice-scan-lines turn-routine-lines"><span>SUPPLY SHELF <b>Assembly materials</b></span><span>CAMPUS MAP <b>School places</b></span></div></div><span>An item question needs a supply source. Find the assembly material on the shelf.</span>');
      prompt.textContent = state.listeningMistakes ? 'The campus map gives places, not items. Check the supply shelf.' : 'Use the source that can name the missing item.'; return;
    }
    if (state.stage === 'school-notice-transfer-evidence') {
      prompt.textContent = state.listeningMistakes ? 'The supply shelf lists the BLUE CLASS BANNER. Put that item in the BRING field.' : 'Use the shelf evidence to complete the new notice.'; return;
    }
    if (state.stage === 'school-notice-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>ASSEMBLY · MATERIALS READY</strong><div class="notice-scan-lines turn-routine-lines"><span>WHAT? <b>Supply shelf</b></span><span>BRING <b>Blue class banner</b></span><span>NOTICE <b>Complete</b></span></div></div><span>You found a different missing field, used a fitting source and completed the new event notice.</span>');
      prompt.textContent = state.listeningMistakes ? 'You repaired an error; this transfer is not independent mastery evidence.' : 'Independent notice-repair transfer complete.'; return;
    }
    if (state.stage === 'school-game-design-ready') {
      showModel('<div class="school-notice-preview"><strong>MAKE A CLASS MINI-GAME</strong><div class="notice-scan-lines turn-routine-lines"><span>1ST <b>Review notes</b></span><span>2ND <b>Pair check</b></span><span>3RD <b>Share work</b></span></div></div><span>A game needs a clear goal, an order and a rule another player can follow. Inspect the model game on the classroom board.</span>');
      prompt.textContent = 'Inspect the playable class mini-game model.'; return;
    }
    if (state.stage === 'school-game-design-guided-read') { prompt.textContent = state.listeningMistakes ? 'Start with the quiet preparation step: review the notes before asking a partner to check them.' : 'Which station should a student visit first to prepare for the pair check?'; return; }
    if (state.stage === 'school-game-design-guided-second') { prompt.textContent = state.listeningMistakes ? 'The notes are reviewed. The partner check comes before sharing the finished work.' : 'After reviewing notes, which station comes second?'; return; }
    if (state.stage === 'school-game-design-guided-third') { prompt.textContent = state.listeningMistakes ? 'The pair check is finished. Sharing the work is the last station.' : 'Which classroom activity finishes this three-station game?'; return; }
    if (state.stage === 'school-game-design-guided-rule') { showModel('<div class="school-notice-preview"><strong>PLAYER RULE</strong><div class="notice-scan-lines turn-routine-lines"><span>1ST → 2ND → 3RD <b>Follow the station markers in order</b></span><span>GAME GOAL <b>Complete all three classroom actions</b></span></div></div><span>A useful rule tells the next player what to do and how the numbered stations fit together.</span>'); prompt.textContent = state.listeningMistakes ? 'A player needs one order they can follow. Add a rule that matches the 1st, 2nd and 3rd stations.' : 'Choose a short rule that explains how another player should move through your game.'; return; }
    if (state.stage === 'school-game-design-guided-test') { prompt.textContent = state.listeningMistakes ? 'The rule is set. Move the token through 1st, 2nd and 3rd to check the game.' : 'Play the model once: follow the rule with the token and see whether the route works.'; return; }
    if (state.stage === 'school-game-design-guided-complete') { showModel('<div class="school-notice-preview"><strong>MODEL GAME · PLAYABLE</strong><div class="notice-scan-lines turn-routine-lines"><span>1ST <b>Review notes</b></span><span>2ND <b>Pair check</b></span><span>3RD <b>Share work</b></span><span>TEST <b>Token follows the rule</b></span></div></div><span>You arranged the stations, wrote a player rule and tested it before sharing the game.</span>'); prompt.textContent = state.listeningMistakes ? 'The model is complete. A repaired route does not count as independent design evidence.' : 'Now design a different learning game with the model hidden.'; addAction('Design a new classroom mini-game', 'design-new-classroom-mini-game'); return; }
    if (state.stage === 'school-game-design-transfer-ready') { showModel('<div class="school-notice-preview"><strong>NEW GAME · STUDY GROUP</strong><div class="notice-scan-lines turn-routine-lines"><span>ACTIVITY <b>Plan together</b></span><span>ACTIVITY <b>Read the source card</b></span><span>ACTIVITY <b>Share feedback</b></span></div></div><span>The model is hidden. Arrange a new set of learning activities, make a rule for a new player and test your own game.</span>'); prompt.textContent = 'Inspect the new activity-card set.'; return; }
    if (state.stage === 'school-game-design-transfer-read') { prompt.textContent = state.listeningMistakes ? 'Begin with planning together so the group knows what it is going to read.' : 'Which activity should happen first in this study-group game?'; return; }
    if (state.stage === 'school-game-design-transfer-second') { prompt.textContent = state.listeningMistakes ? 'After planning, the group reads the source card before sharing feedback.' : 'What should the group do after planning together?'; return; }
    if (state.stage === 'school-game-design-transfer-third') { prompt.textContent = state.listeningMistakes ? 'The group has read the source card. Sharing feedback finishes the game.' : 'Which station belongs third in the new game?'; return; }
    if (state.stage === 'school-game-design-transfer-rule') { prompt.textContent = state.listeningMistakes ? 'Write a rule that tells a new player to follow your 1st, 2nd and 3rd stations.' : 'Add a clear rule so a new player can understand the order you designed.'; return; }
    if (state.stage === 'school-game-design-transfer-test') { prompt.textContent = state.listeningMistakes ? 'Test the token route now. If it follows your rule, the game is ready to share.' : 'Playtest the new game by moving the token through its stations in order.'; return; }
    if (state.stage === 'school-game-design-transfer-complete') { showModel('<div class="school-notice-preview"><strong>STUDY-GROUP GAME · TESTED</strong><div class="notice-scan-lines turn-routine-lines"><span>1ST <b>Plan together</b></span><span>2ND <b>Read source card</b></span><span>3RD <b>Share feedback</b></span><span>TEST <b>Rule and route match</b></span></div></div><span>You created and tested a different classroom mini-game for another player.</span>'); prompt.textContent = state.listeningMistakes ? 'You repaired the game; this is not clean independent mastery evidence.' : 'Independent game-design transfer complete.'; return; }
    if (state.stage === 'school-courier-guided-request') { showModel('<div class="school-notice-preview"><strong>LISTEN FOR THREE CLUES</strong><div class="notice-scan-lines turn-routine-lines"><span>ITEM <b>What is needed?</b></span><span>NUMBER <b>How many?</b></span><span>DESTINATION <b>Which table?</b></span></div></div><span>Listen to the classroom request. Use the words and quantity to choose a real supply crate.</span>'); prompt.textContent = 'Play the classroom request, then find the matching crate on a student desk.'; addAction('Play classroom request', 'listen-to-classroom-supply-request'); return; }
    if (state.stage === 'school-courier-guided-request-playing') { prompt.textContent = 'Listen for the item, the quantity and the destination.'; return; }
    if (state.stage === 'school-courier-guided-pickup') { prompt.textContent = 'Select the crate that matches the item and number you heard.'; return; }
    if (state.stage === 'school-courier-guided-deliver') { prompt.textContent = 'Carry the crate to the table named in the request.'; return; }
    if (state.stage === 'school-courier-guided-complete') { showModel('<div class="school-notice-preview"><strong>REQUEST DELIVERED</strong><div class="notice-scan-lines turn-routine-lines"><span>236 <b>Books collected</b></span><span>BY THE WINDOW <b>Reading table</b></span></div></div><span>Listen, identify the supply and quantity, then match the named destination. Now try a new request in the art club.</span>'); prompt.textContent = state.listeningMistakes ? 'A repaired choice is practice; continue with a new request.' : 'The classroom request is complete. Apply the same listening strategy in a new setting.'; addAction('Try the art-club request', 'start-art-club-supply-delivery'); return; }
    if (state.stage === 'school-courier-transfer-request') { showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · ART CLUB</strong><div class="notice-scan-lines turn-routine-lines"><span>ITEM <b>What is needed?</b></span><span>NUMBER <b>How many?</b></span><span>DESTINATION <b>Which table?</b></span></div></div><span>The request has changed. Listen without the guided example, then collect and deliver the correct supplies.</span>'); prompt.textContent = 'Listen to the art-club request. The room layout and supplies are different.'; addAction('Play art-club request', 'listen-to-art-club-supply-request'); return; }
    if (state.stage === 'school-courier-transfer-request-playing') { prompt.textContent = 'Listen carefully; find the item, quantity and destination in this new request.'; return; }
    if (state.stage === 'school-courier-transfer-pickup') { prompt.textContent = 'Find the crate that matches the new request.'; return; }
    if (state.stage === 'school-courier-transfer-deliver') { prompt.textContent = 'Carry the crate to the table named in the request.'; return; }
    if (state.stage === 'school-courier-transfer-complete') { showModel('<div class="school-notice-preview"><strong>ART-CLUB REQUEST DELIVERED</strong><div class="notice-scan-lines turn-routine-lines"><span>314 <b>Paper packs</b></span><span>DESTINATION <b>Art table</b></span></div></div><span>You used the spoken request to select supplies and deliver them in a different classroom activity.</span>'); prompt.textContent = state.listeningMistakes ? 'You repaired a choice; this run is not clean independent evidence.' : 'Independent listening and delivery transfer complete.'; return; }

    if (state.stage === 'school-reflection-ready') {
      showModel('<div class="school-notice-preview"><strong>PEER DIARY · CLASS POSTER</strong><div class="notice-scan-lines turn-routine-lines"><span>MISSION <b>Read · respond · revise</b></span><span>WORLD ACTION <b>Open the notebook on the desk</b></span></div></div><span>A classmate left a short study diary. Read what happened, form your own response and update it when a new detail appears.</span>');
      prompt.textContent = 'Open the peer diary on the 3D student desk to begin.'; return;
    }
    if (state.stage === 'school-reflection-guided-read') {
      showModel('<div class="school-notice-preview"><strong>PEER STUDY DIARY · CLASS POSTER</strong><p>“At first, I was not sure what to draw for our class poster. My partner showed me the river plan, and I added the labels. We finished before lunch. I felt proud.”</p></div><span>Find the diary detail that best supports why the writer felt proud. Tap that paper clue on the 3D desk.</span>');
      prompt.textContent = state.listeningMistakes ? 'The time detail is true, but it does not explain the writer’s proud feeling. Find the partner-and-plan detail.' : 'Use a detail from the diary as evidence for the writer’s feeling.'; return;
    }
    if (state.stage === 'school-reflection-guided-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR FIRST RESPONSE</strong><div class="notice-scan-lines"><span>EVIDENCE <b>Partner showed the river plan</b></span></div></div><label class="lesson-draft-label" for="mda-l175-guided-draft">Write one or two sentences: what do you think the writer learned, and how do you feel about it?</label><textarea class="lesson-draft-input" id="mda-l175-guided-draft" maxlength="220" rows="3" autocomplete="off" spellcheck="true" aria-describedby="mda-l175-guided-note"></textarea><small id="mda-l175-guided-note">Use your own words and one diary detail. The draft stays in memory on this screen, is not saved or sent, and is not automatically scored. Do not include real names or private information.</small>');
      prompt.textContent = 'Make a personal response supported by the diary, then reveal the final line and revise your response.';
      addAction('Save my first draft on this screen', 'submit-guided-reading-reflection');
      { const input = model.querySelector('#mda-l175-guided-draft'); const submit = choices.querySelector('[data-ga-action="submit-guided-reading-reflection"]'); if (input && submit) { submit.disabled = !input.value.trim(); input.addEventListener('input', () => { submit.disabled = !input.value.trim(); }); } }
      return;
    }
    if (state.stage === 'school-reflection-guided-reveal') {
      showModel('<div class="school-notice-preview"><strong>THE DIARY CONTINUES</strong><p>“Later, I showed a new student how to label the map.”</p></div><span>This detail adds what the writer did after feeling proud. Re-read your first response and decide what new thought belongs in the revised version.</span>');
      prompt.textContent = 'Use the new detail to make your response more complete.'; addAction('Reveal the new detail and revise', 'reveal-final-diary-detail'); return;
    }
    if (state.stage === 'school-reflection-guided-revise') {
      showModel('<div class="school-notice-preview"><strong>REVISE · ADD THE NEW EVIDENCE</strong><p>New detail: “I showed a new student how to label the map.”</p></div><label class="lesson-draft-label" for="mda-l175-guided-revision">Rewrite your response so it includes the writer’s feeling and the new helping detail.</label><textarea class="lesson-draft-input" id="mda-l175-guided-revision" maxlength="220" rows="3" autocomplete="off" spellcheck="true" aria-describedby="mda-l175-revision-note"></textarea><small id="mda-l175-revision-note">Your revised draft stays in memory on this screen only. It is not saved, sent or automatically scored; show it to a teacher or partner for feedback.</small>');
      const input = model.querySelector('#mda-l175-guided-revision'); if (input) input.value = schoolReflectionGuidedDraft;
      prompt.textContent = 'Keep or change your first idea based on the newly revealed diary evidence.';
      addAction('Use my revised response', 'submit-revised-reading-reflection');
      { const submit = choices.querySelector('[data-ga-action="submit-revised-reading-reflection"]'); if (input && submit) { submit.disabled = !input.value.trim(); input.addEventListener('input', () => { submit.disabled = !input.value.trim(); }); } }
      return;
    }
    if (state.stage === 'school-reflection-guided-pin') {
      showModel('<div class="school-notice-preview"><strong>REVISED NOTE · READY TO PIN</strong><div class="notice-scan-lines"><span>YOUR WORK <b>Stays on this screen</b></span><span>NEXT <b>Pin the updated reflection at the desk board</b></span></div></div><span>The notebook, evidence and revision changed your reading response. Tap the pin board beside the diary to finish this practice.</span>');
      prompt.textContent = 'Pin the revision at the green class board on the 3D desk.'; return;
    }
    if (state.stage === 'school-reflection-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>GUIDED DIARY RESPONSE · PINNED</strong><div class="notice-scan-lines"><span>READ <b>Diary evidence</b></span><span>REVISE <b>Added the final detail</b></span></div></div><span>You read, formed a personal response and revised it after new evidence. The writing was not stored or automatically scored.</span>');
      prompt.textContent = state.listeningMistakes ? 'You repaired an evidence choice; this guided run is practice, not independent mastery.' : 'Now try a new diary in a different classroom context, without the model.';
      addAction('Open a new diary in the reading corner', 'start-new-peer-diary-transfer'); return;
    }
    if (state.stage === 'school-reflection-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>NEW CONTEXT · READING CORNER</strong><div class="notice-scan-lines"><span>MODEL <b>Hidden</b></span><span>YOUR TASK <b>Read · respond · revise · pin</b></span></div></div><span>A different classmate has left a reading diary at the second desk. Open it and use the same careful reading strategy on your own.</span>');
      prompt.textContent = 'Open the new diary on the other 3D student desk.'; return;
    }
    if (state.stage === 'school-reflection-transfer-read') {
      showModel('<div class="school-notice-preview"><strong>NEW PEER DIARY · READING CORNER</strong><p>“I used to avoid reading aloud. A friend and I practised quietly, then I read one paragraph. I felt calmer.”</p></div><span>Choose the 3D paper clue that best supports why the writer felt calmer. The guided model is hidden.</span>');
      prompt.textContent = state.listeningMistakes ? 'The window detail tells where the students sat, not why the writer felt calmer. Find the practice-and-reading detail.' : 'Use a precise written detail before you write your own response.'; return;
    }
    if (state.stage === 'school-reflection-transfer-draft') {
      showModel('<div class="school-notice-preview"><strong>YOUR NEW RESPONSE</strong><div class="notice-scan-lines"><span>TEXT CLUE <b>Practised quietly, then read one paragraph</b></span></div></div><label class="lesson-draft-label" for="mda-l175-transfer-draft">Write your own response: what might the writer have learned, and what do you think or feel?</label><textarea class="lesson-draft-input" id="mda-l175-transfer-draft" maxlength="220" rows="3" autocomplete="off" spellcheck="true" aria-describedby="mda-l175-transfer-note"></textarea><small id="mda-l175-transfer-note">This is a new fictional diary. Your words stay on this screen, are not saved or sent, and are not automatically scored.</small>');
      prompt.textContent = 'Create a response for this new diary, then reveal and use its final detail.';
      addAction('Save my new first draft on this screen', 'submit-new-reading-reflection');
      { const input = model.querySelector('#mda-l175-transfer-draft'); const submit = choices.querySelector('[data-ga-action="submit-new-reading-reflection"]'); if (input && submit) { submit.disabled = !input.value.trim(); input.addEventListener('input', () => { submit.disabled = !input.value.trim(); }); } }
      return;
    }
    if (state.stage === 'school-reflection-transfer-reveal') {
      showModel('<div class="school-notice-preview"><strong>THE NEW DIARY CONTINUES</strong><p>“After class, I helped a younger visitor find a book.”</p></div><span>Read the final detail and decide whether it changes or extends your first response.</span>');
      prompt.textContent = 'Revisit your first idea before revising it.'; addAction('Reveal the final line and revise', 'reveal-new-diary-final-detail'); return;
    }
    if (state.stage === 'school-reflection-transfer-revise') {
      showModel('<div class="school-notice-preview"><strong>REVISE · USE THE NEW DETAIL</strong><p>New detail: “I helped a younger visitor find a book.”</p></div><label class="lesson-draft-label" for="mda-l175-transfer-revision">Revise your response so it uses this new detail from the diary.</label><textarea class="lesson-draft-input" id="mda-l175-transfer-revision" maxlength="220" rows="3" autocomplete="off" spellcheck="true" aria-describedby="mda-l175-transfer-revision-note"></textarea><small id="mda-l175-transfer-revision-note">Your revised work is only on this screen and is not saved or automatically scored. Ask a teacher or partner to review the evidence and your idea.</small>');
      const input = model.querySelector('#mda-l175-transfer-revision'); if (input) input.value = schoolReflectionTransferDraft;
      prompt.textContent = 'Connect your thought or feeling to both the diary and its new final detail.';
      addAction('Use my revised new-context response', 'submit-revised-new-reading-reflection');
      { const submit = choices.querySelector('[data-ga-action="submit-revised-new-reading-reflection"]'); if (input && submit) { submit.disabled = !input.value.trim(); input.addEventListener('input', () => { submit.disabled = !input.value.trim(); }); } }
      return;
    }
    if (state.stage === 'school-reflection-transfer-pin') {
      showModel('<div class="school-notice-preview"><strong>NEW REVISED NOTE · READY</strong><div class="notice-scan-lines"><span>CONTEXT <b>Reading corner</b></span><span>NEXT <b>Pin your revised work at the board</b></span></div></div><span>Pin the new-context revision to the green board beside the reading diary.</span>');
      prompt.textContent = 'Tap the 3D pin board beside the second diary.'; return;
    }
    if (state.stage === 'school-reflection-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>NEW DIARY RESPONSE · PINNED</strong><div class="notice-scan-lines"><span>CONTEXT <b>Reading corner</b></span><span>REVISION <b>New final detail included</b></span></div></div><span>You applied the reading, reflection and revision process in a new context. Your writing stayed local and was not automatically scored.</span>');
      prompt.textContent = state.listeningMistakes ? 'You repaired an evidence choice; this is not clean independent evidence.' : 'New-context response complete. A teacher or partner can review the writing rubric.'; return;
    }

    showModel('<span class="lesson-model-icon">✨</span><span>Öğrenme adımı tamamlandı.</span>');
    if (state.stage === 'school-study-ready') {
      showModel('<div class="school-notice-preview"><strong>PEER STUDY DESK · RESET REQUEST</strong><div class="notice-scan-lines turn-routine-lines"><span>BOOKS <b>Cover the work area</b></span><span>PENCILS <b>Beside the chair, out of reach</b></span></div></div><span>A classmate needs a clear desk to finish a map note. Inspect the desk board and move the misplaced items before writing a reminder.</span>');
      prompt.textContent = 'Inspect the peer study desk on the 3D classroom board.'; return;
    }
    if (state.stage === 'school-study-guided-read') {
      showModel('<div class="school-notice-preview"><strong>FIRST · CLEAR THE WORK AREA</strong><div class="notice-scan-lines turn-routine-lines"><span>BOOKS <b>Need to move into the organiser zone</b></span><span>WORK AREA <b>Must stay open for the map note</b></span></div></div><span>Move the books away first. The open desk is needed for the next action.</span>');
      prompt.textContent = state.listeningMistakes ? 'Books still cover the work area. Use the back-left organiser zone.' : 'Where should the books go so the peer can use the desk?'; return;
    }
    if (state.stage === 'school-study-guided-books') {
      prompt.textContent = state.listeningMistakes ? 'The books are cleared. Keep pencils in a reachable container, not on the chair.' : 'Now place the pencils where the peer can reach them while writing.'; return;
    }
    if (state.stage === 'school-study-guided-pencils') {
      showModel('<div class="school-notice-preview"><strong>PEER · TWO STEP REMINDER</strong><div class="notice-scan-lines turn-routine-lines"><span>STEP 1 <b>Move books to the organiser zone</b></span><span>STEP 2 <b>Place pencils in the cup</b></span></div></div><span>The desk is ready. Keep the reminder in the same order as the actions you completed.</span>');
      prompt.textContent = state.listeningMistakes ? 'Check the order: clear books first, then put the pencils within reach.' : 'Choose the reminder that matches the desk reset.'; return;
    }
    if (state.stage === 'school-study-guided-complete') {
      showModel('<div class="school-notice-preview"><strong>PEER DESK · READY</strong><div class="notice-scan-lines turn-routine-lines"><span>BOOKS <b>Organiser zone</b></span><span>PENCILS <b>Cup zone</b></span><span>REMINDER <b>Books first · pencils next</b></span></div></div><span>The ordered reminder matches the workspace changes.</span>');
      prompt.textContent = state.listeningMistakes ? 'Guided reset complete; repaired actions do not count as independent mastery.' : 'Try a different desk and audience without hints.';
      addAction('Open visitor map desk', 'start-visitor-map-desk-reset'); return;
    }
    if (state.stage === 'school-study-transfer-ready') {
      showModel('<div class="school-notice-preview"><strong>VISITOR · SCHOOL MAP TASK</strong><div class="notice-scan-lines turn-routine-lines"><span>MAP <b>Must stay visible on the desk</b></span><span>SUPPLIES <b>Books and pencils cover its work zone</b></span></div></div><span>Prepare a different desk for a visitor. Keep the map visible, then clear the extra supplies and write a new reminder for the visitor.</span>');
      prompt.textContent = 'Inspect the visitor-map workspace on the 3D board.'; return;
    }
    if (state.stage === 'school-study-transfer-read') {
      prompt.textContent = state.listeningMistakes ? 'The map is needed now. Move it to the open work zone, not under the books.' : 'Where should the school map stay so the visitor can use it?'; return;
    }
    if (state.stage === 'school-study-transfer-map') {
      prompt.textContent = state.listeningMistakes ? 'The map is visible. Clear the books and pencils from its work area.' : 'What should happen to the extra supplies before the visitor starts?'; return;
    }
    if (state.stage === 'school-study-transfer-supplies') {
      showModel('<div class="school-notice-preview"><strong>VISITOR · ORDERED REMINDER</strong><div class="notice-scan-lines turn-routine-lines"><span>STEP 1 <b>Keep the map on the open desk</b></span><span>STEP 2 <b>Move books and pencils away</b></span></div></div><span>Use the new audience and the visible map task. Do not reuse the peer note unchanged.</span>');
      prompt.textContent = state.listeningMistakes ? 'The visitor must see the map first; then clear supplies from around it.' : 'Choose a new reminder that fits this visitor task.'; return;
    }
    if (state.stage === 'school-study-transfer-complete') {
      showModel('<div class="school-notice-preview"><strong>VISITOR MAP · WORKSPACE READY</strong><div class="notice-scan-lines turn-routine-lines"><span>MAP <b>Visible on open desk</b></span><span>SUPPLIES <b>Cleared from work zone</b></span><span>NOTE <b>New audience · correct order</b></span></div></div><span>You reorganised a new workspace and created a reminder for a different audience.</span>');
      prompt.textContent = state.listeningMistakes ? 'A repaired attempt earns no independent mastery.' : 'Independent study-desk transfer complete.'; return;
    }    prompt.textContent = 'Bir sonraki seviye yeni bir okul bağlamında bağımsız uygulama yaptıracak.';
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
