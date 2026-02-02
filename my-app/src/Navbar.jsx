import React, { useState } from 'react'

export default function Navbar({ onSignIn, onSignUp, onHome, onBrowse, onBookings, onContact, isLoggedIn, user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleLogoClick = () => {
    onHome()
    setIsOpen(false)
  }

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo" onClick={handleLogoClick} style={{ cursor: 'pointer' }}>
          <span className="logo-icon">🎉</span>
          EventHub
        </div>
        <div className={`hamburger ${isOpen ? 'active' : ''}`} onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
        <ul className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <li><a href="#home" className="nav-link" onClick={() => { onHome(); setIsOpen(false) }}>Home</a></li>
          <li><a href="#browse" className="nav-link" onClick={() => { onBrowse(); setIsOpen(false) }}>Browse Events</a></li>
          <li><a href="#bookings" className="nav-link" onClick={() => { onBookings(); setIsOpen(false) }}>My Bookings</a></li>
          <li><a href="#contact" className="nav-link" onClick={() => { onContact(); setIsOpen(false) }}>Contact</a></li>
        </ul>
        <div className="nav-buttons">
          {!isLoggedIn ? (
            <>
              <button className="nav-btn-secondary" onClick={() => { onSignIn(); setIsOpen(false) }}>Sign In</button>
              <button className="nav-btn" onClick={() => { onSignUp(); setIsOpen(false) }}>Sign Up</button>
            </>
          ) : (
            <>
              <span className="user-name">{user.name || user.email}</span>
              <button className="nav-btn-logout" onClick={() => { onLogout(); onHome(); setIsOpen(false) }}>Logout</button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
