<script setup lang="ts">
import { t } from '~/utils/t'
import { usePlanner } from '~/stores/planner'
import { useGame } from '~/stores/game'

/*
 * The task card. The map is the work surface for plans; the card holds the text,
 * the questions and the few buttons. Every button is one engine action (data-ga-action).
 */
const planner = usePlanner()
const game = useGame()
const nickname = useState<string>('masal-nickname', () => '')
const muted = useState<boolean>('masal-host-muted', () => false)

const S = computed(() => planner.S!)
const v = computed(() => planner.variant)
const step = computed(() => planner.step)
const can = (id: string) => planner.legal.includes(id)
const hello = computed(() => (nickname.value ? t('ui.hello.name', { name: nickname.value }) : t('ui.hello')))
const wonTitle = computed(() => (nickname.value ? t('ui.won.name', { name: nickname.value }) : t('ui.won')))
const sites = computed(() => window.GAME_RULES.sitesOf(v.value, step.value))
const stopName = (id: string) => (id === 'hive' ? t('ui.hive') : sites.value.find(x => x.id === id)?.name ?? v.value.sites.find(x => x.id === id)?.name ?? '')
const order = computed(() => window.GAME_RULES.order(S.value))
const legs = computed(() => (step.value?.mode === 'route' ? window.GAME_RULES.legs(v.value, S.value.plan) : []))
const tried = computed(() => (v.value.need !== undefined ? window.GAME_RULES.simulate(v.value, v.value.tried) : null))
const counting = computed(() => !!v.value.need && (S.value.stage === 'flying' || S.value.stage === 'failed' || S.value.stage === 'replay'))
const live = useState<{ sun: number, pouch: number, delivered: number }>('plan-flight', () => ({ sun: 0, pouch: 0, delivered: 0 }))
const said = computed(() => {
  const f = S.value.feedback
  return f ? (f.text ?? t(f.key!)) : ''
})
const buildHint = computed(() => (S.value.stage === 'step' && step.value && (planner.level.phase === 'guided' || S.value.hint) ? t(`help.${step.value.code}`) : ''))
const pendingName = computed(() => (S.value.job ? stopName(S.value.job) : ''))
const moment = computed(() => (step.value?.mode === 'moments' ? step.value.moments![S.value.moment] : null))
const line = computed(() => (step.value?.mode === 'tell' ? step.value.lines![S.value.plan.length] : null))
/** The plan as a row of chips; only where the order or the choice itself is the answer. */
const strip = computed(() => {
  const m = step.value?.mode
  if (!m || bare.includes(m)) return null
  if (m === 'fill') return step.value!.base!.map(x => (x === null ? S.value.plan[0] ?? '' : x))
  if (m === 'flag') return S.value.plan
  return S.value.plan
})
const bare = ['who', 'swap', 'tell', 'duel', 'moments', 'look', 'predict', 'stop', 'move', 'method']
const running = computed(() => S.value.stage === 'replay' || S.value.stage === 'running')
const more = computed(() => !!S.value.act && S.value.act.i + 1 < S.value.act.list.length)
const card = ref<HTMLElement>()
const glow = ref(0)
function reread() {
  planner.act('reread')
  glow.value++
  card.value?.scrollTo({ top: 0 })
}
watch(() => [S.value?.stage, S.value?.si, S.value?.li, S.value?.ti, S.value?.attempt], () => nextTick(() => card.value?.scrollTo({ top: 0 })))
</script>

