<script setup lang="ts">
import { t } from '~/utils/t'
import { usePlanner } from '~/stores/planner'
import { useGame } from '~/stores/game'

/* The task card: one step at a time, short text, big buttons. The map is the work surface. */
const planner = usePlanner()
const game = useGame()
const nickname = useState<string>('masal-nickname', () => '')
const muted = useState<boolean>('masal-host-muted', () => false)

const v = computed(() => planner.variant)
const helper = computed(() => v.value.helper)
const helperOf = computed(() => v.value.helperOf)
const hello = computed(() => (nickname.value ? t('ui.hello.name', { name: nickname.value }) : t('ui.hello')))
const doneTitle = computed(() => (nickname.value ? t('ui.done.name', { name: nickname.value }) : t('ui.done')))
const stopName = (id: string) => (id === 'hive' ? t('ui.hive') : t(`name.${id}`))
const legs = computed(() => window.GAME_RULES.legs(v.value, planner.plan))
const canSpeak = computed(() => planner.plan.some(s => s !== 'hive'))
const linked = computed(() => planner.links.every(Boolean))
const counting = computed(() => planner.phase === 'replay' || planner.phase === 'replayed' || planner.phase === 'flying' || planner.phase === 'failed')
const rows = computed(() => [
  { label: t('ui.compare.route'), tried: ['hive', ...v.value.tried].map(stopName).join(' → '), mine: ['hive', ...planner.plan].map(stopName).join(' → ') },
  { label: t('ui.compare.sun'), tried: t('ui.steps', { n: planner.tried.sun }), mine: t('ui.steps', { n: planner.result.sun }) },
  { label: t('ui.compare.trips'), tried: String(planner.tried.trips), mine: String(planner.result.trips) },
  { label: t('ui.compare.delivered'), tried: t('ui.drops', { n: planner.tried.delivered }), mine: t('ui.drops', { n: planner.result.delivered }) },
])
const card = ref<HTMLElement>()
watch(() => planner.phase, () => nextTick(() => card.value?.scrollTo({ top: 0 })))
</script>

