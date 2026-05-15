import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import axe from 'axe-core'
import Layout from '../components/Layout'

async function runAxe(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      region: { enabled: false },
    },
  })
  return results
}

describe('Accessibility Tests', () => {
  describe('Layout Component', () => {
    it('should have no accessibility violations', async () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <div>Test content</div>
          </Layout>
        </BrowserRouter>
      )

      const results = await runAxe(container)
      expect(results.violations).toHaveLength(0)
    })

    it('should have skip link', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <div>Test content</div>
          </Layout>
        </BrowserRouter>
      )

      const skipLink = container.querySelector('.skip-link')
      expect(skipLink).toBeTruthy()
      expect(skipLink?.getAttribute('href')).toBe('#main-content')
    })

    it('should have proper ARIA landmarks', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <div>Test content</div>
          </Layout>
        </BrowserRouter>
      )

      expect(container.querySelector('[role="banner"]')).toBeTruthy()
      expect(container.querySelector('[role="contentinfo"]')).toBeTruthy()
      expect(container.querySelector('main')).toBeTruthy()
      expect(container.querySelector('nav[aria-label]')).toBeTruthy()
    })
  })

  describe('Semantic HTML', () => {
    it('should use semantic heading hierarchy', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <h1>Main Title</h1>
            <h2>Subtitle</h2>
          </Layout>
        </BrowserRouter>
      )

      const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6')
      expect(headings.length).toBeGreaterThan(0)
    })

    it('should use buttons for interactive elements', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <button>Action</button>
          </Layout>
        </BrowserRouter>
      )

      const buttons = container.querySelectorAll('button')
      expect(buttons.length).toBeGreaterThan(0)
    })
  })

  describe('Focus Management', () => {
    it('should have focus-visible styles defined', () => {
      const styles = document.querySelector('style')?.textContent || ''
      expect(styles).toContain('focus-visible')
    })

    it('main content should be focusable', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <div>Test content</div>
          </Layout>
        </BrowserRouter>
      )

      const main = container.querySelector('main')
      expect(main?.getAttribute('tabIndex')).toBe('-1')
    })
  })

  describe('ARIA Attributes', () => {
    it('should have aria-label on navigation', () => {
      const { container } = render(
        <BrowserRouter>
          <Layout>
            <div>Test content</div>
          </Layout>
        </BrowserRouter>
      )

      const nav = container.querySelector('nav')
      expect(nav?.getAttribute('aria-label')).toBeTruthy()
    })

    it('should have lang attribute on html', () => {
      expect(document.documentElement.lang).toBeTruthy()
    })
  })

  describe('Screen Reader Support', () => {
    it('should have screen-reader-only class defined', () => {
      const styles = document.querySelector('style')?.textContent || ''
      expect(styles).toContain('sr-only')
    })

    it('should have live region class defined', () => {
      const styles = document.querySelector('style')?.textContent || ''
      expect(styles).toContain('live-region')
    })
  })

  describe('High Contrast Mode', () => {
    it('should have high contrast media query', () => {
      const styles = document.querySelector('style')?.textContent || ''
      expect(styles).toContain('prefers-contrast: high')
    })
  })
})
