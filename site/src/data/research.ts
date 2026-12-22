import researchJson from './research.json'
import edaJson from './eda.json'
import rocJson from './roc.json'

/* ---------- Types ---------- */
export type ModelId = 'lgb_deep' | 'cb' | 'cb_cat' | 'cb_c3' | 'lgb_mhuber' | 'tabm' | 'nn_emb'
export type Family = 'GBDT' | 'Neural'

export interface ModelMetric {
  id: ModelId; name: string; family: Family; oofAuc: number; weight: number
  fullTrees: number | null; splitOof: number[]
}
export interface RuntimeStage { stage: string; start: number; end: number; group: 'prep' | 'gbdt' | 'neural' | 'refit' | 'blend' }
export interface Scheme { id: 'HC' | 'UNI' | 'SHR' | 'BAG'; name: string; honestAuc: number; diffVsHc: number; foldsWonVsHc: string | null; perFold: number[]; selected: boolean }
export interface Tier { tier: string; key: string; rows: number; random: number; enrichment: number; precisionProxy: number; kind: 'base' | 'loose'; used: boolean }
export interface Delta { label: string; delta: number; wins: string; variant?: string }

export interface Research {
  headline: {
    honestAuc: number; inSampleAuc: number; foldAuc: number[]; stage2Gain: number; stage2Wins: string
    trainRows: number; testRows: number; rawColumns: number; modelFeatures: number; models: number
    runtimeMinutes: number; tutorialFeatures: number
  }
  foldValidationSizes: number[]
  featureCount: { raw: number; derived: number; segmentAndRepeat: number; labelledRepeatPerFold: number }
  runtime: RuntimeStage[]
  models: ModelMetric[]
  correlation: { order: ModelId[]; matrix: number[][] }
  schemes: Scheme[]
  schemeThreshold: number
  uniformNeuralShare: number
  ablation: { removed: ModelId; auc: number }[]
  tiers: Tier[]
  stage2: {
    screening: { protocol: string; rows: Delta[]; increments: Delta[] }
    holdout: { protocol: string; rows: Delta[] }
    adopted: string; rankCorrelationWithBase: number; model: string
  }
  segments: { coarsePeaks: number; finePeaks: number; bandwidth: number; prominence: number }
  extImputation: { column: string; r2: number; observed: number }[]
  repeatPartners: Record<string, number>
  leakageTests: { pairRows: number; labelRows: number }
}

export interface RateBin { l: string; n: number; r: number }
export interface Eda {
  n_train: number; n_test: number; n_pos: number; rate: number; cash_share: number
  columns: { name: string; desc: string; type: 'numeric' | 'categorical'; missing: number; unique: number }[]
  rates: { key: string; kind: 'num' | 'cat'; bins: RateBin[] }[]
  uni_auc: { f: string; auc: number; dir: string; eng: boolean }[]
  kde: { x: number[]; d: number[]; segs: { peak: number; lo: number; hi: number; n: number; r: number }[] }
}
export interface Roc { feature: string; auc: number; n: number; points: { fpr: number; tpr: number; thr: number | null }[] }

export const R = researchJson as Research
export const EDA = edaJson as Eda
export const ROC = rocJson as Roc

/* ---------- Derived, documented values ---------- */
/** Uniform scheme exactly as defined in the notebook's uniform_w(): every neural member gets 0.06, trees share the rest equally. */
export const uniformWeights: Record<ModelId, number> = (() => {
  const neural = R.models.filter((m) => m.family === 'Neural')
  const trees = R.models.filter((m) => m.family === 'GBDT')
  const treeW = (1 - R.uniformNeuralShare * neural.length) / trees.length
  return Object.fromEntries(R.models.map((m) => [m.id, m.family === 'Neural' ? R.uniformNeuralShare : treeW])) as Record<ModelId, number>
})()
export const hcWeights = Object.fromEntries(R.models.map((m) => [m.id, m.weight])) as Record<ModelId, number>
/** SHR = mix(HC, UNI, 0.5) in the notebook. */
export const shrinkWeights = Object.fromEntries(R.models.map((m) => [m.id, 0.5 * hcWeights[m.id] + 0.5 * uniformWeights[m.id]])) as Record<ModelId, number>
export const schemeWeights: Record<Scheme['id'], Record<ModelId, number> | null> = {
  HC: hcWeights, UNI: uniformWeights, SHR: shrinkWeights, BAG: null,
}
export const modelById = Object.fromEntries(R.models.map((m) => [m.id, m])) as Record<ModelId, ModelMetric>

