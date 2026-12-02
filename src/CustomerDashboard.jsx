

import './CustomerDashboard.css'

function CustomerDashboard({ newShipments = [] }) {
  const sampleShipments = [
    {
      id: 'DK123456789IN',
      destination: 'Chandigarh',
      date: '02 December 2026',
      status: 'In Transit',
      progress: 65,
    },
    {
      id: 'DK987654321IN',
      destination: 'New Delhi',
      date: '05 December 2026',
      status: 'Picked Up',
      progress: 35,
    },
    {
      id: 'DK456789123IN',
      destination: 'Amritsar',
      date: '28 November 2026',
      status: 'Delivered',
      progress: 100,
    },
  ]

  const shipments = [
  ...newShipments.map((shipment) => ({
    id: shipment.trackingId,
    destination: shipment.receiverAddress,
    date: 'To be confirmed',
    status: shipment.status || 'Order Placed',
    progress:
      shipment.status === 'Delivered' ? 100 :
      shipment.status === 'In Transit' ? 65 :
      shipment.status === 'Picked Up' ? 35 : 10,
  })),
  ...sampleShipments,
]
  const totalShipments = shipments.length
  const inTransit = shipments.filter(
    shipment => shipment.status === 'In Transit'
  ).length
  const delivered = shipments.filter(
    shipment => shipment.status === 'Delivered'
  ).length
  const pending = shipments.filter(
    shipment => shipment.status === 'Order Placed' ||
                shipment.status === 'Picked Up'
  ).length

  return (
    <div className="customer-dashboard" id="customer-dashboard">
      <aside className="dashboard-sidebar">
        <h2>DakTrack</h2>
        <p className="sidebar-label">CUSTOMER MENU</p>

        <a href="#dashboard" className="sidebar-link active">
          <span>▦</span> Dashboard
        </a>
        <a href="#my-shipments" className="sidebar-link">
          <span>📦</span> My Shipments
        </a>
        <a href="#profile" className="sidebar-link">
          <span>👤</span> My Profile
        </a>
        <a href="#help" className="sidebar-link">
          <span>💬</span> Help & Support
        </a>

        <a href="#home" className="back-home">← Back to Home</a>
      </aside>

      <main className="dashboard-main" id="dashboard">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-welcome">CUSTOMER PORTAL</p>
            <h1>Welcome Back!</h1>
            <p>Here's an overview of your shipments.</p>
          </div>
          <div className="customer-avatar">S</div>
        </header>

        <section className="dashboard-stats">
          <article className="dashboard-stat">
            <span>Total Shipments</span>
            <h2>{totalShipments.toString().padStart(2, '0')}</h2>
            <p>All your parcels</p>
          </article>

          <article className="dashboard-stat">
            <span>In Transit</span>
            <h2>{inTransit.toString().padStart(2, '0')}</h2>
            <p>Currently on the way</p>
          </article>

          <article className="dashboard-stat">
            <span>Delivered</span>
            <h2>{delivered.toString().padStart(2, '0')}</h2>
            <p>Successfully delivered</p>
          </article>

          <article className="dashboard-stat">
            <span>Pending</span>
            <h2>{pending.toString().padStart(2, '0')}</h2>
            <p>Awaiting delivery</p>
          </article>
        </section>

        <section className="shipment-panel" id="my-shipments">
          <div className="panel-heading">
            <div>
              <h2>My Shipments</h2>
              <p>Track and manage your recent parcels.</p>
            </div>
            <a href="#tracking">Track a Parcel →</a>
          </div>

          <div className="shipment-table-wrapper">
            <table className="shipment-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Destination</th>
                  <th>Expected Date</th>
                  <th>Status</th>
                  <th>Progress</th>
                </tr>
              </thead>

              <tbody>
                {shipments.map((shipment) => (
                  <tr key={shipment.id}>
                    <td>{shipment.id}</td>
                    <td>{shipment.destination}</td>
                    <td>{shipment.date}</td>
                    <td>
                      <span className={`shipment-status ${shipment.status.toLowerCase().replace(' ', '-')}`}>
                        {shipment.status}
                      </span>
                    </td>
                    <td>
                      <div className="progress-container">
                        <div
                          className="progress-bar"
                          style={{ width: `${shipment.progress}%` }}
                        ></div>
                      </div>
                      <small>{shipment.progress}%</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-notice">
          <h3>Shipment Updates</h3>
          {newShipments.length > 0 ? (
            <p>📦 Your latest shipment {newShipments[0].trackingId} has been booked successfully.</p>
          ) : (
            <p>📦 Your parcel DK123456789IN is currently in transit.</p>
          )}
          <p>🚚 Your next delivery update will appear here.</p>
        </section>
      </main>
    </div>
  )
}

export default CustomerDashboard
