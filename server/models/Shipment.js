
const mongoose = require('mongoose')

const shipmentSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: true
  },

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  senderName: String,
  senderPhone: String,
  senderAddress: String,

  receiverName: String,
  receiverPhone: String,
  receiverAddress: String,

  parcelWeight: Number,
  parcelType: String,
  deliveryCharge: Number,
  estimatedDate: String,

  status: {
    type: String,
    enum: ['Order Placed', 'Picked Up', 'In Transit', 'Delivered'],
    default: 'Order Placed'
  },

  agent: {
    type: String,
    default: 'Not Assigned'
  },

  statusHistory: [{
    status: String,
    timestamp: String
  }]

}, { timestamps: true })

module.exports = mongoose.model('Shipment', shipmentSchema)
