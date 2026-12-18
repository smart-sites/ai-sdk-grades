/**
 * Grades.com reviews for the Vercel AI SDK: search reviews, summaries, reply drafts, review requests.
 *
 * @example
 * ```ts
 * import { generateText } from 'ai'
 * import { gradesTools } from '@gradescom/ai-sdk'
 *
 * const { text } = await generateText({
 *   model,
 *   tools: gradesTools(), // reads GRADES_API_KEY
 *   prompt: 'Which of my reviews from last week still need a reply?',
 * })
 * ```
 */
import { tool, type Tool } from 'ai'
import type { z } from 'zod'
import { GradesClient, type GradesClientOptions } from './client.js'
import {
  DESCRIPTIONS,
  draftReplySchema,
  listBusinessesSchema,
  reviewSummarySchema,
  searchReviewsSchema,
  sendReviewRequestSchema,
} from './schemas.js'

export { GradesClient, GradesError, KEY_MESSAGE, BASE_URL } from './client.js'
export type {
  Business,
  DraftReplyArgs,
  ErrorResult,
  GradesClientOptions,
  Review,
  ReviewSummaryArgs,
  SearchReviewsArgs,
  SendReviewRequestArgs,
} from './client.js'
export { DESCRIPTIONS, READ_ONLY_TOOL_NAMES, TOOL_NAMES } from './schemas.js'
export type { GradesToolName } from './schemas.js'

export const VERSION = '0.1.0'
const USER_AGENT = `gradescom-ai-sdk/${VERSION}`

export interface GradesToolsOptions extends GradesClientOptions {
  /** An existing client to share. When set, `apiKey`, `fetch`, `timeoutMs` and `userAgent` are ignored. */
  client?: GradesClient
  /** True to leave out draft_reply and send_review_request (no AI drafts, no emails). */
  readOnly?: boolean
}

function makeClient(options: GradesToolsOptions): GradesClient {
  return options.client ?? new GradesClient({ userAgent: USER_AGENT, ...options })
}

type ClientMethod = 'listBusinesses' | 'searchReviews' | 'reviewSummary' | 'draftReply' | 'sendReviewRequest'
type GradesTool<S extends z.ZodType, M extends ClientMethod> = Tool<z.infer<S>, Awaited<ReturnType<GradesClient[M]>>>

/** The three tools that only read. */
export type GradesReadTools = {
  list_businesses: GradesTool<typeof listBusinessesSchema, 'listBusinesses'>
  search_reviews: GradesTool<typeof searchReviewsSchema, 'searchReviews'>
  review_summary: GradesTool<typeof reviewSummarySchema, 'reviewSummary'>
}

/** All five tools. */
export type GradesTools = GradesReadTools & {
  draft_reply: GradesTool<typeof draftReplySchema, 'draftReply'>
  send_review_request: GradesTool<typeof sendReviewRequestSchema, 'sendReviewRequest'>
}

function readTools(client: GradesClient): GradesReadTools {
  return {
    list_businesses: tool({
      description: DESCRIPTIONS.list_businesses,
      inputSchema: listBusinessesSchema,
      execute: async () => client.listBusinesses(),
    }),
    search_reviews: tool({
      description: DESCRIPTIONS.search_reviews,
      inputSchema: searchReviewsSchema,
      execute: async (input) => client.searchReviews(input),
    }),
    review_summary: tool({
      description: DESCRIPTIONS.review_summary,
      inputSchema: reviewSummarySchema,
      execute: async (input) => client.reviewSummary(input),
    }),
  }
}

function writeTools(client: GradesClient): Omit<GradesTools, keyof GradesReadTools> {
  return {
    draft_reply: tool({
      description: DESCRIPTIONS.draft_reply,
      inputSchema: draftReplySchema,
      execute: async (input) => client.draftReply(input),
    }),
    send_review_request: tool({
      description: DESCRIPTIONS.send_review_request,
      inputSchema: sendReviewRequestSchema,
      execute: async (input) => client.sendReviewRequest(input),
    }),
  }
}

/**
 * The Grades.com tools for `generateText`, `streamText` or an `Agent`, keyed by tool name.
 *
 * Returns list_businesses, search_reviews, review_summary, draft_reply and send_review_request, or only the
 * first three with `readOnly: true`. Every tool resolves to a plain object; when something goes wrong, to
 * `{ error }` with a message that is safe to show to the user.
 */
export function gradesTools(options: GradesToolsOptions & { readOnly: true }): GradesReadTools
export function gradesTools(options?: GradesToolsOptions & { readOnly?: false }): GradesTools
export function gradesTools(options: GradesToolsOptions): GradesTools | GradesReadTools
export function gradesTools(options: GradesToolsOptions = {}): GradesTools | GradesReadTools {
  const client = makeClient(options)
  const tools = readTools(client)
  return options.readOnly ? tools : { ...tools, ...writeTools(client) }
}
