'use client';

import { useConverter } from '@/context/ConverterContext';
import { useHistory } from '@/context/HistoryContext';
import { cx } from '@/lib/cx';
import { formatDay, formatFullDate, formatMonth, formatRate, rateDecimals } from '@/lib/format';
import { Status } from '@/lib/status';
import { useId, useMemo, useState } from 'react';
import styles from './RateChart.module.css';

const W = 1000;
const H = 300;
const PAD_Y = 8;
const X_TICKS = 5;

const pct = (value, total) => `${(value / total) * 100}%`;

function buildGeometry(points) {
  const rates = points.map((p) => p.rate);
  let min = Math.min(...rates);
  let max = Math.max(...rates);
  if (min === max) {
    const pad = Math.abs(min) * 0.001 || 0.001;
    min -= pad;
    max += pad;
  }

  const lastIndex = points.length - 1;
  const coords = points.map((p, i) => ({
    x: lastIndex === 0 ? W / 2 : (i / lastIndex) * W,
    y: PAD_Y + ((max - p.rate) / (max - min)) * (H - 2 * PAD_Y),
  }));

  const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(2)}`).join('');
  const area = `${line}L${coords[lastIndex].x.toFixed(1)},${H}L${coords[0].x.toFixed(1)},${H}Z`;

  return { min, max, coords, line, area };
}

/** Up to X_TICKS evenly spaced indices, always including the first and last. */
function tickIndices(count) {
  if (count <= 1) return [0];
  const ticks = Math.min(X_TICKS, count);
  const indices = Array.from({ length: ticks }, (_, i) => Math.round((i * (count - 1)) / (ticks - 1)));
  return [...new Set(indices)];
}

export default function RateChart() {
  const { from, to } = useConverter();
  const { data, status, error } = useHistory();
  const [hovered, setHovered] = useState(null);
  const gradientId = `chart-fill-${useId().replace(/[^\w-]/g, '')}`;

  // A single point still draws as a flat line.
  const points = useMemo(() => {
    const raw = data?.points ?? [];
    return raw.length === 1 ? [raw[0], raw[0]] : raw;
  }, [data]);
  const geometry = useMemo(() => (points.length > 0 ? buildGeometry(points) : null), [points]);

  const pair = `${from}/${to}`;
  const loading = status === Status.LOADING;
  const decimals = data ? rateDecimals(data.last) : 4;
  const active = hovered !== null && hovered < points.length ? hovered : null;
  const shownIndex = active ?? points.length - 1;
  const shown = points[shownIndex];
  const longRange = data?.range === '1Y' || data?.range === '5Y';
  const formatTick = longRange ? formatMonth : formatDay;

  const yTicks = geometry
    ? [
        { value: geometry.max, top: PAD_Y },
        { value: (geometry.max + geometry.min) / 2, top: H / 2 },
        { value: geometry.min, top: H - PAD_Y },
      ]
    : [];
  const yAxisWidth = Math.max(6, ...yTicks.map((t) => formatRate(t.value, decimals).length));

  function handlePointerMove(event) {
    if (points.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    setHovered(Math.round(ratio * (points.length - 1)));
  }

  function handleKeyDown(event) {
    if (points.length === 0) return;
    const last = points.length - 1;
    const current = active ?? last;
    const next = {
      ArrowLeft: Math.max(0, current - 1),
      ArrowRight: Math.min(last, current + 1),
      Home: 0,
      End: last,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    setHovered(next[event.key]);
  }

  const readout = shown ? `${formatRate(shown.rate, decimals)} · ${formatFullDate(shown.date)}` : null;
  const interactive = geometry !== null && status !== Status.ERROR;

  return (
    <div className={styles.card}>
      {loading && <div className={styles.progress} />}

      <div className={styles.header}>
        <h3 className={styles.title}>{pair}</h3>
        {readout && status !== Status.ERROR && <p className={styles.readout}>{readout}</p>}
      </div>

      <div className={styles.body}>
        <div className={styles.yAxis} style={{ width: `${yAxisWidth}ch` }}>
          {status !== Status.ERROR &&
            yTicks.map((tick) => (
              <span key={tick.top} className={styles.yLabel} style={{ top: pct(tick.top, H) }}>
                {formatRate(tick.value, decimals)}
              </span>
            ))}
        </div>

        <div
          className={cx(styles.plot, loading && data && styles.stale)}
          tabIndex={interactive ? 0 : undefined}
          onPointerMove={interactive ? handlePointerMove : undefined}
          onPointerLeave={() => setHovered(null)}
          onKeyDown={interactive ? handleKeyDown : undefined}
          onBlur={() => setHovered(null)}
        >
          {[PAD_Y, H / 2, H - PAD_Y].map((top) => (
            <span key={top} className={styles.grid} style={{ top: pct(top, H) }} />
          ))}

          {geometry && status !== Status.ERROR && (
            <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" className={styles.fillTop} />
                  <stop offset="100%" className={styles.fillBottom} />
                </linearGradient>
              </defs>
              <path d={geometry.area} fill={`url(#${gradientId})`} />
              <path d={geometry.line} className={styles.line} />
            </svg>
          )}

          {geometry && active !== null && (
            <>
              <span className={styles.crosshair} style={{ left: pct(geometry.coords[active].x, W) }} />
              <span
                className={styles.dot}
                style={{ left: pct(geometry.coords[active].x, W), top: pct(geometry.coords[active].y, H) }}
              />
            </>
          )}

          {status === Status.ERROR && (
            <div className={styles.message} role="alert">
              <p>{error ?? 'Could not load the rate history.'}</p>
            </div>
          )}
          {loading && !data && <p className={styles.message}>Loading history…</p>}
        </div>

        <div className={styles.xAxis}>
          {geometry &&
            status !== Status.ERROR &&
            tickIndices(points.length).map((index, i, all) => (
              <span
                key={index}
                className={styles.xLabel}
                data-align={i === 0 ? 'start' : i === all.length - 1 ? 'end' : 'center'}
                data-minor={(all.length === X_TICKS && i % 2 === 1) || undefined}
                style={{ left: pct(geometry.coords[index].x, W) }}
              >
                {formatTick(points[index].date)}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}