<template>
  <div v-if="planner.active && game.scene === 'world'" class="planner">
    <section ref="card" class="plan-card panel" :class="`is-${planner.phase}`" :data-phase="planner.phase" aria-live="polite">
      <h2>{{ t(planner.levelDef!.title) }}</h2>

      <template v-if="planner.phase === 'story'">
        <p class="hello">{{ hello }}</p>
        <p v-if="planner.round" class="note">{{ t('ui.more.text') }}</p>
        <p class="story">{{ t(v.story) }}</p>
        <button class="go" data-act="watch" @click="planner.watch()">{{ t('ui.watch', { helperOf }) }}</button>
      </template>

      <template v-else-if="planner.phase === 'replay'">
        <p class="story">{{ t(v.story) }}</p>
        <p class="note">{{ t('ui.watching', { helper }) }}</p>
      </template>

      <template v-else-if="planner.phase === 'replayed'">
        <p class="story">{{ t(v.story) }}</p>
        <p class="outcome">{{ t('ui.tried.result', { helper, delivered: planner.tried.delivered, need: v.need }) }}</p>
        <button class="go" data-act="find" @click="planner.go('diagnose')">{{ t('ui.find') }}</button>
        <button class="soft" @click="planner.watch()">{{ t('ui.watch.again') }}</button>
      </template>

      <template v-else-if="planner.phase === 'diagnose'">
        <p class="story">{{ t(v.story) }}</p>
        <h3>{{ t('ui.diagnose', { helperOf }) }}</h3>
        <button v-for="o in planner.diagnoseOptions" :key="o.id" class="choice" :data-option="o.id" @click="planner.diagnose(o.id)">{{ t(o.text) }}</button>
        <p v-if="planner.feedback" class="fb">{{ t(planner.feedback) }}</p>
      </template>

      <template v-else-if="planner.phase === 'plan'">
        <h3>{{ t('ui.plan') }}</h3>
        <ul class="terms">
          <li>{{ t('ui.need', { need: v.need }) }}</li>
          <li>{{ t('ui.budget', { budget: v.budget }) }}</li>
          <li>{{ t('ui.cap', { cap: v.cap }) }}</li>
          <li>{{ t('ui.endhome') }}</li>
        </ul>
        <p class="note">{{ t('ui.plan.how') }}</p>
        <ol class="strip">
          <li>{{ t('ui.hive') }}</li>
          <li v-for="(s, i) in planner.plan" :key="i"><small>{{ t('ui.steps', { n: legs[i]! }) }}</small><span>{{ stopName(s) }}</span></li>
        </ol>
        <div class="pair">
          <button class="soft" data-act="undo" :disabled="!planner.plan.length" @click="planner.undo()">{{ t('ui.undo') }}</button>
          <button class="soft" :disabled="!planner.plan.length" @click="planner.clearPlan()">{{ t('ui.clear') }}</button>
        </div>
        <button class="go" data-act="reason" :disabled="!canSpeak" @click="planner.toSentence()">{{ t('ui.reason') }}</button>
      </template>

      <template v-else-if="planner.phase === 'sentence'">
        <p class="note">{{ t('ui.sentence') }}</p>
        <div v-for="(options, i) in planner.sentenceOptions" :key="i" class="blank">
          <p>
            {{ i === 0 ? t('ui.sentence.a1', { need: v.need }) : t('ui.sentence.b1', { cap: v.cap }) }}
            <span class="slot" :class="{ full: planner.links[i] }">{{ planner.links[i] ? t(`ui.link.${planner.links[i]}`) : '…' }}</span>
            {{ i === 0 ? t('ui.sentence.a2') : t('ui.sentence.b2') }}
          </p>
          <div class="words">
            <button v-for="o in options" :key="o.id" class="word" :class="{ on: planner.links[i] === o.id }" :data-link="o.id" :aria-pressed="planner.links[i] === o.id" @click="planner.setLink(i, o.id)">{{ t(o.text) }}</button>
          </div>
        </div>
        <p v-if="planner.feedback" class="fb">{{ t(planner.feedback) }}</p>
        <button class="go" data-act="fly" :disabled="!linked" @click="planner.fly()">{{ t('ui.fly') }}</button>
        <button class="soft" @click="planner.go('plan')">{{ t('ui.fix') }}</button>
      </template>

      <template v-else-if="planner.phase === 'flying'">
        <h3>{{ t('ui.flying') }}</h3>
      </template>

      <template v-else-if="planner.phase === 'failed'">
        <h3>{{ t('ui.fail') }}</h3>
        <p class="fb">{{ t(planner.feedback || 'ui.fail') }}</p>
        <button class="go" data-act="fix" @click="planner.go('plan')">{{ t('ui.fix') }}</button>
      </template>

      <template v-else-if="planner.phase === 'compare'">
        <h3>{{ t('ui.success') }}</h3>
        <table>
          <thead><tr><th /><th class="tried">{{ helper }}</th><th class="mine">{{ t('ui.compare.you') }}</th></tr></thead>
          <tbody><tr v-for="r in rows" :key="r.label"><th scope="row">{{ r.label }}</th><td>{{ r.tried }}</td><td>{{ r.mine }}</td></tr></tbody>
        </table>
        <h3>{{ t('ui.evaluate') }}</h3>
        <button v-for="o in planner.evaluateOptions" :key="o.id" class="choice" :data-option="o.id" @click="planner.evaluate(o.id)">{{ t(o.text) }}</button>
        <p v-if="planner.feedback" class="fb">{{ t(planner.feedback) }}</p>
      </template>

      <template v-else-if="planner.phase === 'done'">
        <h3>{{ doneTitle }}</h3>
        <p>{{ t('ui.done.text') }}</p>
        <label class="own">{{ t('ui.own') }}
          <textarea v-model="planner.ownWords" rows="3" maxlength="300" @change="planner.save()" />
        </label>
        <button class="go" data-act="proceed" @click="planner.proceed()">{{ planner.helped ? t('ui.more') : t('ui.continue') }}</button>
      </template>

      <dl v-if="counting" class="meters">
        <div class="sun">
          <dt>{{ t('ui.sun') }}</dt>
          <dd><i v-for="n in v.budget" :key="n" :class="{ used: n <= planner.flight.sun }" /></dd>
        </div>
        <div><dt>{{ t('ui.pouch') }}</dt><dd>{{ planner.flight.pouch }} / {{ v.cap }}</dd></div>
        <div><dt>{{ t('ui.home') }}</dt><dd>{{ planner.flight.delivered }} / {{ v.need }}</dd></div>
      </dl>
    </section>
    <button id="mute" class="chip-btn mute" :aria-pressed="muted" :aria-label="muted ? 'Sesi aç' : 'Sesi kapat'" @click="muted = !muted">{{ muted ? '🔇' : '🔊' }}</button>
  </div>
