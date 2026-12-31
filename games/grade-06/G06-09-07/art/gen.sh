# Kuyruktan tek tek: bash art/gen.sh  (depo kökünden)
for n in mehter halk sanat bando modern koy avlu fasil arsiv sahne singers; do
  [ -f games/grade-06/G06-09-07/art/drafts/$n.png ] && continue
  echo "== $n"
  bash C:/Users/sekip/AppData/Local/Temp/claude/s/624805428898/scratchpad/ajan/sira.sh codex python "C:/Users/sekip/.claude/plugins/synced/0fd78269-76c1-4c41-9685-32202faa4ba4_8bb8ed02-0424-4016-8457-de11165af8ae/codex-imagegen/skills/codex-imagegen/scripts/run.py" games/grade-06/G06-09-07/art/imagegen-$n.json 2>&1 | tail -4
done
echo BITTI
