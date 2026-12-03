import { describe, expect, it } from 'vitest'
import { createStatSearchRequest, getStatSearchTitle } from '../statEvents'

describe('getStatSearchTitle', () => {
  it('describes filtered pass searches', () => {
    const request = createStatSearchRequest('pass-attempt', 'p1', ['p1'], [
      { field: 'isLong', operator: 'equals', value: true },
      { field: 'outcome', operator: 'equals', value: 'completed' },
    ])

    expect(getStatSearchTitle(request, 'Player One')).toBe('Player One - Successful long passes')
  })

  it('describes action searches', () => {
    const request = createStatSearchRequest('drop', 'p1', ['p1'])

    expect(getStatSearchTitle(request, 'Player One')).toBe('Player One - Drops')
  })

  it('returns null when the request has no statistic kind', () => {
    expect(getStatSearchTitle({ subjectId: 'p1', criteria: [] }, 'Player One')).toBeNull()
  })
})
