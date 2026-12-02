
import { useEffect, useState } from 'react'
import './App.css'
import CustomerDashboard from './CustomerDashboard'
import AdminDashboard from './AdminDashboard'
import DeliveryAgentDashboard from './DeliveryAgentDashboard'
import CreateShipment from './CreateShipment'
import Login from './login'
import Register from './register'
import ForgotPassword from './ForgotPassword'

function App() {
  const [trackingId, setTrackingId] = useState('')
  const [authPage, setAuthPage] = useState('')
const [loggedInUser, setLoggedInUser] = useState(() => {
  const savedUser = localStorage.getItem('daktrackUser')
  return savedUser ? JSON.parse(savedUser) : null
})
const [trackingResult, setTrackingResult] = useState(null)

 const [newShipments, setNewShipments] = useState(() => {
   const savedShipments = localStorage.getItem('daktrackShipments')
  return savedShipments ? JSON.parse(savedShipments) : []
})
useEffect(() => {
  localStorage.setItem(
    'daktrackShipments',
    JSON.stringify(newShipments)
  )
}, [newShipments])

function handleStatusChange(trackingId, newStatus) {
  setNewShipments(previous =>
    previous.map(shipment =>
      shipment.trackingId === trackingId
        ? {
            ...shipment,
            status: newStatus,
            statusHistory: [
              ...(shipment.statusHistory || []),
              {
                status: newStatus,
                timestamp: new Date().toLocaleString()
              }
            ]
          }
        : shipment
    )
  )
}

function handleAgentAssign(trackingId, newAgent) {
  setNewShipments(previous =>
    previous.map(shipment =>
      shipment.trackingId === trackingId
        ? { ...shipment, agent: newAgent }
        : shipment
    )
  )
}

function handleBookingCreated(booking) {
  const bookingWithHistory = {
    ...booking,
    status: 'Order Placed',
    statusHistory: [
      {
        status: 'Order Placed',
        timestamp: new Date().toLocaleString()
      }
    ]
  }

  setNewShipments(previous => [bookingWithHistory, ...previous])
}

function handleShipmentUpdate(trackingId, updatedDetails) {
  setNewShipments(previous =>
    previous.map(shipment =>
      shipment.trackingId === trackingId
        ? { ...shipment, ...updatedDetails }
        : shipment
    )
  )
}

  const sampleShipment = {
    id: 'DK123456789IN',
    status: 'In Transit',
    origin: 'New Delhi',
    destination: 'Chandigarh',
    estimatedDate: '02 December 2026',
    steps: ['Order Placed', 'Picked Up', 'In Transit', 'Delivered'],
    completed: 2,
    statusHistory: [
  {
    status: 'Order Placed',
    timestamp: '29 November 2026, 09:15 AM'
  },
  {
    status: 'Picked Up',
    timestamp: '29 November 2026, 11:30 AM'
  },
  {
    status: 'In Transit',
    timestamp: '29 November 2026, 02:45 PM'
  }
],
  }

  
function handleTrack(event) {
  event.preventDefault()

  const enteredId = trackingId.trim().toUpperCase()

  if (!enteredId) return

  // Check the existing demo shipment
  if (enteredId === sampleShipment.id) {
    setTrackingResult(sampleShipment)
    return
  }

  // Search for a customer-created shipment
  const matchingShipment = newShipments.find(
    shipment => shipment.trackingId.toUpperCase() === enteredId
  )

  if (matchingShipment) {
    const steps = [
      'Order Placed',
      'Picked Up',
      'In Transit',
      'Delivered'
    ]

    const currentStatus = matchingShipment.status || 'Order Placed'

    setTrackingResult({
  id: matchingShipment.trackingId,
  status: currentStatus,
  statusHistory: matchingShipment.statusHistory || [],
  origin: matchingShipment.senderAddress,
  destination: matchingShipment.receiverAddress,
  estimatedDate: matchingShipment.estimatedDate || 'To be confirmed',
  steps,
  completed: steps.indexOf(currentStatus)
})
} else {
  setTrackingResult('not-found')
}
}

  return (
    <div className="app">
            {authPage === 'login' && (
        <Login
          onLoginSuccess={(user) => {
            setLoggedInUser(user)
            setAuthPage('')
          }}
          onGoToRegister={() => setAuthPage('register')}
          onBack={() => setAuthPage('')}
          onForgotPassword={() => setAuthPage('forgot')}
        />
      )}

      {authPage === 'register' && (
        <Register
          onRegistered={() => setAuthPage('login')}
          onBack={() => setAuthPage('')}
          onGoToLogin={() => setAuthPage('login')}
        />
      )}

      {authPage === 'forgot' && (
        <ForgotPassword
          onBackToLogin={() => setAuthPage('login')}
        />
      )}

    
            {!authPage && (
        <>
          <header className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">D</span>
          <span>DakTrack</span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#tracking">Track Parcel</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <a href="#customer-dashboard">Dashboard</a>
        </nav>

        <div className="nav-buttons">
  <button
    className="login-button"
    onClick={() => setAuthPage('login')}
  >
    Login
  </button>

  <button
    className="signup-button"
    onClick={() => setAuthPage('register')}
  >
    Get Started
  </button>
</div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="tag">SMART DELIVERY MANAGEMENT</span>

            <h1>
              Every Parcel.
              <br />
              <span>Every Step.</span>
              <br />
              Tracked.
            </h1>

            <p>
              A smarter way to track shipments, manage orders and stay
              connected with every delivery. Your parcel journey,
              made transparent with DakTrack.
            </p>

            <div className="hero-actions">
              <a href="#tracking" className="primary-button">
                Track Your Parcel →
              </a>
              <a href="#services" className="outline-button">
                Explore Services
              </a>
            </div>

            <div className="stats">
              <div>
                <h3>24/7</h3>
                <span>Tracking Access</span>
              </div>
              <div>
                <h3>Real-time</h3>
                <span>Status Updates</span>
              </div>
              <div>
                <h3>Secure</h3>
                <span>Shipment Records</span>
              </div>
            </div>
          </div>

          <div className="hero-art">
            <div className="parcel-circle">
              <div className="parcel-box">📦</div>
              <span className="floating-status status-top">
                ✓ Order Picked Up
              </span>
              <span className="floating-status status-bottom">
                🚚 On the Way
              </span>
              <div className="route-dot dot-one"></div>
              <div className="route-dot dot-two"></div>
              <div className="route-dot dot-three"></div>
            </div>
          </div>
        </section>

        <section className="tracking-section" id="tracking">
          <div className="section-heading">
            <span className="tag">SHIPMENT TRACKING</span>
            <h2>Where is your parcel?</h2>
            <p>Enter your tracking ID to check your shipment journey.</p>
          </div>

          <form className="tracking-form" onSubmit={handleTrack}>
            <span className="search-symbol">⌕</span>
            <input
              type="text"
              value={trackingId}
              onChange={(event) => {
                setTrackingId(event.target.value)
                setTrackingResult(null)
              }}
              placeholder="Enter tracking ID (e.g. DK123456789IN)"
              aria-label="Tracking ID"
            />
            <button type="submit">Track Now →</button>
          </form>

          <p className="demo-hint">
            Demo tracking ID: <strong>DK123456789IN</strong>
          </p>

          {trackingResult && (
            <div className="tracking-result">
              {trackingResult === 'not-found' ? (
                <p>
                  No sample shipment found. Please check your tracking ID.
                </p>
              ) : (
                <>
                  <div className="result-header">
                    <div>
                      <span className="result-label">TRACKING NUMBER</span>
                      <h3>{trackingResult.id}</h3>
                    </div>
                    <span className="status-badge">
                      {trackingResult.status}
                    </span>
                  </div>

                  <div className="route-info">
                    <div>
                      <span>FROM</span>
                      <h3>{trackingResult.origin}</h3>
                    </div>
                    <div className="route-arrow">→</div>
                    <div>
                      <span>TO</span>
                      <h3>{trackingResult.destination}</h3>
                    </div>
                  </div>

                  <p>
                    Estimated Delivery: <strong>{trackingResult.estimatedDate}</strong>
                  </p>

                  <div className="timeline">
                    {trackingResult.steps.map((step, index) => {
  const historyEntry = trackingResult.statusHistory?.find(
    entry => entry.status === step
  )

  return (
    
    <div
      className={`timeline-step ${
        index < trackingResult.completed
  ? 'completed'
  : index === trackingResult.completed
    ? 'current'
    : ''
      }`}
      key={step}
    >
      <span className="timeline-dot">
        {index <= trackingResult.completed ? '✓' : ''}
      </span>

      <div className="timeline-info">
        <span>{step}</span>

        <small>
          {historyEntry
            ? historyEntry.timestamp
            : index <= trackingResult.completed
              ? 'Time not recorded'
              : 'Awaiting update'}
        </small>
      </div>
    </div>
    )
})}
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <span className="tag">OUR SERVICES</span>
            <h2>Everything you need, in one place.</h2>
            <p>Simple and organised tools for delivery management.</p>
          </div>

          <div className="service-grid">
            <article className="service-card">
              <div className="service-icon">📍</div>
              <h3>Parcel Tracking</h3>
              <p>Track your shipments and follow every delivery update.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">📦</div>
              <h3>Order Management</h3>
              <p>View and manage your parcel and shipment details.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">🧾</div>
              <h3>Digital Receipts</h3>
              <p>Access your shipment receipts and delivery records.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">💬</div>
              <h3>Customer Support</h3>
              <p>Find assistance for your delivery-related questions.</p>
            </article>
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <span className="tag">ABOUT DAKTRACK</span>
            <h2>Making every delivery more transparent.</h2>
          </div>
          <p>
            DakTrack is a web-based delivery tracking and order
            management platform that connects customers, delivery
            agents and administrators through one organised system.
          </p>
        </section>
        <CreateShipment onBookingCreated={handleBookingCreated} />
      </main>
      <CustomerDashboard newShipments={newShipments} />
      <AdminDashboard
  newShipments={newShipments}
  onStatusChange={handleStatusChange}
  onShipmentUpdate={handleShipmentUpdate}
  onAgentAssign={handleAgentAssign}
/>
      <DeliveryAgentDashboard
  newShipments={newShipments}
  onStatusChange={handleStatusChange}
  onShipmentUpdate={handleShipmentUpdate}
/>
      <footer className="footer" id="contact">
        <a href="#home" className="logo">
          <span className="logo-icon">D</span>
          <span>DakTrack</span>
        </a>
        <p>Smarter deliveries. Better tracking. Greater transparency.</p>
        <p>© 2026 DakTrack. All rights reserved.</p>
            </footer>
        </>
      )}
    </div>
  )
}

export default App

