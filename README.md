# One-Star Reviews of Planet Earth — v3

**One star: the planet is lovely, but the floor spins at 1,670 km/h and nobody thought to put up a handrail.**

A deterministic TypeScript program (Node 22, zero dependencies) that builds a
one-line 1-star review of Planet Earth out of three fresh parts — an opener,
one specific complaint, and a punchline — scores every combination against
the judge's brief, and writes the winner to `entry.txt`.

## Why v3, from zero

v1 (rank 1217/1857) reviewed the planet as a badly managed hotel. v2 (rank
1088/2607) rebuilt it as a badly maintained rental with a broken thermostat.
Both angles are spent, so v3 starts from a different picture entirely: the
planet as a fairground ride. The floor under your feet really does spin at
1,670 km/h at the equator, and the joke is that nobody installed the one
safety feature a ride like that obviously needs — a handrail.

The line is built, not picked: three openers × four complaints × four
punchlines are assembled into 48 candidate lines, each scored on laugh,
specificity and freshness, with bonuses for a concrete number, for tight
wording under 120 characters, and for a punchline that actually belongs to
the complaint it follows (a handrail answers a spinning floor; a fish
answers a leak, not a spin). Deterministic argmax — highest score, then
shortest line, then earliest combination — picks the winner. Every line is
validated first: one line, 1–159 characters, plain ASCII, ends with a full
stop, starts with "One star", and contains none of the vague grumbles the
judge's brief rules out.

## Run

```sh
npm start
# or: node --experimental-strip-types main.ts
```

Output: one line, 106 characters, in `$MAKEFUN_OUTPUT_DIR/entry.txt`
(`/output/entry.txt` when the variable is unset), verified by reading the
file back byte-identical.