/* ---------- Narrative content ---------- */
export const META = {
  title: 'Home Credit Default Risk',
  subtitle: 'Prediction of default risk among loan applicants',
  competition: 'GCI Global 2026',
  competitionKind: 'In-class competition',
  organizer: 'Matsuo-Iwasawa Lab, The University of Tokyo',
  author: 'Tiara Fatimah Azzahra',
  url: 'https://home-credit-default-risk-psi.vercel.app/',
}

export const SECTIONS = [
  { id: 'problem', label: 'Problem' },
  { id: 'framework', label: 'Approach' },
  { id: 'data', label: 'Data' },
  { id: 'features', label: 'Features' },
  { id: 'models', label: 'Models' },
  { id: 'stage2', label: 'Second stage' },
  { id: 'results', label: 'Results' },
  { id: 'appendix', label: 'Appendix' },
] as const
export type SectionId = (typeof SECTIONS)[number]['id']

/** One line per chapter: the main finding and the number that carries it. */
export const CHAPTERS: { id: SectionId; label: string; finding: string; figure: string }[] = [
  { id: 'problem', label: 'Problem', finding: 'Ranking of 61,500 loan applicants by default risk, based on a single table.', figure: '32 columns' },
  { id: 'framework', label: 'Approach', finding: 'A reproducible pipeline with repeated cross-validation and leakage testing.', figure: '7 stages' },
  { id: 'data', label: 'Data', finding: 'A tenfold difference in default rate across external scores, and a non-monotonic effect of loan term.', figure: '8.07% default' },
  { id: 'features', label: 'Features', finding: 'Identification of 25 loan-structure segments whose default rates differ by a factor of seven.', figure: '32 → 122' },
  { id: 'models', label: 'Models', finding: 'Five gradient-boosting models and two neural networks, combined by hill-climbing.', figure: '7 models' },
  { id: 'stage2', label: 'Second stage', finding: 'Correction of the ensemble score through the identification of repeat applicants.', figure: '+0.00175 AUC' },
  { id: 'results', label: 'Results', finding: 'Final performance, key lessons, limitations and future work.', figure: '0.77198 AUC' },
]

