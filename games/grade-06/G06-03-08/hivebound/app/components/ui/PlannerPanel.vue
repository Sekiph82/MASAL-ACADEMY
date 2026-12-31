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
const stopName = (id: string) => (id === 'hive' ? t('ui.hive') : v.value.sites.find(s => s.id === id)?.name ?? '')
const order = computed(() => window.GAME_RULES.order(S.value))
const legs = computed(() => (step.value?.mode === 'route' ? window.GAME_RULES.legs(v.value, S.value.plan) : []))
const tried = computed(() => (step.value?.mode === 'route' ? window.GAME_RULES.simulate(v.value, v.value.tried) : null))
const counting = computed(() => !!v.value.need && (S.value.stage === 'flying' || S.value.stage === 'failed' || S.value.stage === 'replay'))
const live = useState<{ sun: number, pouch: number, delivered: number }>('plan-flight', () => ({ sun: 0, pouch: 0, delivered: 0 }))
const said = computed(() => {
  const f = S.value.feedback
  return f ? (f.text ?? t(f.key!)) : ''
})
const buildHint = computed(() => (S.value.stage === 'step' && step.value && (planner.level.phase === 'guided' || S.value.hint) ? t(`help.${step.value.code}`) : ''))
const pendingName = computed(() => (S.value.job ? stopName(S.value.job) : ''))

/** What has happened so far while a plan runs. */
const seen = computed(() => (S.value.act ? S.value.act.list.slice(0, S.value.act.i + 1) : []).slice(-3))
const more = computed(() => !!S.value.act && S.value.act.i + 1 < S.value.act.list.length)
const card = ref<HTMLElement>()
watch(() => [S.value?.stage, S.value?.si, S.value?.li, S.value?.ti, S.value?.attempt], () => nextTick(() => card.value?.scrollTo({ top: 0 })))
</script>

