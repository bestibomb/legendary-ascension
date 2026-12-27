import { S } from "../game/state";
import { $ } from "../ui/dom";
import { card } from "../ui/cards";
import { instant, nameOf } from "../abilities/catalog";
import { run, type Action, skipFraction } from "./run";
const actions = {
  reroll: [
    "M19 11a7 7 0 1 0-2 6M19 4v7h-7",
    "Redraw unlocked cards at the same level.",
  ],
  banish: [
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12",
    "Remove future upgrades for one ability this run.",
  ],
  lock: [
    "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
    "Keep one ability through rerolls and the next eligible draw.",
  ],
  skip: [
    "M3 5l8 7-8 7zM12 5l8 7-8 7zM21 5v14",
    "Give up this pick and heal " + skipFraction * 100 + "% of maximum HP.",
  ],
};
export function renderTactics(
  action: (a: Action) => void,
  choose: (i: number) => void,
  message: string,
) {
  const cards = $("cards"),
    bar = $("tactics"),
    target = run.target;
  const valid = (k: string) => !instant(k) && k !== run.locked;
  cards.innerHTML = S.choices.map(card).join("");
  Array.from(cards.children).forEach((el, i) => {
    const b = el as HTMLButtonElement,
      k = S.choices[i];
    b.disabled = !!target && !valid(k);
    if (k === run.locked) b.classList.add("heldCard");
    b.onclick = () => choose(i);
  });
  const hint =
    message ||
    (target
      ? "Select an ability to " + target + " · press again to cancel"
      : run.locked
        ? "Locked · " + nameOf(run.locked)
        : "Choose a card or use a tactic");
  bar.innerHTML = (Object.keys(actions) as Action[])
    .map((a) => {
      const [path, help] = actions[a];
      const reason =
        target && target !== a
          ? "Cancel targeting first"
          : !run.uses[a]
            ? "No uses left"
            : a === "lock" && run.locked
              ? "Already holding a card"
              : (a === "banish" || a === "lock") && !S.choices.some(valid)
                ? "No eligible ability"
                : "";
      return `<button title="${reason || help}" aria-pressed="${target === a}" aria-disabled="${!!reason}" data-action="${a}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${target === a ? "Cancel" : a} <b>${run.uses[a]}</b></button>`;
    })
    .join("");
  const info = $("tacticHint");
  info.textContent = hint;
  Array.from(bar.children).forEach((el) => {
    const b = el as HTMLButtonElement;
    b.onfocus = b.onmouseenter = () => (info.textContent = b.title);
    b.onblur = b.onmouseleave = () => (info.textContent = hint);
    b.onclick = () => {
      if (b.getAttribute("aria-disabled") === "true") {
        info.textContent = b.title;
        return;
      }
      action(b.dataset.action as Action);
    };
  });
}
