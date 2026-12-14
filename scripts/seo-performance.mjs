// Sequential mobile audits with fresh profiles, raw artifacts and three-run medians.
// The investigation harness serves only the existing production build and isolated catalogue.
process.argv.push('--enforce-budgets');
await import('./lighthouse-investigate.mjs');
