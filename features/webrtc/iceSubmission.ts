export type IceSubmissionResult =
  | 'accepted'
  | 'submission-failed'
  | 'invalid-acknowledgment'
  | 'request-error'

export const submitIceCandidate = async (
  request: () => Promise<{ data: unknown }>
): Promise<IceSubmissionResult> => {
  try {
    const response = await request()

    if (!response) {
      return 'invalid-acknowledgment'
    }

    const body = response.data

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return 'invalid-acknowledgment'
    }

    const status = (body as { status?: unknown }).status

    if (status === 'success') {
      return 'accepted'
    }

    if (status === 'fail') {
      return 'submission-failed'
    }

    return 'invalid-acknowledgment'
  } catch {
    return 'request-error'
  }
}
