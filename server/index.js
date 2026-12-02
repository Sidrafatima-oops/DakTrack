

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
require('dotenv').config()

const app = express()

const Shipment = require('./models/Shipment')
const User = require('./models/User')

app.use(cors())
app.use((req, res, next) => {
  console.log('INCOMING REQUEST:', req.method, req.originalUrl)
  next()
})
app.use(express.json())

// ================= AUTHENTICATION MIDDLEWARE =================

async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Login required' })
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.userId).select('-password')

    if (!user) {
      return res.status(401).json({ message: 'User account not found' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' })
    }

    next()
  }
}

// ================= PASSWORD RESET OTP STORAGE =================

const passwordResetOtps = new Map()

// ================= REGISTER CUSTOMER =================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'customer'
    })

    res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ================= LOGIN =================

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      })
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: 'Authentication configuration is missing'
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    )

    if (!passwordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ================= GET CURRENT USER =================

app.get(
  '/api/auth/me',
  authenticateToken,
  (req, res) => {
    res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role
      }
    })
  }
)

// ================= FORGOT PASSWORD =================

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()

    if (!email) {
      return res.status(400).json({
        message: 'Email is required'
      })
    }

    const user = await User.findOne({ email })

    if (!user) {
      return res.status(200).json({
        message: 'If the account exists, an OTP has been generated.'
      })
    }

    const otp = crypto.randomInt(100000, 1000000).toString()

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')

    passwordResetOtps.set(email, {
      otpHash,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0
    })

    // Prototype only: OTP is returned instead of emailed.
    res.json({
      message: 'OTP generated successfully',
      demoOtp: otp,
      expiresIn: '5 minutes'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Could not generate OTP'
    })
  }
})

// ================= RESET PASSWORD =================

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()
    const { otp, newPassword } = req.body

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: 'Email, OTP and new password are required'
      })
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: 'OTP must contain 6 digits'
      })
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters'
      })
    }

    const resetData = passwordResetOtps.get(email)

    if (!resetData) {
      return res.status(400).json({
        message: 'Please generate a new OTP first'
      })
    }

    if (Date.now() > resetData.expiresAt) {
      passwordResetOtps.delete(email)

      return res.status(400).json({
        message: 'OTP expired. Please request a new one.'
      })
    }

    if (resetData.attempts >= 5) {
      passwordResetOtps.delete(email)

      return res.status(429).json({
        message: 'Too many attempts. Request a new OTP.'
      })
    }

    const submittedHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')

    if (submittedHash !== resetData.otpHash) {
      resetData.attempts += 1

      if (resetData.attempts >= 5) {
        passwordResetOtps.delete(email)
      }

      return res.status(400).json({
        message: 'Invalid OTP'
      })
    }

    const user = await User.findOne({ email })

    if (!user) {
      passwordResetOtps.delete(email)

      return res.status(400).json({
        message: 'Unable to reset password'
      })
    }

    user.password = await bcrypt.hash(newPassword, 12)
    await user.save()

    passwordResetOtps.delete(email)

    res.json({
      message: 'Password reset successful. Please login again.'
    })
  } catch (error) {
    res.status(500).json({
      message: 'Password reset failed'
    })
  }
})

// ================= ADMIN: CREATE AGENT ACCOUNT =================

app.post(
  '/api/admin/agents',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const { name, email, password } = req.body

      if (!name || !email || !password) {
        return res.status(400).json({
          message: 'Name, email and password are required'
        })
      }

      if (password.length < 8) {
        return res.status(400).json({
          message: 'Password must be at least 8 characters'
        })
      }

      const normalizedEmail = email.trim().toLowerCase()

      const existingUser = await User.findOne({
        email: normalizedEmail
      })

      if (existingUser) {
        return res.status(409).json({
          message: 'This email is already registered'
        })
      }

      const hashedPassword = await bcrypt.hash(password, 12)

      const agent = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'agent'
      })

      res.status(201).json({
        message: 'Delivery agent account created',
        agent: {
          id: agent._id,
          name: agent.name,
          email: agent.email,
          role: agent.role
        }
      })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= ADMIN: GET AGENTS =================

