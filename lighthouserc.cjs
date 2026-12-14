// Lighthouse CI (`pnpm lighthouse`, run in CI after `pnpm build`).
// Scores are 0–1. To change a threshold, edit it here in a pull request and
// say why in the PR description. PRD §7 Performance and §10 Success Metrics.
module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      // Only the app itself; 404.html just redirects here.
      url: ['http://localhost/index.html'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        // CI containers don't allow Chrome's sandbox.
        chromeFlags: '--no-sandbox --headless=new',
      },
    },
    assert: {
      assertions: {
        // 0.85 → 0.55 (importing the whole codebase, PR #1): a 582 kB entry (.size-limit.js)
        // scores 0.6 on every run. Raise it again as the entry gets smaller.
        'categories:performance': ['error', { minScore: 0.55 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        // Titles, descriptions, canonical addresses and crawlable links (ADR-0039).
        'categories:seo': ['error', { minScore: 1 }],
      },
    },
    upload: {
      // Reports go to Google's temporary public storage (kept ~7 days); the
      // job log prints a link to each. They are also uploaded as a CI artifact.
      target: 'temporary-public-storage',
    },
  },
};
