import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function importSource(file) {
  const source = await readFile(new URL(file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const {
  appendMentionDraft,
  applySquadPreset,
  buildEssenceText,
  buildSessionMarkdown,
  detectTurnInteractions,
  extractStageConflicts,
  extractStageConsensuses,
  groupMessagesByRound,
  resolveFullPreviewThesis,
  syncSeatsWithRoutes,
  togglePresetSeat,
  validateDraftInput,
} = await importSource("../src/ai-council-model.ts");
const {
  COUNCIL_BETROTHAL_SAMPLE: betrothalDemo,
  COUNCIL_DEMO_SAMPLE: demo,
  COUNCIL_DEMO_SAMPLES: demoSamples,
  COUNCIL_MODE_GUIDE: modes,
  COUNCIL_QUICK_STARTERS: starters,
} = await importSource("../src/council-demo-sample.ts");

const approved = [
  "socrates", "zhuangzi", "nietzsche", "kant", "first-principles", "pragmatism",
  "elon-musk", "andrej-karpathy", "jensen-huang", "donald-trump", "jeff-dean", "ilya-sutskever",
  "demis-hassabis", "dario-amodei", "john-carmack",
  "feng-ge", "tong-jincheng", "pragmatic-investor", "senior-pm", "frontline-worker",
];
const presets = demo.participants.map(({ preset_id, name, lens }) => ({ id: preset_id, name, lens, prompt: lens }));
const routes = [{ id: "default" }, { id: "alternate" }];
const squad = { preset_ids: presets.map((preset) => preset.id) };

test("sample and all five starters reference registered public personas", () => {
  assert.equal(new Set(modes.map((mode) => mode.id)).size, 4);
  assert.equal(demo.topic, "中国人为什么不上班就会焦虑？");
  assert.deepEqual(demo.participants.map((item) => item.preset_id), ["socrates", "zhuangzi", "elon-musk", "feng-ge"]);
  assert.deepEqual(starters[0].presetIds, demo.participants.map((item) => item.preset_id));
  assert.equal(starters.length, 5);
  assert.deepEqual(starters.map((starter) => starter.mode), ["debate", "debate", "redteam", "debate", "decision"]);
  assert(starters.every((starter) => starter.presetIds.length === 4 && starter.presetIds.every((id) => approved.includes(id))));
  assert.equal(demoSamples.length, 2);
  for (const sample of [demo, betrothalDemo]) {
    const rounds = groupMessagesByRound(sample.messages);
    assert.deepEqual(rounds.map(({ roundNo, items }) => [roundNo, items.length]), [[1, 4], [2, 4]]);
    for (const { items } of rounds) {
      assert.deepEqual(items.map((item) => item.speaker_id), sample.participants.map((seat) => seat.id));
      for (const turn of items) {
        assert(turn.reasoning?.startsWith("样片推演"));
        assert(sample.participants.some((seat) => seat.name === turn.reply_to_speaker_name && seat.id !== turn.speaker_id));
        assert(turn.content.includes(`@${turn.reply_to_speaker_name}`));
      }
    }
  }
});

test("both demos produce structured clashes and active consensus focus", () => {
  for (const sample of [demo, betrothalDemo]) {
    const conflicts = extractStageConflicts(sample);
    const consensuses = extractStageConsensuses(sample);
    assert.equal(conflicts.length, 2);
    assert.equal(consensuses.length, 3);
    assert.equal(sample.summary.questions.length, 3);
    assert(conflicts.every(({ left, right }) => left.speakerIds.length && right.speakerIds.length));
    const interactions = new Set(sample.messages.map((message) => detectTurnInteractions(message, sample.participants)?.kind));
    assert(interactions.has("clash"));
    assert(interactions.has("echo"));
  }
  assert.deepEqual(demo.summary.divergences.map(({ sides }) => sides.map(({ speakers }) => speakers[0])),
    [["庄子", "马斯克"], ["苏格拉底", "峰哥"]]);
  assert.deepEqual(betrothalDemo.participants.map((item) => item.preset_id),
    ["tong-jincheng", "feng-ge", "donald-trump", "first-principles"]);
});

test("a preview retains its full thesis and its full final source paragraph", () => {
  const message = demo.messages[0];
  const preview = resolveFullPreviewThesis(message);
  assert(preview.thesis.startsWith("上班替你安排好了每天该干嘛"));
  assert(preview.blocks.length >= 2);
  const originalLastParagraph = message.content.split("\n\n").at(-1);
  assert(JSON.stringify(preview.blocks).includes(originalLastParagraph));
});

test("reply mention appends to existing draft and repeats do not duplicate", () => {
  const initial = "忙和闲都要定目标吗？";
  const mention = appendMentionDraft(initial, "庄子");
  assert.equal(mention, "忙和闲都要定目标吗？ @庄子 ");
  assert.equal(appendMentionDraft(mention, "庄子"), mention);
});

test("configured model assignment applies to presets and skips removed routes", () => {
  const seatRoutes = { "feng-ge": "alternate" };
  const seats = applySquadPreset(squad, presets, routes, 6, seatRoutes);
  assert.deepEqual(seats.map((seat) => seat.route_id), ["default", "default", "default", "alternate"]);
  assert.equal(togglePresetSeat([], presets[3], routes, 6, seatRoutes)[0].route_id, "alternate");
  const explicit = [{ ...seats[3], route_id: "default" }];
  assert.equal(syncSeatsWithRoutes(explicit, routes, seatRoutes)[0].route_id, "default");
  assert.equal(syncSeatsWithRoutes([seats[3]], [routes[0]], seatRoutes)[0].route_id, "default");
  assert.equal(syncSeatsWithRoutes([seats[3]], [], seatRoutes)[0].route_id, "");
});

test("draft validation accepts two to six seats and requires a configured model", () => {
  const seats = Array.from({ length: 6 }, (_, index) => ({ name: `角色 ${index}`, prompt: "模拟视角" }));
  const draft = {
    topic: "议题",
    context: "",
    ready: true,
    maxRounds: 4,
    seats,
    limits: {
      min_participants: 2, max_participants: 6, min_rounds: 1, max_rounds: 4,
      max_topic_chars: 100, max_context_chars: 100,
    },
  };
  assert.equal(validateDraftInput(draft), null);
  assert.equal(validateDraftInput({ ...draft, seats: seats.slice(0, 2) }), null);
  assert.match(validateDraftInput({ ...draft, ready: false }), /配置模型/);
  assert.match(validateDraftInput({ ...draft, maxRounds: 5 }), /1–4/);
  assert.match(validateDraftInput({ ...draft, seats: seats.slice(0, 1) }), /2–6/);
});

test("Markdown includes transcripts and copying highlights includes both positions", () => {
  assert(buildSessionMarkdown(demo).includes(demo.messages[0].content));
  const essence = buildEssenceText(demo);
  const clash = demo.summary.divergences[0];
  assert(essence.includes(clash.sides[0].stance));
  assert(essence.includes(clash.sides[1].stance));
});
