/** End to end through the AI SDK's own tool loop, with a scripted model and a fake Grades.com API. */
import { describe, expect, it } from 'vitest'
import { generateText, stepCountIs } from 'ai'
import * as aiTest from 'ai/test'
import { gradesTools } from '../src/index.js'
import { COMPANIES, KEY, mockFetch } from './mock-fetch.js'

const MockModel = (aiTest as Record<string, unknown>).MockLanguageModelV4 as
  | (new (opts: unknown) => unknown)
  | undefined

const usage = {
  inputTokens: { total: 10, noCache: 10, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 5, text: 5, reasoning: 0 },
}

describe.skipIf(!MockModel)('generateText (AI SDK 7)', () => {
  it('calls list_businesses and feeds the result back to the model', async () => {
    const m = mockFetch({ json: COMPANIES })
    let step = 0
    const seen: unknown[] = []
    const model = new MockModel!({
      doGenerate: async (call: { prompt: unknown[] }) => {
        step++
        if (step === 1) {
          return {
            content: [{ type: 'tool-call', toolCallId: 'c1', toolName: 'list_businesses', input: '{}' }],
            finishReason: { unified: 'tool-calls', raw: 'tool_calls' },
            usage,
            warnings: [],
          }
        }
        seen.push(...call.prompt)
        return {
          content: [{ type: 'text', text: 'You have one business: Sample Dental.' }],
          finishReason: { unified: 'stop', raw: 'stop' },
          usage,
          warnings: [],
        }
      },
    })
    const result = await generateText({
      model: model as never,
      tools: gradesTools({ apiKey: KEY, fetch: m.fetch, readOnly: true }),
      stopWhen: stepCountIs(3),
      prompt: 'Which businesses can I see?',
    })
    expect(result.text).toBe('You have one business: Sample Dental.')
    expect(m.calls).toHaveLength(1)
    expect(JSON.stringify(seen)).toContain('Sample Dental')
  })
})
