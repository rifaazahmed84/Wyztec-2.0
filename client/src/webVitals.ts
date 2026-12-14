import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';

let started = false;
/** Document metrics, not invented per-route measurements. No DOM attribution is collected. */
export function startWebVitals(report: (metric: Metric) => void) {
  if (started) return;
  started = true;
  onCLS(report);
  onINP(report);
  onLCP(report);
}
