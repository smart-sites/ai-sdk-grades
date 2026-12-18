## Background

`@gradescom/ai-sdk` gives AI SDK agents tools for Grades.com, a review management platform for businesses: search
Google reviews and other customer reviews, get review totals for a period, draft replies to reviews (nothing is
posted) and, after the user confirms, email a customer a review request.

## Summary

Adds a `grades` entry to `content/tools-registry/registry.ts`, following
`contributing/add-new-tool-to-registry.md`. No other files change.

- Package: https://www.npmjs.com/package/@gradescom/ai-sdk (MIT)
- Source and docs: https://github.com/smart-sites/ai-sdk-grades
- API key env: `GRADES_API_KEY` (created at https://my.grades.com/connect)

## End-to-End Verification

- The `codeExample` in the entry type-checks against `ai@7` (`generateText`, `isStepCount`, `toolApproval`).
- The package's tests run the tools through `generateText` with `MockLanguageModelV4` and a recorded Grades.com API
  response, and run every tool's `execute` against the same recorded API; CI runs them with `ai` 7, 6 and 5.
- `send_review_request` sends a real email, so the example sets `toolApproval: { send_review_request: 'user-approval' }`;
  `readOnly: true` leaves out the two tools that create anything.

## Checklist

- [ ] All commits are signed (PRs with unsigned commits cannot be merged)
- [ ] Tests have been added / updated (for bug fixes / features)
- [ ] Documentation has been added / updated (for bug fixes / features)
- [ ] A _patch_ changeset for relevant packages has been added (for bug fixes / features - run `pnpm changeset` in the project root)
- [x] I have reviewed this pull request (self-review)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