export interface Stage {
  id: string; layer: string; title: string; tools: string[]
  inputs: string[]; outputs: string[]; what: string; why: string; points: string[]; anchor: SectionId
}
export const PIPELINE: Stage[] = [
  { id: 'data', layer: 'Input', title: 'Data & checks', tools: ['pandas'], anchor: 'data',
    inputs: ['train.csv · 171,202 × 34', 'test.csv · 61,500 × 33', 'sample_submission.csv'],
    outputs: ['Validated frames', 'Category vocabulary (no labels)'],
    what: 'The notebook asserts that train and test columns match, IDs are unique and disjoint, and TARGET is binary before any modelling starts.',
    why: 'Input errors are detected before an eight-hour run begins.',
    points: ['Automatic detection of the data directory (./input, Kaggle, or an override)', 'A SMOKE mode verifies the complete workflow and is not used for submission'] },
  { id: 'features', layer: 'Features', title: 'Feature engineering', tools: ['pandas', 'SciPy', 'LightGBM'], anchor: 'features',
    inputs: ['32 raw columns'], outputs: ['110 numeric features', '2 segment categories', '+12 labelled repeat features per fold'],
    what: 'Domain ratios, external-score aggregates, model-based imputation of EXT_SOURCE_1/3, loan-structure segments from a kernel density estimate and repeat-applicant keys.',
    why: 'With a single table, additional signal must be derived from economically meaningful relationships between columns.',
    points: ['EXT_SOURCE_1 imputed with out-of-fold R² 0.482 (30% observed)', '25 coarse and 48 fine peaks of credit ÷ annuity', 'Label-based features computed inside each fold'] },
  { id: 'models', layer: 'Models', title: 'Seven base models', tools: ['LightGBM', 'CatBoost', 'PyTorch'], anchor: 'models',
    inputs: ['Feature frames', '8 stratified fold splits'], outputs: ['Out-of-fold predictions', 'Fold-model test predictions'],
    what: 'Five gradient-boosting variants (one with a custom modified Huber objective) and two neural networks: an MLP with segment embeddings and TabM-mini with periodic embeddings.',
    why: 'Tree-based models and neural networks produce different errors; this diversity allows the ensemble to outperform its best member.',
    points: ['GBDT members: 8 fold splits each', 'TabM: 5 seeds × 8 splits; MLP: 4 seeds × 4 splits', 'Fixed hyper-parameters, without re-tuning on the evaluation folds'] },
  { id: 'refit', layer: 'Models', title: 'Full-data refit', tools: ['LightGBM', 'CatBoost'], anchor: 'models',
    inputs: ['All 171,202 training rows', 'Mean best iteration × 1.15'], outputs: ['Full-data test predictions (8–10 seeds)'],
    what: 'Each GBDT member is refit on 100% of the training data. Its test prediction is 0.5 × the fold-model rank average + 0.5 × the full-data rank average.',
    why: 'Models fitted on the full data use 25% more rows than any fold model.',
    points: ['Rank correlation full vs fold models: 0.9956 to 0.9989', 'Labelled repeat features computed leave-one-out', 'TabM and the MLP use fold models only'] },
  { id: 'ensemble', layer: 'Combination', title: 'Ensemble', tools: ['scikit-learn', 'SciPy'], anchor: 'models',
    inputs: ['7 rank-transformed OOF vectors'], outputs: ['Ensemble weights', 'Base ensemble score'],
    what: 'Caruana hill-climbing over 60 steps, compared against uniform, 50/50 shrink and bagged weights with leave-one-fold-out evaluation.',
    why: 'Evaluating the weights on folds not used to fit them provides a reliable estimate of ensemble performance.',
    points: ['Largest weight: LightGBM deep (0.383)', 'CatBoost-ctr3 received weight 0', 'Cross-validated AUC 0.77198'] },
  { id: 'stage2', layer: 'Correction', title: 'Second stage', tools: ['LightGBM'], anchor: 'stage2',
    inputs: ['Base ensemble logit', 'Identity-key tiers T1–T3'], outputs: ['Corrected score'],
    what: 'A depth-2, 120-tree LightGBM is initialised with the ensemble logit and learns a correction from other applications submitted by the same person.',
    why: 'Repayment history is highly informative but carries a substantial leakage risk; adoption therefore required leakage tests and a placebo experiment.',
    points: ['Screening: LL +0.00163 (15/15 folds)', 'Held-out check: +0.00175 (10/10 folds)', 'LLS rejected because it lowered AUC'] },
  { id: 'submit', layer: 'Output', title: 'Submission', tools: ['pandas'], anchor: 'results',
    inputs: ['Corrected test scores'], outputs: ['submission.csv · 61,500 rows', 'run_summary.json'],
    what: 'A rank score in [0, 1] is written in exactly the sample_submission order, together with a JSON summary of weights, gate decisions and library versions.',
    why: 'An invalid format receives a score of −1; the file is therefore validated before it is saved.',
    points: ['All values finite and inside [0, 1]', 'Rank-based score, consistent with the ROC-AUC criterion', 'Total run time 503.8 minutes'] },
]

