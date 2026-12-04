import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

beforeEach(() => {
  localStorage.clear()
})
