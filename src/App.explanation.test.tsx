import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import App from './App'

// Node-only handler regression: run App's real handlers/JSX with controlled hook
// storage and timers. This does not mount React or model DOM/browser scheduling.
const hooks = vi.hoisted(() => ({ slots: [] as unknown[], cursor: 0 }))

vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  useState: (initial: unknown) => {
    const index = hooks.cursor++
    if (!(index in hooks.slots)) hooks.slots[index] = initial
    return [hooks.slots[index], (next: unknown) => {
      hooks.slots[index] = typeof next === 'function'
        ? (next as (previous: unknown) => unknown)(hooks.slots[index])
        : next
    }]
  },
  useRef: (initial: unknown) => {
    const index = hooks.cursor++
    if (!(index in hooks.slots)) hooks.slots[index] = { current: initial }
    return hooks.slots[index]
  },
}))

type Props = {
  children?: ReactNode
  id?: string
  role?: string
  type?: string
  disabled?: boolean
  'aria-live'?: string
  onChange?: (event: { target: { value: string } }) => void
  onSubmit?: (event: { preventDefault: () => void }) => void
  onClick?: () => void
}
type Element = ReactElement<Props>

function find(node: ReactNode, predicate: (element: Element) => boolean): Element | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const match = find(child, predicate)
      if (match) return match
    }
  } else if (isValidElement<Props>(node)) {
    return predicate(node) ? node : find(node.props.children, predicate)
  }
}

function text(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(text).join(' ')
  return isValidElement<Props>(node) ? text(node.props.children) : ''
}

function screen() {
  hooks.cursor = 0
  const tree = App()
  const requireElement = (predicate: (element: Element) => boolean) => {
    const element = find(tree, predicate)
    if (!element) throw new Error('Expected App element was not rendered')
    return element
  }
  return {
    change: (field: 'start' | 'end', value: string) => {
      requireElement((element) => element.props.id === `${field}-time`).props.onChange!({ target: { value } })
    },
    submit: () => requireElement((element) => element.type === 'form').props.onSubmit!({ preventDefault() {} }),
    explain: () => requireElement((element) => element.type === 'button' && element.props.type === 'button'),
    confirmed: text(find(tree, (element) => element.props.role === 'status')),
    error: text(find(tree, (element) => element.props.role === 'alert')),
    explanation: text(find(tree, (element) => element.type === 'section'
      && element.props['aria-live'] === 'polite' && element.props.role !== 'status')),
  }
}

function check(start = '15:00', end = '16:00') {
  screen().change('start', start)
  screen().change('end', end)
  screen().submit()
}

function requestExplanation() {
  const button = screen().explain()
  expect(button.props.disabled).toBe(false)
  button.props.onClick!()
}

beforeEach(() => {
  hooks.slots = []
  hooks.cursor = 0
  vi.useFakeTimers()
})
afterEach(() => vi.useRealTimers())

describe('F01 — explanation cancellation in App production handlers', () => {
  it.each(['start', 'end'] as const)('discards explanation A after the %s input changes and B is submitted', (field) => {
    check()
    requestExplanation()
    screen().change(field, field === 'start' ? '15:30' : '17:01')
    screen().submit()
    vi.advanceTimersByTime(300)
    expect(screen().confirmed).toContain(field === 'start' ? '15:30' : '17:01')
    expect(screen().explanation).toBe('')
    expect(screen().explain().props.disabled).toBe(false)
  })

  it.each([
    ['start', 'abc', 'Start time'],
    ['end', '', 'End time'],
  ] as const)('cancels pending work across invalid %s input and allows immediate recovery', (field, value, error) => {
    check()
    requestExplanation()
    screen().change(field, value)
    screen().submit()
    expect(screen().error).toContain(error)
    expect(screen().confirmed).toBe('')
    expect(screen().explanation).toBe('')
    check('15:00', '17:01')
    requestExplanation()
    vi.advanceTimersByTime(300)
    expect(screen().explanation).toContain('unavailable from 15:00 to 17:01')
    expect(screen().explain().props.disabled).toBe(false)
  })

  it('invalidates pending work on resubmission even without editing inputs', () => {
    check()
    requestExplanation()
    screen().submit()
    expect(screen().explain().props.disabled).toBe(false)
    vi.advanceTimersByTime(300)
    expect(screen().explanation).toBe('')
  })

  it('does not let an older callback clear loading or overwrite a newer explanation', () => {
    check()
    requestExplanation()
    vi.advanceTimersByTime(100)
    screen().change('end', '17:01')
    screen().submit()
    requestExplanation()
    vi.advanceTimersByTime(200) // Only A's original callback is due.
    expect(screen().explain().props.disabled).toBe(true)
    expect(screen().explanation).toContain('Generating explanation')
    expect(screen().explanation).not.toContain('available from 15:00 to 16:00')
    vi.advanceTimersByTime(100)
    expect(screen().explain().props.disabled).toBe(false)
    expect(screen().explanation).toContain('unavailable from 15:00 to 17:01')
  })

  it('still generates a normal explanation after the existing delay', () => {
    check()
    requestExplanation()
    vi.advanceTimersByTime(299)
    expect(screen().explain().props.disabled).toBe(true)
    vi.advanceTimersByTime(1)
    expect(screen().explanation).toContain('Science 110 is available from 15:00 to 16:00.')
    expect(screen().explain().props.disabled).toBe(false)
  })
})
