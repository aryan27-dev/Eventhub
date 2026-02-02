import React, { useState, useEffect } from 'react'
import Navbar from './Navbar'
import SignIn from './SignIn'
import SignUp from './SignUp'

export default function App() {
  const [page, setPage] = useState('home')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState(null)
  const [events, setEvents] = useState([])
  const [userBookings, setUserBookings] = useState([])
  const [loading, setLoading] = useState(false)
  const [animationKey, setAnimationKey] = useState(0)

  // Fetch events on component mount
  useEffect(() => {
    fetchEvents()
  }, [])

  // Fetch user bookings when logged in
  useEffect(() => {
    if (isLoggedIn && user?.id) {
      fetchUserBookings(user.id)
    }
  }, [isLoggedIn, user])

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/events')
      const data = await response.json()
      setEvents(data)
    } catch (err) {
      console.error('Failed to fetch events:', err)
    }
  }

  const fetchUserBookings = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/bookings/${userId}`)
      const data = await response.json()
      setUserBookings(data)
    } catch (err) {
      console.error('Failed to fetch bookings:', err)
    }
  }

  const handleSignIn = (email, userId) => {
    setIsLoggedIn(true)
    setUser({ email, id: userId })
    setPage('home')
    setAnimationKey(prev => prev + 1)
  }

  const handleSignUp = (name, email, userId) => {
    setIsLoggedIn(true)
    setUser({ name, email, id: userId })
    setPage('home')
    setAnimationKey(prev => prev + 1)
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setUser(null)
    setUserBookings([])
  }

  const handleNavClick = (section) => {
    setAnimationKey(prev => prev + 1)
    if (!isLoggedIn && section !== 'home') {
      setPage('signin')
    } else {
      setPage(section)
    }
  }

  const handleBookEvent = async (eventId) => {
    if (!isLoggedIn) {
      setPage('signin')
      setAnimationKey(prev => prev + 1)
      return
    }

    setLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, eventId })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.error || 'Booking failed')
        return
      }

      alert('Event booked successfully!')
      fetchUserBookings(user.id)
    } catch (err) {
      alert('Failed to book event')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <Navbar 
        onSignIn={() => setPage('signin')} 
        onSignUp={() => setPage('signup')} 
        onHome={() => setPage('home')}
        onBrowse={() => handleNavClick('browse')}
        onBookings={() => handleNavClick('bookings')}
        onContact={() => handleNavClick('contact')}
        isLoggedIn={isLoggedIn}
        user={user}
        onLogout={handleLogout}
      />

      {page === 'home' && (
        <div key="home">
          {/* Hero Section */}
          <section className="hero">
            <div className="hero-content">
              <h1>Discover Amazing Events</h1>
              <p>Find and book the best events in your city</p>
              <button className="cta-btn" onClick={() => handleNavClick('browse')}>Explore Events</button>
            </div>
          </section>

          {/* Featured Events */}
          <section className="events-section">
            <h2>Featured Events</h2>
            <div className="events-grid">
              {events.map(event => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <h3>{event.title}</h3>
                  </div>
                  <div className="event-details">
                    <p><strong>📅 Date:</strong> {event.date}</p>
                    <p><strong>📍 Location:</strong> {event.location}</p>
                    <p><strong>👥 Attendees:</strong> {event.attendees}</p>
                  </div>
                  <button className="book-btn" onClick={() => handleBookEvent(event.id)} disabled={loading}>
                    {loading ? 'Booking...' : 'Book Now'}
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="footer">
            <p>&copy; 2026 EventHub. All rights reserved.</p>
          </footer>
        </div>
      )}

      {page === 'browse' && isLoggedIn && (
        <div key="browse">
          <section className="events-section">
            <h2>Browse Events</h2>
            <div className="events-grid">
              {events.map(event => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <h3>{event.title}</h3>
                  </div>
                  <div className="event-details">
                    <p><strong>📅 Date:</strong> {event.date}</p>
                    <p><strong>📍 Location:</strong> {event.location}</p>
                    <p><strong>👥 Attendees:</strong> {event.attendees}</p>
                  </div>
                  <button className="book-btn" onClick={() => handleBookEvent(event.id)} disabled={loading}>
                    {loading ? 'Booking...' : 'Book Now'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {page === 'bookings' && isLoggedIn && (
        <div key="bookings">
          <section className="events-section">
            <h2>My Bookings</h2>
            {userBookings.length === 0 ? (
              <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#666' }}>No bookings yet</p>
            ) : (
              <div className="events-grid">
                {userBookings.map(booking => (
                  <div key={booking.id} className="event-card">
                    <div className="event-header">
                      <h3>{booking.eventTitle}</h3>
                    </div>
                    <div className="event-details">
                      <p><strong>Booked on:</strong> {new Date(booking.bookedAt).toLocaleDateString()}</p>
                    </div>
                    <button className="book-btn" style={{ background: '#666' }}>Booked ✓</button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {page === 'signin' && <SignIn key={`signin-${animationKey}`} onBack={() => { setPage('home'); setAnimationKey(prev => prev + 1); }} onSignIn={handleSignIn} />}
      {page === 'signup' && <SignUp key={`signup-${animationKey}`} onBack={() => { setPage('home'); setAnimationKey(prev => prev + 1); }} onSignUp={handleSignUp} onNavigateToSignIn={() => { setPage('signin'); setAnimationKey(prev => prev + 1); }} />}
    </div>
  )
}