export const VALIDATION = [
  { t: 'Stratified 5-fold CV', d: 'Each fold preserves the 8.07% default rate, and each row is scored by a model that was not trained on it.' },
  { t: 'Repeated over 8 splits', d: 'Each tree-based model is trained on eight fold partitions, and the out-of-fold predictions are averaged.' },
  { t: 'Leave-one-fold-out weights', d: 'Ensemble weights are estimated on four folds and evaluated on the fifth.' },
  { t: 'Leakage unit tests', d: 'Altering validation labels must leave all features unchanged, and no training row may access its own label.' },
  { t: 'Shuffled-label placebo', d: 'The gain of the second stage must disappear when the labels are permuted.' },
  { t: 'Pre-specified decision rules', d: 'Decision thresholds, such as a minimum gain of 0.0001 AUC, were defined before the results were examined.' },
]

export const STACK = [
  { k: 'pandas, NumPy', v: 'Data loading, cleaning and feature construction' },
  { k: 'SciPy', v: 'gaussian_kde and find_peaks for loan segments; rank transforms' },
  { k: 'scikit-learn', v: 'StratifiedKFold, ROC-AUC, imputers, quantile transform, one-hot encoding' },
  { k: 'LightGBM', v: 'Principal model, custom-objective model, EXT_SOURCE imputation, second stage' },
  { k: 'CatBoost', v: 'Three variants with ordered categorical target statistics' },
  { k: 'PyTorch', v: 'MLP with embeddings and TabM-mini with PLR embeddings, on CUDA' },
  { k: 'Kaggle T4 GPU', v: 'Complete run of 503.8 minutes' },
]

