const express = require('express')
const cors = require('cors')
const { v4: uuidv4 } = require('uuid')

const app = express()
const PORT = 5000

// Middleware
app.use(cors())
app.use(express.json())

// In-memory database
const db = {
  users: [
    { id: '1', name: 'John Doe', email: 'john@example.com', password: 'password123' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', password: 'password123' }
  ],
  events: [
    { id: '1', title: 'Web Development Workshop', date: 'Feb 15, 2026', location: 'New York', attendees: 245 },
    { id: '2', title: 'React Masterclass', date: 'Feb 20, 2026', location: 'San Francisco', attendees: 189 },
    { id: '3', title: 'UX Design Summit', date: 'Mar 5, 2026', location: 'Boston', attendees: 412 },
    { id: '4', title: 'AI & Machine Learning', date: 'Mar 10, 2026', location: 'Chicago', attendees: 356 }
  ],
  bookings: []
}

// ===== Auth Routes =====

// Sign Up
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body

  // Validate input
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' })
  }

  // Check if email already exists
  const existingUser = db.users.find(u => u.email === email)
  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' })
  }

  // Create new user
  const newUser = {
    id: uuidv4(),
    name,
    email,
    password // In production, hash this!
  }

  db.users.push(newUser)

  res.status(201).json({
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    message: 'Account created successfully'
  })
})

// Sign In
app.post('/api/auth/signin', (req, res) => {
  const { email, password } = req.body

  // Validate input
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  // Find user
  const user = db.users.find(u => u.email === email && u.password === password)
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    message: 'Signed in successfully'
  })
})

// ===== Event Routes =====

// Get all events
app.get('/api/events', (req, res) => {
  res.json(db.events)
})

// Get single event
app.get('/api/events/:id', (req, res) => {
  const event = db.events.find(e => e.id === req.params.id)
  if (!event) {
    return res.status(404).json({ error: 'Event not found' })
  }
  res.json(event)
})

// ===== Booking Routes =====

// Book event
app.post('/api/bookings', (req, res) => {
  const { userId, eventId } = req.body

  // Validate input
  if (!userId || !eventId) {
    return res.status(400).json({ error: 'User ID and Event ID are required' })
  }

  // Check if user exists
  const user = db.users.find(u => u.id === userId)
  if (!user) {
    return res.status(404).json({ error: 'User not found' })
  }

  // Check if event exists
  const event = db.events.find(e => e.id === eventId)
  if (!event) {
    return res.status(404).json({ error: 'Event not found' })
  }

  // Check if already booked
  const existingBooking = db.bookings.find(b => b.userId === userId && b.eventId === eventId)
  if (existingBooking) {
    return res.status(400).json({ error: 'Already booked this event' })
  }

  // Create booking
  const newBooking = {
    id: uuidv4(),
    userId,
    eventId,
    eventTitle: event.title,
    bookedAt: new Date().toISOString()
  }

  db.bookings.push(newBooking)

  res.status(201).json({
    ...newBooking,
    message: 'Event booked successfully'
  })
})

// Get user bookings
app.get('/api/bookings/:userId', (req, res) => {
  const userBookings = db.bookings.filter(b => b.userId === req.params.userId)
  res.json(userBookings)
})

// Cancel booking
app.delete('/api/bookings/:bookingId', (req, res) => {
  const bookingIndex = db.bookings.findIndex(b => b.id === req.params.bookingId)
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Booking not found' })
  }

  const deletedBooking = db.bookings.splice(bookingIndex, 1)
  res.json({
    message: 'Booking cancelled',
    booking: deletedBooking[0]
  })
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running' })
})

// Start server
app.listen(PORT, () => {
  console.log(`\n🎉 EventHub Backend running on http://localhost:${PORT}`)
  console.log(`\nAvailable endpoints:`)
  console.log(`  POST /api/auth/signup`)
  console.log(`  POST /api/auth/signin`)
  console.log(`  GET  /api/events`)
  console.log(`  GET  /api/events/:id`)
  console.log(`  POST /api/bookings`)
  console.log(`  GET  /api/bookings/:userId`)
  console.log(`  DELETE /api/bookings/:bookingId`)
})