<template>
  <button v-if="planner.roam" class="back chip-btn primary" data-act="back" @click="planner.roam = false">{{ t('ui.back') }}</button>
  <div v-if="planner.active && game.scene === 'world'" class="planner">
    <div class="column">
    <section ref="card" class="plan-card panel" :class="`is-${S.stage}`" :data-stage="S.stage" data-ga-hud>
      <header>
        <h2 data-ga-copy="title">{{ S.done ? t('title') : planner.task.title }}</h2>
        <p class="count" data-ga-goal>{{ t('goal.task', { n: planner.number, total: planner.total }) }}</p>
      </header>

      <template v-if="S.done">
        <h3>{{ wonTitle }}</h3>
        <p>{{ t('ui.won.text') }}</p>
        <button class="go" data-act="close" @click="planner.close()">{{ t('ui.continue') }}</button>
        <button class="soft" data-ga-ui="restart" data-ga-restart @click="planner.reset()">{{ t('ui.again') }}</button>
      </template>

      <template v-else>
        <p v-if="S.stage === 'story' && planner.number === 1 && !S.attempt" class="hello">{{ hello }} {{ t('ui.start.text') }}</p>
        <p :key="glow" class="story" :class="{ glow: glow }">{{ v.text }}</p>

        <template v-if="S.stage === 'story'">
          <p v-if="said" class="fb" :data-ga-confirmed="planner.lastAction || undefined">{{ said }}</p>
        </template>

        <template v-else-if="running">
          <p class="note" :data-ga-confirmed="planner.lastAction">{{ t(S.stage === 'replay' ? 'ui.watching' : 'ui.running', { helper: v.helper }) }}</p>
        </template>

        <template v-else-if="S.stage === 'flying'">
          <p class="note">{{ t('ui.flying') }}</p>
        </template>

        <template v-else-if="S.stage === 'failed'">
          <h3>{{ t('ui.fail') }}</h3>
          <p class="fb warn" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
        </template>

        <template v-else-if="S.stage === 'done'">
          <h3>{{ t('ui.done.title') }}</h3>
          <p v-if="tried && S.flight" class="note">{{ t('ui.compare', { helper: v.helper, tried: tried.delivered, mine: S.flight.delivered }) }}</p>
          <p class="fb" :data-ga-confirmed="planner.lastAction">{{ S.wrong ? t('ui.done.help') : t('ui.done.alone') }}</p>
        </template>

        <template v-else>
          <p v-if="step.note" class="answer">{{ step.note }}</p>
          <p class="ask">{{ moment ? moment.say : step.ask }}</p>
          <p v-if="moment" class="note">{{ step.ask }}</p>
          <p v-if="step.mode === 'stop'" class="answer">{{ t('ui.heading', { helper: v.helper, place: stopName(v.tried[S.heading ?? 0]!) }) }}</p>
          <p v-if="line" class="answer">{{ line.sa }} <span class="slot">…</span> {{ line.sb }}</p>
          <ul v-if="step.mode === 'route'" class="terms">
            <li>{{ t('ui.need', { need: v.need! }) }}</li>
            <li>{{ t('ui.budget', { budget: v.budget! }) }}</li>
            <li>{{ t('ui.cap', { cap: v.cap! }) }}</li>
            <li>{{ t('ui.endhome') }}</li>
          </ul>
          <ol v-if="strip" class="strip">
            <li v-if="step.mode === 'route'">{{ t('ui.hive') }}</li>
            <li v-for="(p, i) in strip" :key="i">
              <small v-if="step.mode === 'route'">{{ t('ui.steps', { n: legs[i]! }) }}</small>
              <span>{{ step.mode === 'seq' || step.mode === 'fill' || step.mode === 'count' || step.mode === 'front' ? `${i + 1}. ` : '' }}{{ p ? stopName(p) : t('ui.gap') }}</span>
            </li>
            <li v-if="!strip.length && step.mode !== 'route'" class="empty">{{ t(step.mode === 'flag' ? 'ui.noflag' : 'ui.empty') }}</li>
          </ol>
          <template v-if="step.mode === 'who' && S.job">
            <p class="note">{{ t('ui.who.pick', { job: pendingName }) }}</p>
          </template>
          <p v-if="step.mode === 'move' && S.job" class="note">{{ t('ui.move.where', { job: pendingName }) }}</p>
          <p v-if="buildHint" class="hint">{{ buildHint }}</p>
          <p v-if="said" class="fb" :class="S.feedback?.tone" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
        </template>

        <dl v-if="counting" class="meters">
          <div class="sun">
            <dt>{{ t('ui.sun') }}</dt>
            <dd><i v-for="n in v.budget" :key="n" :class="{ used: n <= live.sun }" /></dd>
          </div>
          <div><dt>{{ t('ui.pouch') }}</dt><dd>{{ live.pouch }} / {{ v.cap }}</dd></div>
          <div><dt>{{ t('ui.home') }}</dt><dd>{{ live.delivered }} / {{ v.need }}</dd></div>
        </dl>
      </template>
    </section>
    <!-- Every move that is not on a place of the map: big buttons beside it, never on the card. -->
    <div v-if="!S.done" class="bubbles">
      <template v-if="S.stage === 'story'">
        <button class="go" data-ga-action="watch" data-ga-prompt="watch" @click="planner.act('watch')">{{ t('ui.watch', { helper: v.helper }) }}</button>
      </template>
      <template v-else-if="running || S.stage === 'flying'">
        <button v-if="S.stage !== 'flying' && more" class="choice" data-ga-action="next" data-ga-prompt="next" @click="planner.act('next')">{{ t('ui.next.step') }}</button>
        <button v-else class="choice" data-ga-action="land" data-ga-prompt="land" @click="planner.act('land')">{{ t('ui.skip') }}</button>
      </template>
      <button v-else-if="S.stage === 'failed'" class="go" data-ga-action="fix" @click="planner.act('fix')">{{ t('ui.fix') }}</button>
      <template v-else-if="S.stage === 'done'">
        <button class="go" data-ga-action="proceed" data-act="proceed" @click="planner.act('proceed')">{{ S.wrong ? t('ui.more') : t('ui.next') }}</button>
        <button class="soft" data-act="roam" @click="planner.roam = true">{{ t('ui.roam') }}</button>
      </template>
      <template v-else>
        <template v-if="step.mode === 'stop'">
          <button class="choice stop" data-ga-action="stop" @click="planner.act('stop')">{{ t('ui.stop') }}</button>
          <button class="choice" data-ga-action="next" @click="planner.act('next')">{{ t('ui.go') }}</button>
        </template>
        <template v-if="step.mode === 'tell'">
          <button v-for="i in order" :key="i" class="choice" :data-ga-action="`word-${i}`" @click="planner.act(`word-${i}`)">{{ step.words![i] }}</button>
        </template>
        <template v-if="step.mode === 'duel'">
          <template v-for="i in order" :key="i">
            <button v-if="!S.ran[i]" class="choice" :data-ga-action="`run-${i}`" @click="planner.act(`run-${i}`)">{{ t('ui.run.a', { name: step.plans![i]!.name }) }}</button>
            <div v-else class="seenplan">
              <p>{{ step.plans![i]!.name }}: {{ step.plans![i]!.end }}</p>
              <button v-if="can(`take-${i}`)" class="choice" :data-ga-action="`take-${i}`" @click="planner.act(`take-${i}`)">{{ t('ui.take', { name: step.plans![i]!.name }) }}</button>
              <button v-else class="soft" :data-ga-action="`run-${i}`" @click="planner.act(`run-${i}`)">{{ t('ui.run.a', { name: step.plans![i]!.name }) }}</button>
            </div>
          </template>
        </template>
        <div v-if="step.mode === 'who' && S.job" class="bees">
          <button v-for="h in step.helpers" :key="h.id" class="word" :data-ga-action="`bee-${h.id}`" @click="planner.act(`bee-${h.id}`)">{{ h.name }}</button>
        </div>
        <div v-if="can('undo') || can('clear') || can('hint')" class="pair">
          <button v-if="can('undo')" class="soft" data-ga-action="undo" @click="planner.act('undo')">{{ t('ui.undo') }}</button>
          <button v-if="can('clear')" class="soft" data-ga-action="clear" @click="planner.act('clear')">{{ t('ui.clear') }}</button>
          <button v-if="can('hint')" class="soft" data-ga-action="hint" @click="planner.act('hint')">{{ t('ui.hint') }}</button>
        </div>
        <button v-if="can('check')" class="go" data-ga-action="check" @click="planner.act('check')">{{ step.mode === 'route' ? t('ui.fly') : t('ui.run') }}</button>
      </template>
    </div>
    </div>
    <button v-if="!S.done && can('reread')" class="reread" data-ga-action="reread" @click="reread">{{ t('ui.reread') }}</button>
    <button id="mute" class="chip-btn mute" :aria-pressed="muted" :aria-label="muted ? t('ui.sound.off') : t('ui.sound.on')" @click="muted = !muted">{{ muted ? '🔇' : '🔊' }}</button>
  </div>