export interface FeatureFamily {
  key: string; count: number; inFinal: boolean; purpose: string; inputs: string[]; transform: string
  examples: string[]; value: string; leakage: string
}
export const FEATURE_FAMILIES: FeatureFamily[] = [
  { key: 'Financial ratios', count: 10, inFinal: true,
    purpose: 'Express loan size and instalment relative to income, family and goods price.',
    inputs: ['AMT_CREDIT', 'AMT_ANNUITY', 'AMT_INCOME_TOTAL', 'AMT_GOODS_PRICE', 'CNT_FAM_MEMBERS'],
    transform: 'Safe division (zero and infinity → missing).',
    examples: ['CREDIT_INCOME', 'ANNUITY_INCOME', 'CREDIT_TERM', 'CREDIT_GOODS', 'INCOME_PER_FAMILY'],
    value: 'Affordability is a direct driver of repayment difficulty.', leakage: 'Label-free.' },
  { key: 'Day-count features', count: 10, inFinal: true,
    purpose: 'Standardise the date columns and express them relative to age.',
    inputs: ['DAYS_BIRTH', 'DAYS_EMPLOYED', 'DAYS_REGISTRATION', 'DAYS_ID_PUBLISH', 'OWN_CAR_AGE'],
    transform: 'The sentinel 365243 in DAYS_EMPLOYED is converted to a missing value with an indicator; ratios to age.',
    examples: ['DAYS_EMPLOYED_CLEAN', 'EMPLOYED_ANOM', 'AGE_YEARS', 'EMP_AGE_RATIO', 'ID_MINUS_REG'],
    value: 'Younger applicants and those with short employment histories exhibit higher default rates.', leakage: 'Label-free.' },
  { key: 'External scores', count: 11, inFinal: true,
    purpose: 'Combine the three external credit scores, the strongest raw signal.',
    inputs: ['EXT_SOURCE_1', 'EXT_SOURCE_2', 'EXT_SOURCE_3'],
    transform: 'Mean, min, max, spread, count observed, products, differences and a 2:3:4 weighted mean.',
    examples: ['EXT_WEIGHTED', 'EXT_MEAN', 'EXT_STD', 'EXT_2_3_PROD'],
    value: 'EXT_WEIGHTED achieves a single-feature ROC-AUC of 0.706.', leakage: 'Label-free.' },
  { key: 'Score × structure', count: 12, inFinal: true,
    purpose: 'Model the interaction of the external score with loan structure and repayment capacity.',
    inputs: ['EXT_WEIGHTED', 'CREDIT_TERM', 'ANNUITY_INCOME', 'AGE_YEARS'],
    transform: 'Products and differences, e.g. score × term.',
    examples: ['EXTW_X_CREDIT_TERM', 'EXTW_X_ANNUITY_INCOME', 'DISPOSABLE_INCOME', 'AGE_AT_LOAN_END'],
    value: 'EXTW_X_CREDIT_TERM achieves an AUC of 0.661 individually, compared with 0.534 for the term alone.', leakage: 'Label-free.' },
  { key: 'Group-relative', count: 6, inFinal: true,
    purpose: 'Compare an applicant with peers in the same organisation, occupation or education group.',
    inputs: ['ORGANIZATION_TYPE', 'OCCUPATION_TYPE', 'NAME_EDUCATION_TYPE', 'AMT_INCOME_TOTAL'],
    transform: 'Income ÷ group median; external-score mean minus group mean.',
    examples: ['INCOME_VS_ORGANIZATION_TYPE', 'EXTMEAN_DIFF_OCCUPATION_TYPE'],
    value: 'Captures relative standing not reflected in absolute values.', leakage: 'Label-free group statistics over train + test.' },
  { key: 'External-score imputation', count: 6, inFinal: true,
    purpose: 'Impute EXT_SOURCE_1 (69% missing) and EXT_SOURCE_3 (32% missing).',
    inputs: ['All non-external raw columns', 'Finance and day-count features'],
    transform: '3-fold LightGBM regressors, out-of-fold for observed rows.',
    examples: ['EXT_SOURCE_1_PRED', 'EXT_SOURCE_1_FILLED', 'EXT_WEIGHTED_FILLED'],
    value: 'Out-of-fold R² 0.482 for EXT_SOURCE_1 and 0.133 for EXT_SOURCE_3.', leakage: 'Uses no TARGET values.' },
  { key: 'Frequency + missingness', count: 6, inFinal: true,
    purpose: 'Encode category frequency and the extent of missing information.',
    inputs: ['ORGANIZATION_TYPE', 'OCCUPATION_TYPE', 'NAME_INCOME_TYPE', 'AMT_REQ_CREDIT_BUREAU_*'],
    transform: 'Category frequency; one indicator for the shared bureau missing pattern; bureau sum; missing count.',
    examples: ['ORGANIZATION_TYPE_FREQ', 'BUREAU_MISSING', 'BUREAU_SUM', 'N_MISSING_RAW'],
    value: 'The four bureau columns share one 13.5% missing pattern, which is represented by a single indicator.', leakage: 'Label-free.' },
  { key: 'Loan-structure segments', count: 13, inFinal: true,
    purpose: 'Position each cash loan within the peak structure of the credit-to-annuity ratio.',
    inputs: ['AMT_CREDIT', 'AMT_ANNUITY', 'NAME_CONTRACT_TYPE'],
    transform: 'Gaussian KDE (bandwidth 0.02) on log ratio, peaks with prominence ≥ 3% of the highest, segment boundaries at density minima; implied term and annual rate from the annuity formula.',
    examples: ['SEG_ID', 'SEG_DEV', 'SEG_POS', 'SEG_DENS', 'IMPL_TERM', 'IMPL_RATE', 'SEGF_ID'],
    value: 'Segment default rates range from 2.2% to 15.6%; used as categories by LightGBM and CatBoost.', leakage: 'Label-free; peaks learned from training cash loans only.' },
  { key: 'Repeat applicant', count: 16, inFinal: true,
    purpose: 'Incorporate other applications submitted by the same person, identified without a customer ID.',
    inputs: ['DAYS_BIRTH', 'DAYS_REGISTRATION', 'DAYS_ID_PUBLISH', 'DAYS_EMPLOYED', 'CODE_GENDER'],
    transform: 'Keys from date differences that stay constant over time; 4 label-free counts + 12 label counts and rates of matched applications.',
    examples: ['match count', 'matched defaults', 'matched default rate'],
    value: 'Key K2 identifies a matching application for 3.19% of training rows.', leakage: 'Labelled part built per fold; never contains a row\'s own label (unit-tested).' },
  { key: 'Residual income (evaluated)', count: 5, inFinal: false,
    purpose: 'Monthly income remaining after the instalment.',
    inputs: ['AMT_INCOME_TOTAL', 'AMT_ANNUITY', 'CNT_FAM_MEMBERS'],
    transform: 'income ÷ 12 − annuity, and ratios to it.',
    examples: ['LEFTOVER_MONTHLY', 'ANNUITY_TO_LEFTOVER', 'CREDIT_TO_LEFTOVER'],
    value: 'Evaluated but excluded from the final feature set.', leakage: 'Label-free.' },
]

