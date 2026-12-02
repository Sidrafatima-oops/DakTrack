
import { useEffect, useState } from 'react'
import './AdminDashboard.css'

function AdminDashboard({
  newShipments = [],
  onStatusChange,
  onShipmentUpdate,
  onAgentAssign
}) {

  const [orders, setOrders] = useState([
    {
      id: 'DK123456789IN',
      customer: 'Rahul Sharma',
      destination: 'Chandigarh',
      date: '02 Dec 2026',
      status: 'In Transit',
      agent: 'Aman'
    },
    {
      id: 'DK987654321IN',
      customer: 'Priya Verma',
      destination: 'New Delhi',
      date: '05 Dec 2026',
      status: 'Picked Up',
      agent: 'Rohit'
    },
    {
      id: 'DK456789123IN',
      customer: 'Ayesha Khan',
      destination: 'Amritsar',
      date: '28 Nov 2026',
      status: 'Delivered',
      agent: 'Karan'
    },
    {
      id: 'DK789123456IN',
      customer: 'Arjun Singh',
      destination: 'Jalandhar',
      date: '04 Dec 2026',
      status: 'Order Placed',
      agent: 'Not Assigned'
    }
  ])
    const [editingOrder, setEditingOrder] = useState(null)

  const [editForm, setEditForm] = useState({
    customer: '',
    destination: ''
  })
  const [searchTerm, setSearchTerm] = useState('')
const [statusFilter, setStatusFilter] = useState('All')

    useEffect(() => {
    setOrders(previous => {
      const existingIds = new Set(previous.map(order => order.id))

      const addedOrders = newShipments
        .filter(shipment => !existingIds.has(shipment.trackingId))
        .map(shipment => ({
          id: shipment.trackingId,
          customer: shipment.senderName,
          destination: shipment.receiverAddress,
          date: 'To be confirmed',
          status: 'Order Placed',
          agent: 'Not Assigned'
        }))

      return [...addedOrders, ...previous]
    })
  }, [newShipments])

  const updateStatus = (id, newStatus) => {
  setOrders(previousOrders =>
    previousOrders.map(order =>
      order.id === id ? { ...order, status: newStatus } : order
    )
  )

  if (onStatusChange) {
    onStatusChange(id, newStatus)
  }
}

const startEditing = (order) => {
  setEditingOrder(order.id)

  setEditForm({
    customer: order.customer,
    destination: order.destination
  })
}

const cancelEditing = () => {
  setEditingOrder(null)

  setEditForm({
    customer: '',
    destination: ''
  })
}

const saveShipmentEdit = () => {
  if (!editForm.customer.trim() || !editForm.destination.trim()) {
    alert('Please fill in all fields.')
    return
  }

  setOrders(previousOrders =>
    previousOrders.map(order =>
      order.id === editingOrder
        ? {
            ...order,
            customer: editForm.customer,
            destination: editForm.destination
          }
        : order
    )
  )

  if (onShipmentUpdate) {
    onShipmentUpdate(editingOrder, {
      senderName: editForm.customer,
      receiverName: editForm.customer,
      receiverAddress: editForm.destination
    })
  }

  cancelEditing()
}

const filteredOrders = orders.filter(order => {
  const matchesSearch =
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase())

  const matchesStatus =
    statusFilter === 'All' || order.status === statusFilter

  return matchesSearch && matchesStatus
})

  const totalOrders = orders.length
  const inTransit = orders.filter(order => order.status === 'In Transit').length
  const delivered = orders.filter(order => order.status === 'Delivered').length
  const pending = orders.filter(
    order => order.status === 'Order Placed' || order.status === 'Picked Up'
  ).length

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <h2>DakTrack</h2>
        <p className="admin-label">ADMIN PANEL</p>

        <a href="#admin-overview" className="admin-active">Dashboard</a>
        <a href="#admin-orders">Manage Orders</a>
        <a href="#admin-agents">Delivery Agents</a>
        <a href="#admin-reports">Reports</a>
        <a href="#admin-settings">Settings</a>
        <a href="#home">Back to Home</a>
      </aside>

      <main className="admin-main" id="admin-overview">
        <header className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage shipments and monitor delivery operations.</p>
          </div>
          <div className="admin-profile">
            <span>Admin</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <p>Total Orders</p>
            <h2>{totalOrders.toString().padStart(2, '0')}</h2>
            <span>All shipments</span>
          </div>

          <div className="admin-stat-card">
            <p>In Transit</p>
            <h2>{inTransit.toString().padStart(2, '0')}</h2>
            <span>Currently moving</span>
          </div>

          <div className="admin-stat-card">
            <p>Delivered</p>
            <h2>{delivered.toString().padStart(2, '0')}</h2>
            <span>Successfully delivered</span>
          </div>

          <div className="admin-stat-card">
            <p>Pending Orders</p>
            <h2>{pending.toString().padStart(2, '0')}</h2>
            <span>Awaiting completion</span>
          </div>
        </section>

        <section className="admin-orders" id="admin-orders">
          <div className="admin-section-heading">
            <div>
              <h2>Manage Shipments</h2>
              <p>View orders and update their delivery status.</p>
            </div>
            <span className="admin-order-count">{totalOrders} Orders</span>
          </div>

