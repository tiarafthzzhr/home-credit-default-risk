// Verifies every displayed scientific number against the notebook output (source of truth)
// and checks internal consistency of the site data. Run: npm run verify
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const data = (f) => JSON.parse(readFileSync(join(here, '..', 'src', 'data', f), 'utf8'))
const R = data('research.json')
const E = data('eda.json')
const ROC = data('roc.json')

let failures = 0
let checks = 0
const ok = (cond, msg) => { checks++; if (!cond) { failures++; console.error('  ✗ ' + msg) } }
const close = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol

// ---------- 1. Internal consistency ----------
const h = R.headline
const foldMean = h.foldAuc.reduce((a, b) => a + b, 0) / h.foldAuc.length
ok(close(foldMean, h.honestAuc, 6e-6), `honest AUC ${h.honestAuc} equals mean of per-fold AUC (${foldMean.toFixed(6)})`)
const fc = R.featureCount
ok(fc.raw + fc.derived + fc.segmentAndRepeat + fc.labelledRepeatPerFold === h.modelFeatures, 'feature counts add up to 122')
ok(R.models.length === h.models, '7 models listed')
ok(R.foldValidationSizes.reduce((a, b) => a + b, 0) === h.trainRows, 'fold validation sizes add up to the training rows')
const wSum = R.models.reduce((a, m) => a + m.weight, 0)
ok(close(wSum, 1, 2e-4), `hill-climbing weights sum to 1 (${wSum.toFixed(5)})`)
const rt = R.runtime
ok(close(rt[rt.length - 1].end, h.runtimeMinutes, 1e-9), 'runtime ends at 503.8 min')
rt.forEach((s, i) => { if (i) ok(close(s.start, rt[i - 1].end, 1e-9), `runtime stage "${s.stage}" starts where the previous one ends`) })
R.models.forEach((m) => {
  const best = Math.max(...m.splitOof)
  ok(m.oofAuc > best, `${m.id}: averaged OOF ${m.oofAuc} exceeds every listed single-split OOF (max ${best})`)
})
R.schemes.forEach((s) => {
  const mean = s.perFold.reduce((a, b) => a + b, 0) / 5
  ok(close(mean, s.honestAuc, 6e-6), `${s.id}: honest AUC equals mean of its per-fold AUC`)
  // the notebook computes the difference before rounding, so allow one unit in the 5th decimal
  ok(close(s.honestAuc - R.schemes[0].honestAuc, s.diffVsHc, 1.1e-5), `${s.id}: difference vs HC is consistent`)
})
R.ablation.forEach((a) => ok(R.models.some((m) => m.id === a.removed), `ablation member ${a.removed} exists`))
const C = R.correlation.matrix
C.forEach((row, i) => row.forEach((v, j) => ok(v === C[j][i], `correlation matrix symmetric at (${i},${j})`)))
R.tiers.forEach((t) => ok(close(t.precisionProxy, 1 - t.random / t.rows, 6e-4), `${t.tier}: precision proxy = 1 − random/rows`))

// ---------- 2. EDA consistency ----------
ok(E.n_train === h.trainRows, 'EDA train rows = 171,202')
ok(E.n_test === h.testRows, 'EDA test rows = 61,500')
ok(close(E.n_pos / E.n_train, E.rate, 1e-12), 'EDA default rate = positives / rows')
ok(close(E.rate, 0.0807, 5e-5), 'default rate ≈ 8.07%')
ok(E.columns.length === 34, '34 dictionary columns (32 features + ID + TARGET)')
ok(E.kde.segs.length === R.segments.coarsePeaks, '25 loan-structure segments')
const segN = E.kde.segs.reduce((a, s) => a + s.n, 0)
ok(segN > 0.98 * E.n_train * E.cash_share, `segments cover the cash loans (${segN})`)
E.rates.forEach((t) => {
  const n = t.bins.reduce((a, b) => a + b.n, 0)
  ok(n <= E.n_train, `${t.key}: bin counts do not exceed the training rows`)
})
ok(close(ROC.auc, E.uni_auc.find((u) => u.f === 'EXT_WEIGHTED*').auc, 1e-4), 'ROC curve AUC matches the single-feature AUC of EXT_WEIGHTED')
ok(ROC.points[0].fpr === 0 && ROC.points.at(-1).fpr === 1 && ROC.points.at(-1).tpr === 1, 'ROC curve spans (0,0) to (1,1)')

