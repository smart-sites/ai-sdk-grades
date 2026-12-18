# Publishing @gradescom/ai-sdk

npm trusted publishing (no stored token, with provenance) can only be attached to a package that already exists,
so the first release is manual. Everything after that is a tag push.

The package is scoped to the `@gradescom` npm organization (the same scope as `@gradescom/nuxt` and
`@gradescom/piece-grades`); the repository is `smart-sites/ai-sdk-grades`.

## One time

1. Check out the repo at the commit to release and run the tests:
   ```sh
   npm ci && npm test
   npm pack --dry-run        # builds dist/ (prepack) and should list only dist/, README.md, LICENSE, package.json
   ```
2. Sign in and publish the first version by hand (security key):
   ```sh
   npm publish --access public --provenance=false --auth-type=web
   ```
   (`prepack` builds `dist/` first. `--provenance=false` because provenance needs a CI runner; the later releases
   from GitHub Actions carry it.)
3. On npmjs.com open the package > Settings > Trusted Publisher > GitHub Actions, and enter:
   - Organization or user: `smart-sites`
   - Repository: `ai-sdk-grades`
   - Workflow filename: `publish.yml`
   - Environment name: `npm`
4. The GitHub environment `npm` already exists in the repo (Settings > Environments). No secrets are needed.
5. Optional but recommended: in the package's Settings > Publishing access choose "Require two-factor
   authentication and disallow tokens".

## Every later release

```sh
npm version patch        # or minor / major; this commits and creates the vX.Y.Z tag
git push --follow-tags
```

The `Publish` workflow checks the tag matches `package.json`, runs the tests (which build `dist/`) and publishes
with provenance. Keep `VERSION` in `src/index.ts` (sent in the User-Agent) in step with `package.json`.

## AI SDK tools registry (ai-sdk.dev/resources/tools), only after the package is on npm

The listing is a pull request to `vercel/ai` that adds one entry to `content/tools-registry/registry.ts`
(guide: `contributing/add-new-tool-to-registry.md`). The branch is already pushed to the mikemelen fork
(`mikemelen/ai`, branch `feat/add-tool-grades`, one commit, 32 added lines). Open the pull request after the first
publish:

```sh
gh pr create --repo vercel/ai --head mikemelen:feat/add-tool-grades --base main --title "feat(tools-registry): add grades" --body-file docs/ai-sdk-registry-pr.md
```

Notes:
- The registry asks for `docsUrl` on your own website; the entry points to the GitHub README for now. If a
  www.grades.com page about the AI SDK tools is added later, update `docsUrl` on the branch.
- The PR template's first checkbox says unsigned commits cannot be merged. The branch commit is unsigned (made from
  the CLI). A maintainer squash merge signs it; if a reviewer asks, edit the file once in the GitHub web editor on
  the branch (web edits are signed) and push nothing else.
- If `main` moved a lot before you open it: `gh repo sync mikemelen/ai -b main`, then rebase the branch.
