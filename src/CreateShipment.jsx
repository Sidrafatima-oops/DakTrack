

import { useState } from 'react'
import api from './api'
import './CreateShipment.css'

function CreateShipment({ onBookingCreated }) {
  const [formData, setFormData] = useState({
    senderName: '',
    senderPhone: '',
    senderAddress: '',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    parcelWeight: '',
    parcelType: 'Document'
  })

  const [booking, setBooking] = useState(null)
  const [submitting, setSubmitting] = useState(false)
const [submitError, setSubmitError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const deliveryCharge = formData.parcelWeight
    ? Math.max(50, Number(formData.parcelWeight) * 40)
    : 0

  const handleSubmit = async (event) => {
  event.preventDefault()

  setSubmitting(true)
  setSubmitError('')

  try {
    const estimatedDate = new Date()
    estimatedDate.setDate(estimatedDate.getDate() + 3)

    const formattedEstimatedDate = estimatedDate.toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      }
    )

    const response = await api.post('/shipments', {
      ...formData,
      deliveryCharge,
      estimatedDate: formattedEstimatedDate
    })

    const savedShipment = response.data.shipment

    const newBooking = {
      ...savedShipment,
      estimatedDate: formattedEstimatedDate
    }

    setBooking(newBooking)

    if (onBookingCreated) {
      onBookingCreated(newBooking)
    }
  } catch (error) {
    setSubmitError(
      error.response?.data?.message ||
      'Unable to create shipment. Please log in and try again.'
    )
  } finally {
    setSubmitting(false)
  }
}

  return (
    <section className="create-shipment" id="create-shipment">
      <div className="shipment-heading">
        <span>DAKTRACK SERVICES</span>
        <h1>Create New Shipment</h1>
        <p>Enter parcel and address details to book your delivery.</p>
      </div>

      <form className="shipment-form" onSubmit={handleSubmit}>
        <h2>Sender Details</h2>

        <div className="shipment-grid">
          <input
            name="senderName"
            placeholder="Sender Full Name"
            value={formData.senderName}
            onChange={handleChange}
            required
          />

          <input
            name="senderPhone"
            type="tel"
            placeholder="Sender Phone Number"
            value={formData.senderPhone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            required
          />

          <textarea
            name="senderAddress"
            placeholder="Sender Complete Address"
            value={formData.senderAddress}
            onChange={handleChange}
            required
          />
        </div>

        <h2>Receiver Details</h2>

        <div className="shipment-grid">
          <input
            name="receiverName"
            placeholder="Receiver Full Name"
            value={formData.receiverName}
            onChange={handleChange}
            required
          />

          <input
            name="receiverPhone"
            type="tel"
            placeholder="Receiver Phone Number"
            value={formData.receiverPhone}
            onChange={handleChange}
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            required
          />

          <textarea
            name="receiverAddress"
            placeholder="Receiver Complete Address"
            value={formData.receiverAddress}
            onChange={handleChange}
            required
          />
        </div>

        <h2>Parcel Information</h2>

        <div className="shipment-grid">
          <select
            name="parcelType"
            value={formData.parcelType}
            onChange={handleChange}
          >
            <option>Document</option>
            <option>Electronics</option>
            <option>Clothing</option>
            <option>Other</option>
          </select>

          <input
            name="parcelWeight"
            type="number"
            min="0.1"
            step="0.1"
            placeholder="Weight in KG"
            value={formData.parcelWeight}
            onChange={handleChange}
            required
          />
        </div>

        <div className="shipment-charge">
          <span>Estimated Delivery Charge</span>
          <strong>₹{deliveryCharge.toFixed(2)}</strong>
          <small>Prototype estimate: ₹40 per kg, minimum ₹50.</small>
        </div>

        {submitError && (
  <p className="auth-error">{submitError}</p>
)}

<button
  type="submit"
  className="shipment-submit"
  disabled={submitting}
>
  {submitting ? 'Creating Shipment...' : 'Create Shipment'}
</button>
      </form>

      {booking && (
        <div className="booking-success">
          <div className="receipt-header">
            <h2>Shipment Booked Successfully!</h2>
            <p>Your parcel booking receipt is ready.</p>
          </div>

          <div className="receipt-card" id="shipment-receipt">
            <div className="receipt-brand">
              <h2>DakTrack</h2>
              <span>SHIPMENT BOOKING RECEIPT</span>
            </div>

            <div className="receipt-tracking">
              <p>Tracking ID</p>
              <strong>{booking.trackingId}</strong>
            </div>

            <div className="receipt-details">
              <div>
                <h3>Sender Details</h3>
                <p>{booking.senderName}</p>
                <p>{booking.senderPhone}</p>
                <p>{booking.senderAddress}</p>
              </div>

              <div>
                <h3>Receiver Details</h3>
                <p>{booking.receiverName}</p>
                <p>{booking.receiverPhone}</p>
                <p>{booking.receiverAddress}</p>
              </div>
            </div>

            <div className="receipt-parcel">
              <h3>Parcel Information</h3>
              <p>Parcel Type: {booking.parcelType}</p>
              <p>Weight: {booking.parcelWeight} KG</p>
              <p>Delivery Charge: ₹{booking.deliveryCharge.toFixed(2)}</p>
            </div>

            <div className="receipt-footer">
              <strong>Thank you for choosing DakTrack!</strong>
              <p>Keep your tracking ID safe for future reference.</p>
            </div>
          </div>

          <button
            type="button"
            className="shipment-submit"
            onClick={() => window.print()}
          >
            Print / Save Receipt
          </button>
        </div>
      )}
    </section>
  )
}

export default CreateShipment
