import { type ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        跳转到主要内容
      </a>
      <header role="banner">
        <nav aria-label="主导航">
          <span className="logo">无障碍听题助手</span>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer role="contentinfo">
        <p>无障碍听题助手 - 帮助视力障碍学生独立完成练习</p>
      </footer>
    </div>
  )
}
