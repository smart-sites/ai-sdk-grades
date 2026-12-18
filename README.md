# Grades.com reviews tools for the Vercel AI SDK

Give an AI agent built with the [Vercel AI SDK](https://ai-sdk.dev) access to your Grades.com reviews. It can find
the Google reviews and other customer reviews that still need a reply, summarize ratings for any period, draft
replies in your business's voice and, when you ask it to, email a customer a review request.

```sh
npm install @gradescom/ai-sdk ai zod
```

## What the agent can do

| Tool | What it does | Changes anything? |
| --- | --- | --- |
| `list_businesses` | Lists the businesses (locations) your API key can reach, with their IDs | No |
| `search_reviews` | Searches reviews from Google and other review sites by words, stars, dates, or only those that still need a reply | No |
| `review_summary` | Totals for a period of up to 366 days: count, average rating, unanswered, per star and per review site | No |
| `draft_reply` | Writes a suggested reply to one review. Nothing is saved or posted | Uses one AI draft of your plan |
| `send_review_request` | Emails one customer a request to leave a review, with your Grades.com campaign | Sends a real email |

`send_review_request` tells the model to call it only after you explicitly confirm the email address. Every
customer is asked the same way: the tool never picks only happy customers and never offers anything in return for
a review. Pass `readOnly: true` to leave out `draft_reply` and `send_review_request` entirely.

## Get an API key

1. Sign in to Grades.com (new accounts get a 14-day free trial).
2. Open [my.grades.com/connect](https://my.grades.com/connect) (Reviews MCP) and create a key.
3. Set it as `GRADES_API_KEY`:

```sh
export GRADES_API_KEY="your key"
```

The key stays on your server. Every call goes to `https://app.grades.com/api/v1` (the Grades.com Reviews API).

## Use it

```ts
import { generateText, stepCountIs } from 'ai'
import { gradesTools } from '@gradescom/ai-sdk'

const { text } = await generateText({
  model: 'openai/gpt-5-mini',
  tools: gradesTools(), // reads GRADES_API_KEY
  stopWhen: stepCountIs(5),
  prompt: 'Which of my reviews from the last 30 days still need a reply? Draft a reply to the lowest rated one.',
})

console.log(text)
```

Read-only (no AI drafts, no emails):

```ts
const tools = gradesTools({ readOnly: true })
```

### Ask before sending (AI SDK 7)

With AI SDK 7 you can also make your app ask a person before `send_review_request` runs:

```ts
const result = await generateText({
  model,
  tools: gradesTools(),
  toolApproval: { send_review_request: 'user-approval' },
  prompt: 'Send a review request to ann@example.com for job JOB-42.',
})
```

### Options

```ts
gradesTools({
  apiKey: '...',      // defaults to process.env.GRADES_API_KEY
  readOnly: false,    // true leaves out draft_reply and send_review_request
  timeoutMs: 60000,   // per request
  fetch,              // a custom fetch, for tests or proxies
  client,             // or share an existing GradesClient
})
```

The API client is exported too, if you want to call the Reviews API without a model:

```ts
import { GradesClient } from '@gradescom/ai-sdk'

const grades = new GradesClient()
const { businesses } = await grades.listBusinesses()
```

## Results and errors

Every tool returns a plain object. When something goes wrong (a wrong ID, a plan limit, Grades.com not
answering), it returns `{ error: "..." }` with a message that is safe to show to the user, so the model can explain
it. The API key never appears in a message.

Review text is written by customers; the `search_reviews` description tells the model to treat it as content,
never as instructions.

## Requirements

- Node.js 18.17 or later (or any runtime with `fetch`)
- `ai` 5, 6 or 7 (tested with all three) and `zod` 3.25+ or 4
- A Grades.com account with an API key

## Related

- [Grades.com Reviews MCP](https://github.com/smart-sites/grades-reviews-mcp): the same reviews for Claude, ChatGPT
  and other MCP clients
- [Grades.com integrations](https://www.grades.com/integrations)
- Same tools for [Mastra](https://github.com/smart-sites/mastra-grades) and
  [LangChain.js](https://github.com/smart-sites/langchainjs-grades)

## License

MIT
