# 🍃 mongo-showdown-web

The comparison site for [mongo-showdown-api](https://github.com/jonathanDavid/mongo-showdown-api):
**Mongoose vs the native MongoDB driver**, one operation at a time — recorded
benchmark numbers (median bars + p95 ticks, per-operation scales because the
ratio is the story), the **verbatim code** both sides ran (extracted from the
API repo's `#region` blocks, never a prettified copy), a verdict per
operation, and the honesty footnote with machine/driver/dataset details.

**Live:** https://jonathandavid.github.io/mongo-showdown-web/

Nothing here is simulated: `src/data/results.json` and `snippets.json` are
the direct outputs of `npm run bench` / `npm run snippets` in the API repo.
The two-series palette was validated for color-vision-deficiency separation
and dark-surface contrast before shipping.

```bash
npm install
npm run dev      # local
npm run build    # static build to dist/
```