</template>

<style scoped>
.back {
  position: fixed;
  left: 50%;
  bottom: 16px;
  z-index: 7;
  min-height: 56px;
  padding: 0 24px;
  transform: translateX(-50%);
  font-size: 1.1rem;
}
.planner {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  --ink-soft: #745440;
}
.planner > * {
  pointer-events: auto;
}
/* Card and buttons share the left side; the whole rest of the screen belongs to the map. */
.column {
  position: absolute;
  left: 12px;
  top: 12px;
  bottom: 12px;
  width: 430px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}
.column > * {
  pointer-events: auto;
}
.plan-card {
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 14px 18px 16px;
  font-size: 1.15rem;
  line-height: 1.4;
}
header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
h2 {
  margin: 0 0 4px;
  font-size: 1.28rem;
  line-height: 1.2;
}
h3 {
  margin: 8px 0 4px;
  font-size: 1.15rem;
  line-height: 1.3;
}
p {
  margin: 6px 0;
}
.count {
  white-space: nowrap;
  font-size: 1.15rem;
  color: var(--ink-soft);
}
.hello {
  font-weight: 700;
}
.note {
  color: var(--ink-soft);
}
.ask {
  font-weight: 700;
}
.fb,
.hint,
.answer {
  padding: 7px 11px;
  border-radius: 12px;
  background: var(--paper-2);
  font-weight: 600;
}
.hint {
  font-weight: 500;
}
.go,
.soft,
.choice,
.word {
  min-height: 50px;
  border-radius: 14px;
  border: 2px solid var(--line);
  background: #fff;
  font-size: 1.15rem;
  font-weight: 700;
}
.go {
  display: block;
  width: 100%;
  margin-top: 8px;
  background: var(--honey);
  border-color: var(--honey-deep);
}
.soft {
  flex: 1;
  width: 100%;
  margin-top: 8px;
}
.bubbles {
  flex: 0 0 auto;
  display: grid;
  gap: 12px;
}
.choice {
  position: relative;
  padding: 10px 14px 10px 52px;
  text-align: left;
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.3;
}
.choice::before {
  content: '🐝';
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.7rem;
}
.choice::after {
  content: '';
  position: absolute;
  left: 22px;
  bottom: -9px;
  border: 8px solid transparent;
  border-bottom: 0;
  border-top-color: var(--line);
}
.story.glow {
  animation: glow 1.4s ease-out;
}
@keyframes glow {
  0%, 45% { background: #ffe08a; box-shadow: 0 0 0 6px #ffe08a; }
  100% { background: transparent; box-shadow: 0 0 0 6px transparent; }
}
.seenplan {
  padding: 8px 10px;
  border-radius: 14px;
  background: var(--panel-bg);
  box-shadow: var(--shadow);
  font-weight: 600;
  font-size: 1.15rem;
}
.seenplan p {
  margin: 0 0 6px;
}
.seenplan button {
  width: 100%;
}
.reread {
  font-size: 1.15rem;
  position: absolute;
  right: 76px;
  bottom: 14px;
  min-height: 52px;
  padding: 0 14px;
  border-radius: 12px;
  border: 2px solid var(--line);
  background: #fff;
  font-weight: 600;
  color: var(--ink-soft);
}
.terms {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin: 6px 0;
  padding: 0;
  list-style: none;
  font-size: 1.15rem;
  font-weight: 700;
}
.terms li {
  padding: 4px 8px;
  border-radius: 10px;
  background: var(--paper-2);
  text-align: center;
}
.strip {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 6px;
  margin: 6px 0;
  padding: 0;
  list-style: none;
  font-weight: 700;
}
.strip li {
  display: grid;
  justify-items: center;
}
.strip li > span,
.strip li:first-child:not(.empty) {
  padding: 4px 10px;
  border-radius: 10px;
  border: 2px solid var(--honey);
  background: #fff;
}
.strip .empty {
  font-weight: 500;
  color: var(--ink-soft);
}
.strip small {
  color: var(--ink-soft);
  font-weight: 600;
}
.pair,
.bees {
  display: flex;
  gap: 8px;
}
.word {
  flex: 1;
}
.log {
  display: grid;
  gap: 4px;
  margin: 6px 0;
  padding: 0;
  list-style: none;
  font-weight: 600;
}
.log li {
  padding: 5px 10px;
  border-radius: 10px;
  border-left: 6px solid #4fb548;
  background: var(--paper-2);
}
.log li.bad {
  border-left-color: #d6452f;
}
.choice.stop {
  background: #ffd2c8;
  border-color: #d6452f;
}
.slot {
  display: inline-block;
  min-width: 3em;
  border-bottom: 3px dashed var(--honey-deep);
  text-align: center;
}
.meters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 10px 0 0;
}
.meters div {
  padding: 5px 10px;
  border-radius: 12px;
  background: var(--paper-2);
}
.meters .sun {
  grid-column: 1 / -1;
}
.meters dt {
  font-size: 1.15rem;
  color: var(--ink-soft);
}
.meters dd {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
}
.sun dd {
  display: flex;
  gap: 4px;
  padding-top: 4px;
}
.sun i {
  flex: 1;
  height: 13px;
  border-radius: 5px;
  background: var(--honey);
  transition: background 250ms;
}
.sun i.used {
  background: #d9cbb4;
}
.mute {
  position: absolute;
  right: 14px;
  bottom: 14px;
  padding: 0;
  width: 52px;
  height: 52px;
  font-size: 1.3rem;
}
@media (max-height: 650px) {
  .column {
    width: 500px;
    gap: 8px;
  }
  .plan-card {
    padding: 6px 14px 8px;
    font-size: 1.07rem;
    line-height: 1.22;
  }
  h2 {
    font-size: 1.15rem;
  }
  .count,
  .terms,
  .meters dt {
    font-size: 1.07rem;
  }
  h3 {
    font-size: 1.07rem;
    margin: 4px 0 2px;
  }
  .log li {
    padding: 2px 9px;
  }
  p {
    margin: 3px 0;
  }
  .fb,
  .hint,
  .answer {
    padding: 4px 9px;
  }
  .bubbles {
    gap: 8px;
  }
  .choice {
    padding: 6px 10px 6px 48px;
    font-size: 1.07rem;
    line-height: 1.2;
  }
  .go,
  .soft {
    min-height: 48px;
    margin-top: 4px;
  }
  .strip {
    margin: 3px 0;
  }
}
.plan-card small {
  font-size: 1.15rem;
}
</style>
