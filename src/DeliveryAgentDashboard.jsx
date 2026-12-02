
import { useEffect, useState } from 'react'
import './DeliveryAgentDashboard.css'

function DeliveryAgentDashboard({ newShipments = [], onStatusChange }) {
  const [deliveries, setDeliveries] = useState([
    {
      id: 'DK123456789IN',
      customer: 'Rahul Sharma',
      address: 'Sector 17, Chandigarh',
      date: '02 Dec 2026',
      status: 'In Transit',
      agent: 'Aman'
    },
    {
      id: 'DK987654321IN',
      customer: 'Priya Verma',
      address: 'Connaught Place, New Delhi',
      date: '05 Dec 2026',
      status: 'Picked Up',
      agent: 'Rohit'
    },
    {
      id: 'DK789123456IN',
      customer: 'Arjun Singh',
      address: 'Model Town, Jalandhar',
      date: '04 Dec 2026',
      status: 'Order Placed',
      agent: 'Khobaib'
    }
  ])

   useEffect(() => {
  setDeliveries(previousDeliveries => {
    const updatedDeliveries = previousDeliveries.map(delivery => {
      const matchingShipment = newShipments.find(
        shipment => shipment.trackingId === delivery.id
      )

      return matchingShipment
  ? {
      ...delivery,
      customer: matchingShipment.receiverName || delivery.customer,
      address: matchingShipment.receiverAddress || delivery.address,
      status: matchingShipment.status || delivery.status,
      agent: matchingShipment.agent || delivery.agent
    }
  : delivery
    })

    const existingIds = new Set(
      updatedDeliveries.map(delivery => delivery.id)
    )

    const newDeliveries = newShipments
      .filter(shipment => !existingIds.has(shipment.trackingId))
      .map(shipment => ({
        id: shipment.trackingId,
        customer: shipment.receiverName,
        address: shipment.receiverAddress,
        date: 'To be confirmed',
        status: shipment.status || 'Order Placed',
        agent: shipment.agent || 'Not Assigned'
      }))

    return [...newDeliveries, ...updatedDeliveries]
  })
}, [newShipments])

  const updateDelivery = (id, newStatus) => {
  setDeliveries(previousDeliveries =>
    previousDeliveries.map(delivery =>
      delivery.id === id
        ? { ...delivery, status: newStatus }
        : delivery
    )
  )

  if (onStatusChange) {
    onStatusChange(id, newStatus)
  }
}

  const completed = deliveries.filter(
    delivery => delivery.status === 'Delivered'
  ).length

  const active = deliveries.filter(
    delivery => delivery.status !== 'Delivered'
  ).length

  return (
    <div className="agent-dashboard">
      <aside className="agent-sidebar">
        <h2>DakTrack</h2>
        <p className="agent-label">DELIVERY PANEL</p>

        <a href="#agent-overview" className="agent-active">Dashboard</a>
        <a href="#agent-deliveries">My Deliveries</a>
        <a href="#agent-profile">My Profile</a>
        <a href="#agent-support">Help & Support</a>
        <a href="#home">Back to Home</a>
      </aside>

      <main className="agent-main" id="agent-overview">
        <header className="agent-header">
          <div>
            <h1>Delivery Agent Dashboard</h1>
            <p>Manage your assigned deliveries and update shipment status.</p>
          </div>

          <div className="agent-profile">
            <span>Aman</span>
            <div className="agent-avatar">A</div>
          </div>
        </header>

        <section className="agent-stats">
          <div className="agent-stat-card">
            <p>Assigned Deliveries</p>
            <h2>{deliveries.length.toString().padStart(2, '0')}</h2>
          </div>

          <div className="agent-stat-card">
            <p>Active Deliveries</p>
            <h2>{active.toString().padStart(2, '0')}</h2>
          </div>

          <div className="agent-stat-card">
            <p>Completed Deliveries</p>
            <h2>{completed.toString().padStart(2, '0')}</h2>
          </div>
        </section>

        <section className="agent-deliveries" id="agent-deliveries">
          <div className="agent-section-heading">
            <div>
              <h2>My Assigned Deliveries</h2>
              <p>View and update your delivery tasks.</p>
            </div>
            <span>{deliveries.length} Tasks</span>
          </div>

          <div className="agent-table-wrapper">
            <table className="agent-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Customer</th>
                  <th>Delivery Address</th>
                  <th>Expected Date</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {deliveries.filter(delivery => delivery.agent === 'Aman').map(delivery => (
                  <tr key={delivery.id}>
                    <td>{delivery.id}</td>
                    <td>{delivery.customer}</td>
                    <td>{delivery.address}</td>
                    <td>{delivery.date}</td>
                    <td>
                      <select
                        value={delivery.status}
                        onChange={event =>
                          updateDelivery(delivery.id, event.target.value)
                        }
                      >
                        <option>Order Placed</option>
                        <option>Picked Up</option>
                        <option>In Transit</option>
                        <option>Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="agent-notice">
          <h3>Delivery Instructions</h3>
          <p>
            Keep shipment details updated after every delivery stage.
            Confirm the Delivered status only after successfully handing
            over the parcel to the customer.
          </p>
        </section>
      </main>
    </div>
  )
}

export default DeliveryAgentDashboard