</template>

<style scoped>
.planner {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 6;
}
.planner > * {
  pointer-events: auto;
}
.plan-card {
  position: absolute;
  left: 14px;
  top: 14px;
  width: 372px;
  max-height: calc(100dvh - 28px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 16px 18px 18px;
  font-size: 1.02rem;
  line-height: 1.45;
}
h2 {
  margin: 0 0 6px;
  font-size: 1.3rem;
  line-height: 1.2;
}
h3 {
  margin: 8px 0 6px;
  font-size: 1.08rem;
  line-height: 1.3;
}
p {
  margin: 6px 0;
}
.hello {
  font-weight: 700;
}
.note {
  color: var(--ink-soft);
}
.outcome,
.fb {
  padding: 8px 12px;
  border-radius: 12px;
  background: var(--paper-2);
  font-weight: 600;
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
  margin-top: 10px;
  background: var(--honey);
  border-color: var(--honey-deep);
}
.soft {
  display: block;
  width: 100%;
  margin-top: 8px;
}
.go:disabled,
.soft:disabled {
  opacity: 0.45;
}
.choice {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 8px 12px;
  text-align: left;
  font-weight: 600;
  line-height: 1.35;
}
.terms {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin: 6px 0;
  padding: 0;
  list-style: none;
  font-size: 0.93rem;
  font-weight: 700;
}
.terms li {
  padding: 5px 8px;
  border-radius: 10px;
  background: var(--paper-2);
  text-align: center;
}
.strip {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 6px;
  margin: 8px 0;
  padding: 0;
  list-style: none;
  font-weight: 700;
}
.strip li {
  display: grid;
  justify-items: center;
}
.strip li > span,
.strip li:first-child {
  padding: 5px 10px;
  border-radius: 10px;
  border: 2px solid var(--honey);
  background: #fff;
}
.strip small {
  color: var(--ink-soft);
  font-weight: 600;
}
.pair {
  display: flex;
  gap: 8px;
}
.blank p {
  margin: 10px 0 6px;
}
.slot {
  display: inline-block;
  min-width: 5.4em;
  border-bottom: 3px dashed var(--honey-deep);
  text-align: center;
  font-weight: 700;
}
.words {
  display: flex;
  gap: 8px;
}
.word {
  flex: 1;
}
.word.on {
  background: var(--honey);
  border-color: var(--honey-deep);
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
  line-height: 1.3;
}
th,
td {
  padding: 5px 6px;
  border-bottom: 2px solid var(--line);
  text-align: left;
  vertical-align: top;
}
thead th {
  font-size: 1rem;
}
/* The same colours as the two trails on the map. */
th.tried {
  color: #6a48c8;
}
th.mine {
  color: #b85a06;
}
.own {
  display: block;
  font-size: 0.93rem;
}
textarea {
  display: block;
  width: 100%;
  margin-top: 6px;
  padding: 8px;
  border: 2px solid var(--line);
  border-radius: 12px;
  font: inherit;
  user-select: text;
  resize: none;
}
.meters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 10px 0 0;
}
.meters div {
  padding: 6px 10px;
  border-radius: 12px;
  background: var(--paper-2);
}
.meters .sun {
  grid-column: 1 / -1;
}
.meters dt {
  font-size: 0.82rem;
  color: var(--ink-soft);
}
.meters dd {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
}
.sun dd {
  display: flex;
  gap: 4px;
  padding-top: 4px;
}
.sun i {
  flex: 1;
  height: 14px;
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
    width: 360px;
    padding: 10px 14px 12px;
    font-size: 0.93rem;
    line-height: 1.34;
  }
  h2 {
    font-size: 1.1rem;
  }
  h3 {
    font-size: 0.98rem;
    margin: 6px 0 4px;
  }
  p {
    margin: 4px 0;
  }
  .choice {
    margin-top: 6px;
    padding: 6px 10px;
  }
  .go {
    margin-top: 6px;
  }
  .soft {
    margin-top: 6px;
    min-height: 48px;
  }
  table {
    font-size: 0.82rem;
  }
  th,
  td {
    padding: 2px 4px;
  }
  .strip li > span,
  .strip li:first-child {
    padding: 2px 8px;
  }
  .blank p {
    margin: 6px 0 4px;
  }
}
</style>