<template>
  <button v-if="planner.roam" class="back chip-btn primary" data-act="back" @click="planner.roam = false">{{ t('ui.back') }}</button>
  <div v-if="planner.active && game.scene === 'world'" class="planner">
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
        <p class="story">{{ v.text }}</p>

        <template v-if="S.stage === 'story'">
          <p v-if="said" class="fb" :data-ga-confirmed="planner.lastAction || undefined">{{ said }}</p>
          <button class="go" data-ga-action="watch" data-ga-prompt="watch" @click="planner.act('watch')">{{ t('ui.watch', { helper: v.helper }) }}</button>
        </template>

        <template v-else-if="S.stage === 'replay' || S.stage === 'running'">
          <p class="note" :data-ga-confirmed="planner.lastAction">{{ t(S.stage === 'replay' ? 'ui.watching' : 'ui.running', { helper: v.helper }) }}</p>
          <ul v-if="seen.length" class="log">
            <li v-for="(e, i) in seen" :key="i" :class="{ bad: !e.ok }">{{ e.text }}</li>
          </ul>
        </template>

        <template v-else-if="S.stage === 'flying'">
          <p class="note">{{ t('ui.flying') }}</p>
        </template>

        <template v-else-if="S.stage === 'failed'">
          <h3>{{ t('ui.fail') }}</h3>
          <ul v-if="seen.length" class="log">
            <li v-for="(e, i) in seen" :key="i" :class="{ bad: !e.ok }">{{ e.text }}</li>
          </ul>
          <p v-if="said !== seen[seen.length - 1]?.text" class="fb warn" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
          <p v-else class="sr-only" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
          <button class="go" data-ga-action="fix" @click="planner.act('fix')">{{ t('ui.fix') }}</button>
        </template>

        <template v-else-if="S.stage === 'done'">
          <h3>{{ t('ui.done.title') }}</h3>
          <p v-if="tried && S.flight" class="note">{{ t('ui.compare', { helper: v.helper, tried: tried.delivered, mine: S.flight.delivered }) }}</p>
          <p class="fb" :data-ga-confirmed="planner.lastAction">{{ S.wrong ? t('ui.done.help') : t('ui.done.alone') }}</p>
          <button class="go" data-ga-action="proceed" data-act="proceed" @click="planner.act('proceed')">{{ S.wrong ? t('ui.more') : t('ui.next') }}</button>
          <button class="soft" data-act="roam" @click="planner.roam = true">{{ t('ui.roam') }}</button>
        </template>

        <template v-else-if="step.mode === 'stop'">
          <p class="ask">{{ step.ask }}</p>
          <p class="answer">{{ t('ui.heading', { helper: v.helper, place: stopName(v.tried[S.heading ?? 0]!) }) }}</p>
          <p v-if="said" class="fb" :class="S.feedback?.tone" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
        </template>

        <template v-else-if="step.t === 'pick'">
          <h3 v-if="step.link" class="sentence">{{ step.link[0] }} <span class="slot">…</span> {{ step.link[1] }}</h3>
          <h3 v-else>{{ step.q }}</h3>
          <p v-if="step.link" class="note">{{ t('ui.sentence') }}</p>
          <p v-if="said" class="fb" :class="S.feedback?.tone" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
        </template>

        <template v-else>
          <p class="ask">{{ step.ask }}</p>
          <p v-if="step.note" class="answer">{{ step.note }}</p>
          <ul v-if="step.mode === 'route'" class="terms">
            <li>{{ t('ui.need', { need: v.need! }) }}</li>
            <li>{{ t('ui.budget', { budget: v.budget! }) }}</li>
            <li>{{ t('ui.cap', { cap: v.cap! }) }}</li>
            <li>{{ t('ui.endhome') }}</li>
          </ul>
          <ol v-if="step.mode !== 'who'" class="strip">
            <li v-if="step.mode === 'route'">{{ t('ui.hive') }}</li>
            <li v-for="(p, i) in S.plan" :key="i">
              <small v-if="step.mode === 'route'">{{ t('ui.steps', { n: legs[i]! }) }}</small>
              <span>{{ step.mode === 'seq' ? `${i + 1}. ` : '' }}{{ stopName(p) }}</span>
            </li>
            <li v-if="!S.plan.length && step.mode !== 'route'" class="empty">{{ t('ui.empty') }}</li>
          </ol>
          <template v-if="step.mode === 'who' && S.job">
            <p class="note">{{ t('ui.who.pick', { job: pendingName }) }}</p>
            <div class="bees">
              <button v-for="h in step.helpers" :key="h.id" class="word" :data-ga-action="`bee-${h.id}`" @click="planner.act(`bee-${h.id}`)">{{ h.name }}</button>
            </div>
          </template>
          <p v-if="buildHint" class="hint">{{ buildHint }}</p>
          <p v-if="said" class="fb" :class="S.feedback?.tone" :data-ga-confirmed="planner.lastAction">{{ said }}</p>
          <div class="pair">
            <button v-if="can('undo')" class="soft" data-ga-action="undo" @click="planner.act('undo')">{{ t('ui.undo') }}</button>
            <button v-if="can('clear')" class="soft" data-ga-action="clear" @click="planner.act('clear')">{{ t('ui.clear') }}</button>
            <button v-if="can('hint')" class="soft" data-ga-action="hint" @click="planner.act('hint')">{{ t('ui.hint') }}</button>
          </div>
          <button v-if="can('check')" class="go" data-ga-action="check" @click="planner.act('check')">{{ step.mode === 'route' ? t('ui.fly') : t('ui.run') }}</button>
        </template>

        <dl v-if="counting" class="meters">
          <div class="sun">
            <dt>{{ t('ui.sun') }}</dt>
            <dd><i v-for="n in v.budget" :key="n" :class="{ used: n <= live.sun }" /></dd>
          </div>
          <div><dt>{{ t('ui.pouch') }}</dt><dd>{{ live.pouch }} / {{ v.cap }}</dd></div>
          <div><dt>{{ t('ui.home') }}</dt><dd>{{ live.delivered }} / {{ v.need }}</dd></div>
        </dl>
        <button v-if="can('reread') && v.need !== undefined" class="reread" data-ga-action="reread" @click="planner.act('reread')">{{ t('ui.reread') }}</button>
      </template>
    </section>
    <!-- Three bees on the map each say one answer; the child taps the bee they agree with. -->
    <div v-if="!S.done && S.stage === 'step' && step.t === 'pick'" class="bubbles">
      <button v-for="(original, i) in order" :key="`${S.li}-${S.ti}-${S.si}-${i}`" class="choice" :data-ga-action="`opt-${i}`" @click="planner.act(`opt-${i}`)">{{ step.options![original]![0] }}</button>
    </div>
    <!-- Running a plan is driven from the bees beside the map, not from the card. -->
    <div v-if="!S.done && (S.stage === 'replay' || S.stage === 'running' || S.stage === 'flying')" class="bubbles">
      <button v-if="S.stage !== 'flying' && more" class="choice" data-ga-action="next" data-ga-prompt="next" @click="planner.act('next')">{{ t('ui.next.step') }}</button>
      <button v-else class="choice" data-ga-action="land" data-ga-prompt="land" @click="planner.act('land')">{{ t('ui.skip') }}</button>
    </div>
    <div v-if="!S.done && S.stage === 'step' && step.mode === 'stop'" class="bubbles">
      <button class="choice stop" data-ga-action="stop" @click="planner.act('stop')">{{ t('ui.stop') }}</button>
      <button class="choice" data-ga-action="next" @click="planner.act('next')">{{ t('ui.go') }}</button>
    </div>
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
.plan-card {
  position: absolute;
  left: 12px;
  top: 12px;
  width: 430px;
  max-height: calc(100dvh - 24px);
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
  position: absolute;
  right: 16px;
  bottom: 84px;
  display: grid;
  gap: 14px;
  width: min(380px, calc(100vw - 560px));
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
.reread {
  display: block;
  margin: 8px 0 0;
  min-height: 48px;
  padding: 0 14px;
  border-radius: 12px;
  border: 2px solid var(--line);
  background: transparent;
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
  .plan-card {
    width: 520px;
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
    gap: 12px;
    bottom: 76px;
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
  .reread {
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