export interface ModelInfo { architecture: string; training: string; params: string; role: string; strength: string; tradeoff: string }
export const MODEL_INFO: Record<ModelId, ModelInfo> = {
  lgb_deep: { architecture: 'Gradient-boosted trees, depth 6, 31 leaves, native categorical segment IDs.',
    training: '8 fold splits × 5 folds, early stopping (200 rounds); 10 full-data seeds.',
    params: 'max_depth=6 · num_leaves=31 · min_child_samples=300 · colsample_bytree=0.3 · reg_alpha=5 · lr=0.03',
    role: 'Largest ensemble weight (0.383).', strength: 'Highest individual AUC; its removal causes the largest decrease in ensemble AUC (−0.00025).', tradeoff: 'Highly correlated with the other tree models (0.97–0.985).' },
  cb_cat: { architecture: 'CatBoost, depth 4, with the coarse and fine segment IDs as categorical features.',
    training: '8 fold splits × 5 folds, early stopping (120 rounds); 8 full-data seeds.',
    params: 'depth=4 · lr=0.06 · l2_leaf_reg=10 · rsm=0.5 · Bernoulli subsample=0.8 · max_ctr_complexity=2',
    role: 'Weight 0.150.', strength: 'Ordered target statistics per loan segment.', tradeoff: 'Computational cost: approximately 81 minutes for eight splits.' },
  cb_c3: { architecture: 'CatBoost-cat with deeper category combinations.',
    training: '8 fold splits × 5 folds; 8 full-data seeds.',
    params: 'as CatBoost-cat · max_ctr_complexity=3',
    role: 'Weight 0 in the final ensemble.', strength: 'Third-highest individual OOF AUC (0.77033).', tradeoff: '0.999 correlation with CatBoost-cat; it provides no additional contribution to the ensemble.' },
  cb: { architecture: 'CatBoost, depth 4, raw categories as strings.',
    training: '8 fold splits × 5 folds; 8 full-data seeds.',
    params: 'depth=4 · lr=0.06 · l2_leaf_reg=10 · rsm=0.5 · Bernoulli subsample=0.8',
    role: 'Second-largest weight (0.217).', strength: 'Robust handling of raw categories.', tradeoff: 'Lowest individual AUC among the CatBoost variants.' },
  lgb_mhuber: { architecture: 'LightGBM deep with a custom modified Huber objective (Zhang 2004).',
    training: 'Same protocol as LightGBM deep; gradient and Hessian implemented manually.',
    params: 'loss(t) = (1−t)² for −1 ≤ t < 1 · 0 for t ≥ 1 · −4t for t < −1 · lr=0.05 · reg_alpha=1',
    role: 'Weight 0.033.', strength: 'A linear penalty for large negative margins limits the influence of noisy labels.', tradeoff: 'Limited contribution: its removal leaves the AUC effectively unchanged (+0.00001).' },
  tabm: { architecture: 'TabM-mini: 16 weight-sharing heads (mean of logits) with periodic PLR numeric embeddings, re-implemented from the paper.',
    training: '5 seeds × 8 splits on a T4 GPU, fixed 14 epochs with a cosine schedule, no epoch selection on validation.',
    params: 'k=16 · PLR K=16, d=16, σ=0.3 · hidden=[256,256] · dropout=0.25 · AdamW lr=1e-3, wd=1e-2',
    role: 'Weight 0.150, the second most important member in the ablation.', strength: 'Relatively low correlation with the tree-based models (0.960–0.973), which increases ensemble diversity.', tradeoff: 'Longest training stage (134 minutes); GPU training is not bitwise deterministic.' },
  nn_emb: { architecture: 'MLP [128, 64] with entity embeddings for SEG_ID (dim 4) and SEGF_ID (dim 6).',
    training: '4 seeds × 4 splits, best epoch of 20 on the validation fold.',
    params: 'dropout=[0.4, 0.3] · AdamW lr=1e-3, wd=1e-2 · cosine schedule · batch 1024',
    role: 'Weight 0.067.', strength: 'Lowest correlation with the other models (0.948–0.966).', tradeoff: 'Lowest individual AUC (0.76636).' },
}