app.get(
  '/api/admin/agents',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const agents = await User.find({ role: 'agent' })
        .select('name email')

      res.json(agents)
    } catch (error) {
        console.error('SHIPMENT CREATION ERROR:', error)
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= CUSTOMER: CREATE SHIPMENT =================

app.post(
  '/api/shipments',
  authenticateToken,
  authorizeRoles('customer'),
  async (req, res) => {
    try {
      const {
        senderName,
        senderPhone,
        senderAddress,
        receiverName,
        receiverPhone,
        receiverAddress,
        parcelWeight,
        parcelType,
        deliveryCharge,
        estimatedDate
      } = req.body

      if (
        !senderName || !senderPhone || !senderAddress ||
        !receiverName || !receiverPhone || !receiverAddress ||
        !parcelWeight || !parcelType
      ) {
        return res.status(400).json({
          message: 'Please provide all required shipment details'
        })
      }

      const trackingId =
        'DK' + crypto.randomInt(100000000, 1000000000) + 'IN'
        console.log('SHIPMENT ROUTE HIT')
console.log('GENERATED TRACKING ID:', trackingId)

      const shipment = await Shipment.create({
        trackingId,
        createdBy: req.user._id,
        senderName,
        senderPhone,
        senderAddress,
        receiverName,
        receiverPhone,
        receiverAddress,
        parcelWeight: Number(parcelWeight),
        parcelType,
        deliveryCharge: Number(deliveryCharge) || Math.max(50, Number(parcelWeight) * 40),
        estimatedDate: estimatedDate || '',
        status: 'Order Placed',
        statusHistory: [{
          status: 'Order Placed',
          timestamp: new Date().toLocaleString('en-IN')
        }]
      })

      res.status(201).json({
        message: 'Shipment created successfully',
        shipment
      })
    } catch (error) {
        console.error('SHIPMENT CREATION ERROR:', error)
      res.status(400).json({ message: error.message })
    }
  }
)

// ================= CUSTOMER: OWN SHIPMENTS =================

app.get(
  '/api/shipments/mine',
  authenticateToken,
  authorizeRoles('customer'),
  async (req, res) => {
    try {
      const shipments = await Shipment.find({
        createdBy: req.user._id
      }).sort({ createdAt: -1 })

      res.json(shipments)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= AGENT: ASSIGNED SHIPMENTS =================

app.get(
  '/api/shipments/assigned',
  authenticateToken,
  authorizeRoles('agent'),
  async (req, res) => {
    try {
      const shipments = await Shipment.find({
        assignedAgent: req.user._id
      }).sort({ createdAt: -1 })

      res.json(shipments)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= ADMIN: ALL SHIPMENTS =================

app.get(
  '/api/shipments',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const shipments = await Shipment.find()
        .populate('createdBy', 'name email')
        .populate('assignedAgent', 'name email')
        .sort({ createdAt: -1 })

      res.json(shipments)
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= ADMIN: ASSIGN AGENT =================

app.patch(
  '/api/shipments/:trackingId/assign',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const { agentId } = req.body

      const agent = await User.findOne({
        _id: agentId,
        role: 'agent'
      })

      if (!agent) {
        return res.status(404).json({
          message: 'Valid delivery agent not found'
        })
      }

      const shipment = await Shipment.findOne({
        trackingId: req.params.trackingId
      })

      if (!shipment) {
        return res.status(404).json({
          message: 'Shipment not found'
        })
      }

      shipment.assignedAgent = agent._id
      shipment.agent = agent.name

      await shipment.save()

      res.json({
        message: 'Agent assigned successfully',
        shipment
      })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= ADMIN: EDIT SHIPMENT =================

app.patch(
  '/api/shipments/:trackingId',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const allowedFields = [
        'senderName',
        'senderPhone',
        'senderAddress',
        'receiverName',
        'receiverPhone',
        'receiverAddress',
        'parcelWeight',
        'parcelType',
        'deliveryCharge',
        'estimatedDate'
      ]

      const updates = {}

      allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
          updates[field] = req.body[field]
        }
      })

      const shipment = await Shipment.findOneAndUpdate(
        { trackingId: req.params.trackingId },
        { $set: updates },
        { new: true, runValidators: true }
      )

      if (!shipment) {
        return res.status(404).json({
          message: 'Shipment not found'
        })
      }

      res.json({
        message: 'Shipment updated successfully',
        shipment
      })
    } catch (error) {
      res.status(400).json({ message: error.message })
    }
  }
)

// ================= ADMIN / ASSIGNED AGENT: UPDATE STATUS =================

app.patch(
  '/api/shipments/:trackingId/status',
  authenticateToken,
  authorizeRoles('admin', 'agent'),
  async (req, res) => {
    try {
      const { status } = req.body

      const allowedStatuses = [
        'Order Placed',
        'Picked Up',
        'In Transit',
        'Delivered'
      ]

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: 'Invalid shipment status'
        })
      }

      const shipment = await Shipment.findOne({
        trackingId: req.params.trackingId
      })

      if (!shipment) {
        return res.status(404).json({
          message: 'Shipment not found'
        })
      }

      if (
        req.user.role === 'agent' &&
        String(shipment.assignedAgent) !== String(req.user._id)
      ) {
        return res.status(403).json({
          message: 'This shipment is not assigned to you'
        })
      }

      shipment.status = status

      shipment.statusHistory.push({
        status,
        timestamp: new Date().toLocaleString('en-IN')
      })

      await shipment.save()

      res.json({
        message: 'Shipment status updated',
        shipment
      })
    } catch (error) {
      res.status(500).json({ message: error.message })
    }
  }
)

// ================= PUBLIC TRACKING =================

app.get('/api/shipments/:trackingId', async (req, res) => {
  try {
    const shipment = await Shipment.findOne({
      trackingId: req.params.trackingId
    }).select(
      'trackingId status estimatedDate statusHistory createdAt'
    )

    if (!shipment) {
      return res.status(404).json({
        message: 'Shipment not found'
      })
    }

    res.json(shipment)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// ================= TEST ROUTE =================

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to DakTrack Backend!',
    status: 'Server is running'
  })
})

// ================= CONNECT DATABASE =================

const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully!')

    app.listen(PORT, () => {
      console.log(`DakTrack server running on port ${PORT}`)
    })
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error.message)
  })