// ---------- 3. Notebook cross-check (source of truth) ----------
const nbPath = join(here, '..', '..', 'Tutorial.ipynb')
if (!existsSync(nbPath)) {
  console.warn('  ! Tutorial.ipynb not found next to the site folder: notebook cross-check skipped')
} else {
  const nb = JSON.parse(readFileSync(nbPath, 'utf8'))
  const out = nb.cells.flatMap((c) => (c.outputs || []).map((o) => [].concat(o.text || (o.data && o.data['text/plain']) || []).join(''))).join('\n')
  const has = (s, what) => ok(out.includes(s), `notebook output contains ${what ?? s}`)
  const f5 = (v) => v.toFixed(5)
  has(`= ${f5(h.honestAuc)}`, `honest AUC ${f5(h.honestAuc)}`)
  has(`in-sample = ${f5(h.inSampleAuc)}`)
  has('[0.76876 0.7729  0.77642 0.7695  0.77232]', 'the five per-fold AUC values')
  has(`+${f5(h.stage2Gain)}, won ${h.stage2Wins}`, 'second-stage held-out gain')
  has(`train (${h.trainRows}, 34), test (${h.testRows}, 33)`, 'train/test shapes')
  has(`Total time: ${h.runtimeMinutes} minutes`, 'total runtime')
  has(`${h.rawColumns} raw + 66 derived`, 'raw column count')
  has('93 core + 17 segment = 110 numeric', 'final feature count')
  has(`validation size per fold: [${R.foldValidationSizes.join(', ')}]`, 'fold validation sizes')
  R.models.forEach((m) => {
    const label = { lgb_deep: 'LGB-deep', cb: 'CatBoost', cb_cat: 'CatBoost-cat', cb_c3: 'CatBoost-ctr3', lgb_mhuber: 'LGB-mhuber', tabm: 'tabm', nn_emb: 'MLP-emb' }[m.id]
    has(`${label} OOF AUC`, `${m.id} OOF line`)
    has(f5(m.oofAuc), `${m.id} OOF AUC ${f5(m.oofAuc)}`)
    has(`${m.id}  ${f5(m.oofAuc)}  ${f5(m.weight)}`, `${m.id} weight ${f5(m.weight)}`)
    if (m.fullTrees) has(`full model ${m.id}: n_estimators=${m.fullTrees}`, `${m.id} full-data trees`)
    m.splitOof.forEach((v) => has(f5(v), `${m.id} split OOF ${f5(v)}`))
  })
  R.schemes.forEach((s) => {
    has(`${s.id}     ${f5(s.honestAuc)}`, `${s.id} honest AUC`)
    has(`[${s.perFold.map((v) => String(v)).join(', ')}]`, `${s.id} per-fold list`)
  })
  R.ablation.forEach((a) => has(`'without ${a.removed}': ${a.auc}`, `ablation without ${a.removed}`))
  R.correlation.order.forEach((id, i) => {
    const re = new RegExp(`^\\s*${id}\\s+` + R.correlation.matrix[i].map((v) => v.toFixed(3).replace('.', '\\.')).join('\\s+') + '\\s*$', 'm')
    ok(re.test(out), `notebook output contains correlation row for ${id}`)
  })
  R.tiers.forEach((t) => {
    const re = new RegExp(`\\b${t.tier}\\s+${t.rows}\\s+[\\d.]+\\s+${t.random}\\s+${t.enrichment.toFixed(1)}\\s+${t.precisionProxy.toFixed(3)}`)
    ok(re.test(out), `notebook output contains tier row ${t.tier} (${t.rows} rows, ${t.random} random)`)
  })
  R.stage2.screening.rows.forEach((r) => has(f5(r.delta), `stage-2 ${r.variant} delta ${f5(r.delta)}`))
  has('0.00053', 'LL vs L increment'); has('-0.00057', 'LLS vs LL increment'); has('-0.00004', 'placebo result')
  has(`LLS vs LL: -0.00059, won 0/10`, 'held-out LLS vs LL')
  has(`${R.stage2.rankCorrelationWithBase}`, 'second-stage rank correlation')
  rt.forEach((s) => { if (s.end < h.runtimeMinutes) has(`${s.end.toFixed(1)} min`, `runtime checkpoint ${s.end} min`) })
  has(`R2 OOF = ${R.extImputation[0].r2}`, 'EXT_SOURCE_1 imputation R²')
  has(`R2 OOF = ${R.extImputation[1].r2}`, 'EXT_SOURCE_3 imputation R²')
  has(`segfine] peaks: ${R.segments.finePeaks}`, '48 fine peaks')
  has(`segments: ${R.segments.coarsePeaks} peaks`, '25 coarse peaks')
  E.kde.segs.forEach((s) => has(String(s.peak).replace(/\.?0+$/, ''), `segment peak ${s.peak}`))
  has(`tested on ${R.leakageTests.pairRows} fit rows`, 'pair leakage test size')
  has(`tested on ${R.leakageTests.labelRows} rows`, 'label leakage test size')
}

console.log(`verify-data: ${checks - failures}/${checks} checks passed`)
if (failures) { console.error(`verify-data: ${failures} check(s) failed`); process.exit(1) }
