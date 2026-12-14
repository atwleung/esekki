import * as assert from 'assert'
import {
  submitIceCandidate,
  IceSubmissionResult,
} from './iceSubmission'

async function run() {
  const cases: Array<{
    name: string
    body: unknown
    expected: IceSubmissionResult
  }> = [
    {
      name: 'accepted',
      body: { status: 'success', data: {} },
      expected: 'accepted',
    },
    {
      name: 'application failure',
      body: {
        status: 'fail',
        data: {
          code: 400,
          message: 'failed to post ice candidate',
        },
      },
      expected: 'submission-failed',
    },
    {
      name: 'JSend error',
      body: { status: 'error' },
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'missing status',
      body: {},
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'unknown status',
      body: { status: 'unknown' },
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'null body',
      body: null,
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'undefined body',
      body: undefined,
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'malformed JSON string',
      body: '{',
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'array body',
      body: [],
      expected: 'invalid-acknowledgment',
    },
    {
      name: 'boolean status',
      body: { status: true },
      expected: 'invalid-acknowledgment',
    },
  ]

  let passed = 0

  for (const tc of cases) {
    let calls = 0

    const result = await submitIceCandidate(async () => {
      calls++
      return { data: tc.body }
    })

    assert.strictEqual(result, tc.expected, tc.name)
    assert.strictEqual(calls, 1, tc.name)

    passed++
    console.log('PASS: ' + tc.name)
  }

  let rejectedCalls = 0

  const rejected = await submitIceCandidate(async () => {
    rejectedCalls++
    throw new Error('synthetic request failure')
  })

  assert.strictEqual(rejected, 'request-error')
  assert.strictEqual(rejectedCalls, 1)

  passed++
  console.log('PASS: rejected request promise')

  let synchronousCalls = 0

  const synchronous = await submitIceCandidate(() => {
    synchronousCalls++
    throw new Error('synthetic synchronous failure')
  })

  assert.strictEqual(synchronous, 'request-error')
  assert.strictEqual(synchronousCalls, 1)

  passed++
  console.log('PASS: synchronous request failure')

  const missingResponse = await submitIceCandidate(
    async () => undefined as any
  )

  assert.strictEqual(
    missingResponse,
    'invalid-acknowledgment'
  )

  passed++
  console.log('PASS: missing response')

  console.log('ICE submission regression: ' + passed + '/13 PASS')
}

run().catch(err => {
  console.error(err)
  process.exitCode = 1
})
