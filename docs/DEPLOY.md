# Deploy — GitHub Pages

The site is `site/index.html`: one file, no build step. Pages needs to be told to
serve it.

## The one manual step

**Settings → Pages → Build and deployment → Source: `GitHub Actions` → Save.**

Then either push to `main` or run the `deploy-pages` workflow by hand.

After the first successful run the page is at:

```
https://ahmed-sleem.github.io/ibn-arabi-celestial-correspondences/
```

## Why this session could not do it

Enabling Pages is an *administration* operation. It needs a token with `pages: write`
on the repository-administration API, or an App installation permitted to administer
Pages. The token available here is an App installation token whose OAuth scope list
is empty (`x-oauth-scopes:` came back blank), so:

| Attempt | Result |
|---|---|
| `POST /repos/{owner}/{repo}/pages` with `build_type: workflow` | **403** Resource not accessible by integration |
| same, with `source: {branch: main, path: /}` | **403** |
| `PATCH /repos/{owner}/{repo}/pages` | **404** — the site does not exist to patch |
| `actions/configure-pages@v5` with `enablement: true` inside the workflow | **fails** for the same reason |
| pushing a `gh-pages` branch | possible, but useless: Pages still has to be pointed at it, which is the same admin action |

So the workflow is written to *report* this rather than to fail obscurely: if
`configure-pages` cannot reach Pages it emits a warning naming the setting to change,
skips the upload, and the deploy job is skipped.

## Verifying the deployment

`scripts/verify.sh` already checks everything the page depends on:

- stage 4b — `site/index.html` payload matches `data/` (so the page cannot drift
  from the verified rows);
- stage 4c — 49 astronomy invariants;
- stage 4d — 26 page checks (the script runs against a DOM stub in both languages).

What `verify.sh` cannot check is that Pages is serving the file. That is what the
one-click step is for.

## Alternative if you would rather not use Actions

Set **Source: Deploy from a branch**, choose `main` and `/ (root)`, and move the page
to the repository root as `index.html`. The page has no build dependencies, so it
works from the root as it is. The trade-off is that the repository root then serves
the site, and `site/` becomes redundant.