<div className="shipment-filters">
  <input
    type="text"
    placeholder="Search by Tracking ID or Customer..."
    value={searchTerm}
    onChange={event => setSearchTerm(event.target.value)}
  />

  <select
    value={statusFilter}
    onChange={event => setStatusFilter(event.target.value)}
  >
    <option value="All">All Statuses</option>
    <option value="Order Placed">Order Placed</option>
    <option value="Picked Up">Picked Up</option>
    <option value="In Transit">In Transit</option>
    <option value="Delivered">Delivered</option>
  </select>
</div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Customer</th>
                  <th>Destination</th>
                  <th>Expected Date</th>
                  <th>Delivery Agent</th>
                  <th>Update Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.destination}</td>
                    <td>{order.date}</td>
                    <td>
  <select
    value={order.agent}
    onChange={event => {
      const newAgent = event.target.value

      setOrders(previousOrders =>
        previousOrders.map(item =>
          item.id === order.id
            ? { ...item, agent: newAgent }
            : item
        )
      )
      if (onAgentAssign) {
  onAgentAssign(order.id, newAgent)
}
    }}
  >
    <option value="Not Assigned">Not Assigned</option>
    <option value="Aman">Aman</option>
    <option value="Rohit">Rohit</option>
    <option value="Karan">Karan</option>
  </select>
</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={event =>
                          updateStatus(order.id, event.target.value)
                        }
                      >
                        <option>Order Placed</option>
                        <option>Picked Up</option>
                        <option>In Transit</option>
                        <option>Delivered</option>
                      </select>
                    </td>
                    <td>
  <button
    className="edit-shipment-button"
    onClick={() => startEditing(order)}
  >
    Edit
  </button>
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>


{editingOrder && (
  <section className="admin-orders edit-shipment-panel">
    <div className="admin-section-heading">
      <div>
        <h2>Edit Shipment</h2>
        <p>Update customer and destination details.</p>
      </div>
    </div>

    <div className="edit-shipment-form">
      <label>Customer Name</label>
      <input
        type="text"
        value={editForm.customer}
        onChange={event =>
          setEditForm({
            ...editForm,
            customer: event.target.value
          })
        }
        placeholder="Enter customer name"
      />

      <label>Destination Address</label>
      <input
        type="text"
        value={editForm.destination}
        onChange={event =>
          setEditForm({
            ...editForm,
            destination: event.target.value
          })
        }
        placeholder="Enter destination address"
      />

      <div className="edit-form-actions">
        <button onClick={saveShipmentEdit}>
          Save Changes
        </button>

        <button onClick={cancelEditing}>
          Cancel
        </button>
      </div>
    </div>
  </section>
)}

        <section className="admin-notice">
          <h3>System Overview</h3>
          <p>
            Welcome to the DakTrack administration panel. You can monitor
            shipments and update delivery statuses from the Manage Shipments
            section.
          </p>
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
