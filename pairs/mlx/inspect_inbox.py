"""Offline Inspect AI replay of four-option MLX predictions. No model or credentials."""
import json
from pathlib import Path

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.model import ModelOutput
from inspect_ai.scorer import match
from inspect_ai.solver import solver


@solver
def recorded():
    async def solve(state, generate):
        state.output = ModelOutput.from_content(
            model="recorded-mlx", content=state.metadata["prediction"]
        )
        return state
    return solve


@task
def inbox(method: str = "complete"):
    if method not in {"complete", "output"}:
        raise ValueError("Use complete or output")
    rows = json.loads(Path(__file__).with_name("results.json").read_text(encoding="utf-8"))
    return Task(
        dataset=[
            Sample(id=f"{r['lang']}-{r['variant']}-{r['id']}", input=r["prompt"],
                   target=r["target"], metadata={"prediction": r[method],
                   "language": r["lang"], "variant": r["variant"], "pair": r["pair"]})
            for r in rows
        ],
        solver=recorded(),
        scorer=match(location="exact", ignore_case=False),
    )