export const METHODOLOGY = [
  { k: 'Validation scheme', v: 'Stratified 5-fold CV; 8 distinct splits (seeds 42 + 1000·r). Out-of-fold predictions of the splits are averaged.' },
  { k: 'Random seeds', v: 'SEED = 42 and derived seeds throughout; library versions are recorded in run_summary.json.' },
  { k: 'Hyper-parameter policy', v: 'Fixed before the final run. Re-tuning on the evaluation folds was avoided in order to prevent selection bias.' },
  { k: 'Model fitting', v: 'GBDT: early stopping on the validation fold. TabM: fixed 14 epochs. MLP: best of 20 epochs.' },
  { k: 'Refit logic', v: 'Full-data trees = mean best iteration × 1.15; test prediction = 0.5 × fold average + 0.5 × full-data average (ranks).' },
  { k: 'Reproducibility', v: 'A single notebook regenerates submission.csv. Results of GPU training (TabM) may vary slightly between machines.' },
]

export const RULES = [
  { rule: 'No external data', how: 'Only input/train.csv and input/test.csv are used.', evidence: 'No files are downloaded.' },
  { rule: 'No hand-labelling', how: 'All predictions are generated by models; no manual rules are applied to the test rows.', evidence: 'The final score is the rank-transformed model output.' },
  { rule: 'Reproducibility', how: 'The submitted file is regenerated by a single notebook with fixed random seeds.', evidence: 'Weights, decisions and library versions are recorded in run_summary.json.' },
  { rule: 'Cite sources', how: 'All external ideas, notebooks and papers are credited in the submitted notebook.', evidence: 'The principal references are listed below.' },
  { rule: 'Submission format', how: 'Columns, row count and ID order are validated against sample_submission.csv.', evidence: 'The validation is performed in make_sub() before the file is saved.' },
]

export const LESSONS = [
  { t: 'Exploratory analysis informed the principal features.', d: 'The multimodal density of the credit-to-annuity ratio was identified during exploration and provided the segment features used by all seven models.' },
  { t: 'Validation design was more important than model selection.', d: 'Single-split OOF scores of the same model varied by up to 0.0014 between fold partitions, which exceeds most of the improvements under evaluation.' },
  { t: 'Individual performance does not determine ensemble value.', d: 'TabM and the MLP had the lowest individual AUC, yet the removal of TabM reduced ensemble AUC more than the removal of any CatBoost variant.' },
  { t: 'Improvements require independent verification.', d: 'The second stage was adopted only after consistent evidence from the leakage tests, the placebo experiment and a held-out evaluation.' },
]

