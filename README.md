# Materials Explorer

Finds the reference steels closest to a measured chemical composition, then checks that composition against standard grade limits.

Find this project on my portfolio: **[Materials Explorer](https://sebastienoger.ca/projets/materials-explorer)**

![A measured steel and its closest references, ranked by score](assets/identify.png)

**[Try it in your browser](https://sebastienoger.ca/app/materials-explorer/)**

**386** reference compositions · **330** grade specifications · **18** chemical elements

## The problem

A piece of steel arrives at the laboratory without a reliable label. A spectrometer burns a small spot on its surface and returns a list of numbers: so much carbon, so much manganese, so much chromium. The list does not say which steel it is.

To find out, a technician compares those numbers with printed reference tables, line by line. One element is easy to compare. When eight of them vary at once, two people can reach two different answers, and neither can show how close the second candidate was.

A second question follows: does this steel meet the grade that was ordered? One value outside its limit is enough to say no, even when everything else matches.

## The solution

The tool answers the two questions in two tabs.

**Identify a sample.** Enter the measured values and leave the unknown ones blank. The tool returns the ten closest references, each with a score and its own composition, so the runner-up is as visible as the winner.

**Check compliance.** Enter a composition and the tool tests it against every specification in the chosen family. Each grade is marked PASS or FAIL, and each element shows whether it is within its limit. The same tab looks up a single grade and lists its limits.

![Four grades accept the sample; the next one fails on an unmeasured element](assets/compliance.png)

In the built-in example above, four neighbouring grades accept the same steel. AISI 4042 comes next: five of its six requirements are met, and the sixth, molybdenum, was not measured.

## My role

I built the original tool, an Excel workbook driven by VBA: its reference table, the weight given to each element and the ranking logic.

For the web version, I set the need and the rules, supplied the data, and approved the choice of algorithm after the candidate formulas had been compared on the workbook's own references. Claude Code wrote the JavaScript, the extraction script and the tests under my direction.

## How it works

![A measured composition goes through two engines: one ranks references, the other checks limits](assets/how-it-works.svg)

Plain JavaScript in the browser, with no server and no dependency: the values you enter never leave the page. A Python script turns the source workbook into the JSON files in [`data/`](data/).

**Similarity.** For each element entered, the smaller value is divided by the larger one. The score is the weighted average of those ratios:

```
score = Σ weight × (min(measured, reference) / max(measured, reference)) / Σ weight
```

Carbon weighs 500 and a trace element such as tin weighs 10, because carbon says far more about which steel it is. Chromium and nickel weigh more in the stainless family than in the carbon family.

**Compliance.** Each limit is met or not met. A grade passes only when all its limits are met; an element that was not measured counts as not met. Failing grades are ranked by the weight of what they do satisfy.

| Family | Reference compositions | Grade specifications |
|---|---|---|
| Carbon and low-alloy steel | 203 | 159 |
| Stainless steel | 183 | 171 |

The reasoning behind the formula, including the version that was rejected, is in the [source analysis](docs/source-analysis.md). Technical decisions are in the [architecture notes](docs/architecture.md). Both are in French.

## Checks

- **Every reference finds itself.** Each of the 386 compositions, entered as a sample, gets the top score. For 365 of them it stands alone in first place; the other 21 share it with a reference that has the same composition for the elements listed.
- **Compliance rules** are tested on known cases: maximum, minimum, range and missing value.
- **The counts in this README** are compared with the data files by a test.

## Limits

- **Two kinds of references.** 56 compositions come from individual reference samples. The other 330 are derived from grade specifications: the middle of a range, or the limit itself when only one is given. A real steel usually sits well below its phosphorus and sulfur limits, so it tends to score lower against these.
- **A score is a resemblance, not a probability.** Below 50%, the tool displays a low-confidence warning.
- **Ten elements at most are checked for compliance**: C, Mn, P, S, Si, Ni, Cr, Mo, V and Cu. A PASS does not cover other elements, such as nitrogen, nor mechanical properties.
- **Two families only**: carbon and low-alloy steels, and stainless steels.

The tool narrows the search. The applicable standard and a qualified person still make the decision.

## Run it locally

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Tests need Node only:

```bash
node tests/engine.test.mjs
node tests/compliance.test.mjs
node tests/readme.test.mjs
```

## Contact

[Sébastien Oger on LinkedIn](https://www.linkedin.com/in/sébastien-oger-49009382)
