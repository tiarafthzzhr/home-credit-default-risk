<p align="center">
  <img src="docs/images/organisers.png" alt="Matsuo-Iwasawa Lab, The University of Tokyo" width="70%">
</p>

# Home Credit Default Risk

**Predicting which loan applicants are likely to struggle with repayment, using a validated ensemble of seven machine-learning models.**

[![Live write-up](https://img.shields.io/badge/Live%20write--up-open-1f5fbf?style=for-the-badge)](https://home-credit-default-risk-psi.vercel.app/)
![ROC-AUC](https://img.shields.io/badge/Cross--validated%20ROC--AUC-0.77198-2e7d4f?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-LightGBM%20%7C%20CatBoost%20%7C%20PyTorch-555?style=for-the-badge)

*GCI Global 2026 in-class competition, organised by the Matsuo-Iwasawa Lab, The University of Tokyo.*
*Author: Tiara Fatimah Azzahra.*

---

## Table of contents

1. [The project in plain language](#the-project-in-plain-language)
2. [Results at a glance](#results-at-a-glance)
3. [What the data tells us](#what-the-data-tells-us)
4. [How the solution works](#how-the-solution-works)
5. [Why the result can be trusted](#why-the-result-can-be-trusted)
6. [Limitations](#limitations)
7. [Repository structure](#repository-structure)
8. [Getting the data and running the web write-up](#getting-the-data-and-running-the-web-write-up)
9. [Glossary](#glossary)
10. [References and acknowledgements](#references-and-acknowledgements)

---

## The project in plain language

A lender receives thousands of loan applications. Some applicants will later have trouble paying back, and the lender
would like to know **who is more likely to**, *before* approving the loan. This is especially hard for people with little
or no credit history, which is the group Home Credit serves.

This project builds a **risk score** for each applicant. The score does not say "this person will default". It ranks
applicants from *safest* to *riskiest*, so a lender can look more carefully at the riskiest ones.

| | |
|---|---|
| **Input** | One table with 32 facts per applicant: loan amount, income, age, employment, region, three external credit scores, credit-bureau enquiries |
| **Output** | A risk score between 0 and 1 for each of 61,500 new applicants |
| **Training data** | 171,202 past applications, of which 8.07 % ended in payment difficulties |
| **Success metric** | ROC-AUC: how well the score ranks defaulters above non-defaulters |

### What does "AUC = 0.77" mean?

Pick one applicant who later defaulted and one who did not, at random. An AUC of **0.77** means the model gives the
defaulter the higher risk score **77 % of the time**. Random guessing gives 50 %; a perfect model gives 100 %.

<p align="center">
  <img src="docs/images/02-roc-explained.png" alt="ROC curve explained" width="46%">
</p>

> The curve above uses a *single* feature. It shows how to read the chart: the further the curve bows towards the
> top-left corner, the more defaulters are caught for every non-defaulter wrongly flagged.

---

## Results at a glance

| Metric | Value |
|---|---:|
| Cross-validated ROC-AUC of the seven-model ensemble | **0.77198** |
| Gain from the second stage (repeat-applicant correction) | **+0.00175** AUC, better in **10 / 10** held-out folds |
| Features built from 32 raw columns | **122** |
| Models trained from scratch | **7** (5 tree-based, 2 neural networks) |
| Full pipeline run time | 503.8 minutes (about 8.4 hours) on a Kaggle T4 GPU |

<p align="center">
  <img src="docs/images/08-fold-results.png" alt="AUC for each of the five validation folds" width="60%">
</p>

The score is consistent across all five validation folds (0.769 to 0.776), so it does not depend on one lucky split of the data.

---

## What the data tells us

### 1. External credit scores are the strongest signal

Applicants were sorted into ten equal groups by a combined external score. The riskiest group defaults about
**ten times** as often as the safest group (22.0 % versus 2.2 %).

<p align="center">
  <img src="docs/images/01-default-rate-by-score.png" alt="Default rate by external score" width="75%">
</p>

### 2. Loans fall into distinct "products" with very different risk

Dividing the loan amount by the monthly instalment gives a rough measure of the loan's term. When plotted, loans do
not spread evenly. They **cluster into peaks**, like separate products with their own terms. The model finds 25 coarse
and 48 fine clusters automatically, and their default rates range from **2.2 % to 15.6 %**.

<p align="center">
  <img src="docs/images/03-loan-segments.png" alt="Loan segments by credit-to-annuity ratio" width="85%">
</p>

This discovery became a feature that all seven models use.

---

## How the solution works

```mermaid
flowchart LR
    A["1. Data and checks<br/>171,202 train / 61,500 test"] --> B["2. Feature engineering<br/>32 columns to 122 features"]
    B --> C["3. Seven base models<br/>5 tree-based + 2 neural"]
    C --> D["4. Refit on all data"]
    D --> E["5. Ensemble<br/>weighted blend"]
    E --> F["6. Second stage<br/>repeat-applicant correction"]
    F --> G["7. submission.csv<br/>61,500 risk scores"]
```

### Step 1. Data and checks
Before any modelling, the pipeline verifies that train and test have matching columns, IDs are unique, and the target is
binary. Mistakes are caught before an eight-hour run begins.

### Step 2. Feature engineering (32 → 122)
With a single table and no customer history, extra signal has to come from relationships *between* columns:

| Feature family | Example | Why it helps |
|---|---|---|
| Financial ratios | credit ÷ income, annuity ÷ income | Affordability drives repayment trouble |
| Day-count features | age, years employed, a cleaned employment sentinel | Younger applicants with short employment have higher default rates |
| External-score aggregates | weighted mean of the three scores | Strongest single feature (AUC 0.706) |
| Score × structure | external score × loan term | Interaction beats either part alone (0.661 vs 0.534) |
| Imputed external scores | model-based fill for missing scores | 69 % of `EXT_SOURCE_1` is missing; imputation recovers part of it |
| Loan-structure segments | the clusters shown above | Captures product type |
| Repeat-applicant keys | other applications by the same person | Used in the second stage |

### Step 3. Seven base models
Tree-based models and neural networks make *different kinds* of mistakes. Blending them lets the group beat its best member.

<p align="center">
  <img src="docs/images/04-models-and-weights.png" alt="Individual model performance and ensemble weights" width="95%">
</p>

### Step 4. Ensemble
Weights are chosen by hill-climbing. A model's usefulness in the blend is not the same as its solo score:
the neural network TabM-mini ranks sixth alone, yet removing it hurts the ensemble more than removing any CatBoost variant.

<p align="center">
  <img src="docs/images/05-model-removal.png" alt="Effect of removing each model" width="70%">
</p>

### Step 5. Second stage: spotting repeat applicants
The data has no customer ID, but some people apply more than once. Using date fields that do not change over time,
the pipeline matches applications likely to come from the same person, then corrects the score using their other loans.
This is the part with the highest risk of **leakage**, so it was adopted only after several safeguards (next section).

<p align="center">
  <img src="docs/images/07-second-stage.png" alt="Second stage evidence" width="85%">
</p>

The extra variant that added loan-structure features (LLS) made results *worse* on held-out data and was **rejected**.

### Compute budget

<p align="center">
  <img src="docs/images/06-runtime.png" alt="Pipeline runtime" width="75%">
</p>

---

## Why the result can be trusted

A high score is easy to fake by accident, for example when a model sees the answers during training. The project uses six safeguards:

| Safeguard | What it prevents |
|---|---|
| **Stratified 5-fold cross-validation** | Every prediction comes from a model that never saw that applicant |
| **Eight different fold splits** | One fortunate split cannot inflate the score. Single-split scores varied by up to 0.0014 |
| **Leave-one-fold-out ensemble weights** | Blend weights are judged on data not used to choose them |
| **Leakage unit tests** | Changing validation labels must not change any feature; no row may see its own label |
| **Shuffled-label placebo** | The second-stage gain must disappear when labels are scrambled (it did: −0.00004) |
| **Pre-specified decision rules** | Thresholds such as "at least +0.0001 AUC" were set before results were seen |

Competition rules were also followed: no external data, no hand-labelling, fixed random seeds, and format validation of the submission file.

---

## Limitations

- **Mild selection optimism.** Ensemble weights and the weighting scheme were chosen on the same folds as the reported score.
- **Early stopping on validation folds** is used by the tree models and the MLP (TabM uses a fixed number of epochs).
- **Small late gains.** Improvements from extra seeds, TabM and the modified-Huber model are within leaderboard noise.
- **GPU non-determinism.** TabM results can differ slightly between machines.

---

## Repository structure

```
home-credit-default-risk/
├── README.md                 This file
├── docs/
│   └── images/               Charts used in this README (generated from site/src/data)
├── data/
│   ├── README.md             How to obtain the competition data
│   └── HomeCredit_columns_description.xlsx
└── site/                     Interactive web write-up (React + Vite)
    ├── src/data/             Verified result tables behind every chart
    ├── src/sections/         Page sections
    ├── scripts/              Data verification and pre-rendering
    └── vercel.json           Deployment configuration
```

---

## Getting the data and running the web write-up

**Data.** The competition files are not stored here because of their size. See [`data/README.md`](data/README.md).

**Web write-up.**

```bash
cd site
npm ci
npm run dev        # local preview
npm run build      # verify data, type-check, build, pre-render
```

The live version is at **https://home-credit-default-risk-psi.vercel.app/**.

---

## Glossary

| Term | Meaning |
|---|---|
| **Default / payment difficulties** | The client was seriously late on repayments (`TARGET = 1`) |
| **ROC-AUC** | Probability that a random defaulter is scored riskier than a random non-defaulter |
| **Feature** | One input column the model learns from, raw or derived |
| **Cross-validation** | Splitting the data into parts; train on some, test on the one left out, then rotate |
| **Out-of-fold (OOF) prediction** | A prediction for a row made by a model that was *not* trained on that row |
| **Ensemble** | A weighted blend of several models |
| **GBDT** | Gradient-boosted decision trees (LightGBM, CatBoost) |
| **Leakage** | Information about the answer sneaking into the inputs, which inflates scores unrealistically |
| **Placebo test** | Re-running with scrambled labels; any "gain" that survives is not real |
| **Annuity** | The regular instalment payment on a loan |

---

## References and acknowledgements

- Home Credit Default Risk, Kaggle (2018): <https://www.kaggle.com/c/home-credit-default-risk>
- mathchi, "Home Credit Risk with detailed feature engineering" (Kaggle notebook), source of feature ideas.
- Caruana, Niculescu-Mizil, Crew & Ksikes (2004). *Ensemble selection from libraries of models.* ICML.
- Guo & Berkhahn (2016). *Entity embeddings of categorical variables.* <https://arxiv.org/abs/1604.06737>
- Gorishniy, Rubachev & Babenko (2022). *On embeddings for numerical features in tabular deep learning.* <https://arxiv.org/abs/2203.05556>
- Gorishniy et al. (2024). *TabM: Advancing tabular deep learning with parameter-efficient ensembling.* <https://arxiv.org/abs/2410.24210>
- Zhang (2004). *Solving large scale linear prediction problems using stochastic gradient descent algorithms.* ICML.
- Libraries: LightGBM, CatBoost, PyTorch, scikit-learn, pandas, NumPy, SciPy.

Thanks to the Matsuo-Iwasawa Lab, The University of Tokyo, for organising the competition, and to the GCI Global 2026 discussion forum for early ideas on loan-structure segments and repeat-applicant matching.
