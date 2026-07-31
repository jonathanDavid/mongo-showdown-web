/**
 * Mongo Showdown — recorded benchmarks + the real code, side by side.
 *
 * Everything rendered here is measured or extracted, never invented: numbers
 * come from mongo-showdown-api's `npm run bench` output and code from its
 * `#region` blocks. Chart rules per the dataviz method: per-row scales (the
 * within-row RATIO is the story; absolute scales differ 400×), median bars
 * with a p95 tick, 2-series palette validated for CVD on this surface,
 * direct labels + legend, hover tooltips, and a table view.
 */
import { useState } from 'react';
import results from './data/results.json';
import snippets from './data/snippets.json';

const SERIES = [
  { key: 'mongoose' as const, label: 'Mongoose 8', color: '#0ea45c' },
  { key: 'native' as const, label: 'Native driver 6', color: '#5d84d6' },
];

const SNIPPET_BY_OP: Record<string, keyof typeof snippets.native> = {
  insertMany: 'insert',
  findOne: 'find',
  rangeQuery: 'find',
  update: 'update',
  aggregate: 'aggregate',
  transaction: 'transaction',
};

const VERDICTS: Record<string, string> = {
  insertMany:
    'The widest gap in the fight: casting 1,000 documents through schemas is driver-side work, and Mongoose pays it in full.',
  findOne:
    'With .lean(), reads are cheap either way — sub-millisecond both. Forget .lean() and this story changes completely.',
  rangeQuery:
    'The compound index does the heavy lifting server-side; the remaining gap is document materialization.',
  update: 'A single atomic $inc — mostly server round-trip, modest ODM overhead on the way through.',
  aggregate:
    'The server does virtually all the work, so the ODM tax nearly vanishes — pipelines are pass-through in both.',
  transaction:
    'The APIs read almost identically now (withTransaction in both); the difference left is overhead, not expressiveness.',
};

type Op = (typeof results.ops)[number];

function ratio(op: Op): number {
  return op.mongoose.medianMs / op.native.medianMs;
}

function Bar({
  value,
  p95,
  max,
  color,
  label,
  detail,
}: {
  value: number;
  p95: number;
  max: number;
  color: string;
  label: string;
  detail: string;
}) {
  const width = Math.max(1.5, (value / max) * 100);
  const p95Pos = Math.min(100, (p95 / max) * 100);
  return (
    <div className="bar-row">
      <span className="bar-series">{label}</span>
      <div className="bar-track" tabIndex={0} aria-label={`${label}: median ${value} ms, p95 ${p95} ms`}>
        <div className="bar-fill" style={{ width: `${width}%`, background: color }} />
        <div className="bar-p95" style={{ left: `${p95Pos}%` }} />
        <div className="bar-tooltip" role="tooltip">
          {detail}: median <strong>{value} ms</strong> · p95 {p95} ms
        </div>
      </div>
      <span className="bar-value">{value} ms</span>
    </div>
  );
}

function OpCard({ op }: { op: Op }) {
  const [showCode, setShowCode] = useState(false);
  const max = Math.max(op.mongoose.p95Ms, op.native.p95Ms);
  const r = ratio(op);
  const snippetKey = SNIPPET_BY_OP[op.id];
  return (
    <section className="op">
      <header className="op-head">
        <div>
          <h3>{op.label}</h3>
          <p className="op-detail">
            {op.detail} · {op.iterations} iterations
          </p>
        </div>
        <span className="op-ratio" title="Mongoose median ÷ native median">
          native <strong>{r.toFixed(2)}×</strong> faster
        </span>
      </header>

      <div className="op-chart" role="img" aria-label={`${op.label}: ${SERIES[0].label} ${op.mongoose.medianMs} ms vs ${SERIES[1].label} ${op.native.medianMs} ms median`}>
        <Bar value={op.mongoose.medianMs} p95={op.mongoose.p95Ms} max={max} color={SERIES[0].color} label="Mongoose" detail={op.label} />
        <Bar value={op.native.medianMs} p95={op.native.p95Ms} max={max} color={SERIES[1].color} label="Native" detail={op.label} />
      </div>

      <p className="op-verdict">{VERDICTS[op.id]}</p>

      <button className="code-toggle" onClick={() => setShowCode((s) => !s)}>
        {showCode ? 'Hide' : 'Show'} the actual code
      </button>
      {showCode && snippetKey && (
        <div className="code-pair">
          <figure>
            <figcaption style={{ color: SERIES[0].color }}>mongoose.ts</figcaption>
            <pre>{snippets.mongoose[snippetKey]}</pre>
          </figure>
          <figure>
            <figcaption style={{ color: SERIES[1].color }}>native.ts</figcaption>
            <pre>{snippets.native[snippetKey]}</pre>
          </figure>
        </div>
      )}
    </section>
  );
}

export default function App() {
  const meta = results.meta;
  return (
    <main>
      <header className="hero">
        <p className="eyebrow">🍃 mongo-showdown</p>
        <h1>
          <span style={{ color: SERIES[0].color }}>Mongoose</span> vs{' '}
          <span style={{ color: SERIES[1].color }}>the native driver</span>, measured
        </h1>
        <p className="lead">
          The same retail domain modeled twice behind one contract. A fairness suite proves both
          implementations return identical results — <em>then</em> the benchmark times them.
          Recorded numbers, real code, honest caveats.
        </p>
        <div className="legend" aria-hidden="true">
          {SERIES.map((s) => (
            <span key={s.key} className="legend-item">
              <i style={{ background: s.color }} /> {s.label}
            </span>
          ))}
          <span className="legend-item">
            <i className="legend-p95" /> p95 tick
          </span>
        </div>
      </header>

      {results.ops.map((op) => (
        <OpCard key={op.id} op={op} />
      ))}

      <details className="table-view">
        <summary>All numbers as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Operation</th>
              <th>Mongoose median</th>
              <th>Mongoose p95</th>
              <th>Native median</th>
              <th>Native p95</th>
              <th>Ratio</th>
            </tr>
          </thead>
          <tbody>
            {results.ops.map((op) => (
              <tr key={op.id}>
                <td>{op.label}</td>
                <td>{op.mongoose.medianMs} ms</td>
                <td>{op.mongoose.p95Ms} ms</td>
                <td>{op.native.medianMs} ms</td>
                <td>{op.native.p95Ms} ms</td>
                <td>{ratio(op).toFixed(2)}×</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <footer className="honesty">
        <h2>How these numbers were made</h2>
        <p>
          {meta.note} Node {meta.node} · mongoose {meta.versions.mongoose} · mongodb driver{' '}
          {meta.versions.mongodb} · {meta.mongoImage} · dataset: {meta.dataset.products.toLocaleString()}{' '}
          products, {meta.dataset.orders.toLocaleString()} orders. Best-practice Mongoose throughout
          (<code>.lean()</code> reads, <code>insertMany</code>) — this measures the honest minimum
          tax, not a straw man. Rerun everything yourself:{' '}
          <a href="https://github.com/jonathanDavid/mongo-showdown-api">mongo-showdown-api</a>.
        </p>
      </footer>
    </main>
  );
}
