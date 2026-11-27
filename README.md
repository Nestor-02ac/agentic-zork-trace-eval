# When Does a Text-Adventure Agent Stall?

[Agentic Zork](https://github.com/Nestor-02ac/agentic-zork) is my separate project:
an LLM plays text adventures by reading the room description and choosing the
next game command. It runs a ReAct loop with game tools exposed through MCP.
The game only awards points for certain discoveries and puzzles, so the agent
can be making headway long before its score changes.

This repo analyses two existing logs from that project, one from Lost Pig and
one from Zork I. The question is whether a rule that stops a run after several
idle commands would have cut the agent off before it found anything.

![Observed movement, score increases and five-step stop rules in Lost Pig and Zork I](assets/trace-timeline.png)

## Evaluation

On each trace I compared two rules. The first resets the idle counter only when
the score increases. The second also resets it when the agent moves to another
room. I ran both with windows of 5, 10 and 20 commands. The score at stopping
comes from the recorded prefix; no game or language model is re-run.

A five-command score plateau stops **both** traces at step 5, before either
has scored. Lost Pig eventually scores 1 point at step 14. Zork I scores 10
points at step 31. Counting room changes moves the five-command stop to step 36
in Zork I but leaves it at step 5 in Lost Pig. Movement can also make wandering
look productive. These are examples of how the rule fails, not an
estimate of how often it fails across games.

## Run the comparison

```sh
node compare.cjs
node compare.cjs --json
node --test stalls.test.cjs
```

No framework, model or API key is needed. The two fixtures are projections of
the source logs pinned in `data/traces.json`. To re-import those exact revisions:

```sh
node import-traces.cjs
```

The importer records hashes of the input files and keeps only the step, action,
cumulative score, reward and room. It leaves out model reasoning and the full
game observations.
