import { useState } from 'react'
import './Navigation.css'

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setIsMenuOpen(false)
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>Production Dashboard</h1>
        </div>
        
        <button
          className="navbar-toggle"
          aria-label="Toggle menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span className={isMenuOpen ? 'open' : ''}></span>
          <span className={isMenuOpen ? 'open' : ''}></span>
          <span className={isMenuOpen ? 'open' : ''}></span>
        </button>

        <ul className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <li>
            <button
              className="navbar-link"
              onClick={() => scrollToSection('entry-form')}
            >
              Entry Form
            </button>
          </li>
          <li>
            <button
              className="navbar-link"
              onClick={() => scrollToSection('reports')}
            >
              Reports
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}