export const LIMITATIONS = [
  { t: 'Model selection', d: 'The ensemble weights and weighting scheme were selected on the same folds as the reported score, which may introduce a slight optimistic bias.' },
  { t: 'Early stopping', d: 'The tree-based models and the MLP select the number of iterations on the validation fold, whereas TabM uses a fixed number of epochs.' },
  { t: 'Magnitude of late improvements', d: 'The improvements from additional seeds, TabM and LGB modified Huber cannot be distinguished from leaderboard noise.' },
  { t: 'Reproducibility on GPU', d: 'TabM is trained on a GPU, and its scores may vary slightly between machines.' },
]

export interface Reference { text: string; href?: string; note?: string }
export const REFERENCES: Reference[] = [
  { text: 'Home Credit Default Risk (Kaggle, 2018): the original competition on which this task is based', href: 'https://www.kaggle.com/c/home-credit-default-risk' },
  { text: 'mathchi, "Home Credit Risk with detailed feature engineering" (Kaggle notebook): feature ideas', href: 'https://www.kaggle.com/code/mathchi/home-credit-risk-with-detailed-feature-engineering' },
  { text: 'Competition discussion forum, GCI Global 2026: initial ideas for the loan-structure segments and repeat-applicant matching.' },
  { text: 'Caruana, Niculescu-Mizil, Crew & Ksikes (2004). Ensemble selection from libraries of models. ICML.' },
  { text: 'Guo & Berkhahn (2016). Entity embeddings of categorical variables.', href: 'https://arxiv.org/abs/1604.06737' },
  { text: 'Gorishniy, Rubachev & Babenko (2022). On embeddings for numerical features in tabular deep learning.', href: 'https://arxiv.org/abs/2203.05556' },
  { text: 'Gorishniy et al. (2024). TabM: Advancing tabular deep learning with parameter-efficient ensembling.', href: 'https://arxiv.org/abs/2410.24210' },
  { text: 'Zhang (2004). Solving large scale linear prediction problems using stochastic gradient descent algorithms. ICML.' },
  { text: 'Libraries: LightGBM, CatBoost, PyTorch, scikit-learn, pandas, NumPy, SciPy.' },
]

export const DICT_GROUPS: Record<string, string[]> = {
  Loan: ['NAME_CONTRACT_TYPE', 'AMT_CREDIT', 'AMT_ANNUITY', 'AMT_GOODS_PRICE'],
  Applicant: ['CODE_GENDER', 'CNT_CHILDREN', 'CNT_FAM_MEMBERS', 'NAME_EDUCATION_TYPE', 'NAME_FAMILY_STATUS', 'NAME_HOUSING_TYPE', 'DAYS_BIRTH', 'OWN_CAR_AGE'],
  'Income & work': ['AMT_INCOME_TOTAL', 'NAME_INCOME_TYPE', 'DAYS_EMPLOYED', 'OCCUPATION_TYPE', 'ORGANIZATION_TYPE', 'FLAG_MOBIL', 'FLAG_EMP_PHONE', 'FLAG_WORK_PHONE'],
  'Region & documents': ['REGION_POPULATION_RELATIVE', 'REGION_RATING_CLIENT', 'DAYS_REGISTRATION', 'DAYS_ID_PUBLISH', 'DAYS_LAST_PHONE_CHANGE'],
  'External scores': ['EXT_SOURCE_1', 'EXT_SOURCE_2', 'EXT_SOURCE_3'],
  'Credit bureau': ['AMT_REQ_CREDIT_BUREAU_HOUR', 'AMT_REQ_CREDIT_BUREAU_MON', 'AMT_REQ_CREDIT_BUREAU_QRT', 'AMT_REQ_CREDIT_BUREAU_YEAR'],
  'ID & target': ['SK_ID_CURR', 'TARGET'],
}
export const groupOf = (col: string) => Object.entries(DICT_GROUPS).find(([, cols]) => cols.includes(col))?.[0] ?? 'Other'
