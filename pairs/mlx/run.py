"""Replay fictional inbox decisions with a local Qwen3 MLX model on Apple silicon."""
import argparse
import json
import os
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
LABELS = {"A": "B", "B": "A", "AB": "AB", "-": "-"}


def examples(language):
    rows = (HERE.parent / f"{language}.jsonl").read_text(encoding="utf-8")
    for line in rows.splitlines():
        item = json.loads(line)
        rules, story = item["input"].split("\n", 1)
        # Swap request IDs in the story only. The response vocabulary stays fixed.
        swapped = re.sub(r"\b[AB]\b", lambda m: LABELS[m[0]], story)
        if story == swapped:
            raise ValueError(item["id"])
        for variant, text in (("original", story), ("swapped", swapped)):
            target = item["target"]
            yield dict(lang=language, id=item["id"], pair=item["metadata"]["pair"],
                       variant=variant, prompt=rules+"\n"+text,
                       target=target if variant == "original" else LABELS[target])


def summary(rows):
    for lang in ("en", "zh"):
        group = [r for r in rows if r["lang"] == lang]
        for variant in ("original", "swapped"):
            part = [r for r in group if r["variant"] == variant]
            matched = [r for r in part if r["output"].strip() == r["target"]]
            pairs = {r["pair"] for r in part}
            full = sum(sum(r["pair"] == p for r in matched) == 2 for p in pairs)
            print(lang, variant, f"{len(matched)}/{len(part)} answers, {full}/{len(pairs)} pairs")
        by_id = {(r["id"], r["variant"]): r["output"].strip() for r in group}
        ids = {r["id"] for r in group}
        stable = sum(LABELS.get(by_id[i, "original"]) == by_id[i, "swapped"] for i in ids)
        print(lang, f"{stable}/{len(ids)} consistent after relabeling")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("model", type=Path, help="Existing local Qwen3 MLX directory")
    ap.add_argument("out", type=Path, help="New JSON file (will not overwrite)")
    args = ap.parse_args()
    if not args.model.is_dir() or args.out.exists():
        ap.error("Use a local model directory and an unused output path.")
    os.environ["HF_HUB_OFFLINE"] = "1"
    import mlx.core as mx
    from mlx_lm import load, generate
    from mlx_lm.sample_utils import make_sampler

    model, tokenizer = load(str(args.model.resolve()), tokenizer_config={"trust_remote_code": False})
    sampler = make_sampler(temp=0.0)
    ids = {k: tokenizer.encode(k, add_special_tokens=False) for k in LABELS}
    if any(len(i) != 1 for i in ids.values()):
        raise ValueError("Each answer must occupy one token.")
    rows = []
    for lang in ("en", "zh"):
        for row in examples(lang):
            prompt = tokenizer.apply_chat_template(
                [{"role": "user", "content": row["prompt"]}],
                tokenize=True, add_generation_prompt=True, enable_thinking=False)
            row["free"] = generate(model, tokenizer, prompt=prompt, sampler=sampler,
                                     max_tokens=16, verbose=False)
            # Forced choice, independent of the free response. No prefix or answer key.
            logits = model(mx.array([prompt]))[0, -1]
            scores = {k: logits[i[0]].item() for k, i in ids.items()}
            row["logits"] = scores
            row["output"] = max(scores, key=scores.get)  # ties favor A, B, AB, - in order
            # Also score each complete answer followed immediately by end-of-turn.
            def logp(vector, token):
                v = vector.astype(mx.float32)
                return (v[token] - mx.logsumexp(v)).item()

            whole = {}
            for label, (token,) in ids.items():
                next_logits = model(mx.array([prompt + [token]]))[0, -1]
                whole[label] = logp(logits, token) + logp(next_logits, tokenizer.eos_token_id)
            row["answer_logp"] = whole
            row["complete"] = max(whole, key=whole.get)
            rows.append(row)
    with args.out.open("x", encoding="utf-8") as f:
        json.dump(rows, f, ensure_ascii=False, indent=2)
        f.write("\n")
    valid = sum(r["free"].strip() in LABELS for r in rows)
    print(f"Free form (16 token limit): {valid}/{len(rows)} parsable")
    print("Restricted to four possible first tokens:")
    summary(rows)
    print("Label immediately followed by end-of-turn:")
    summary([dict(r, output=r["complete"]) for r in rows])


if __name__ == "__main__":
    main()
