
import { useState } from 'react'
import axios from 'axios'
import './Auth.css'

function ForgotPassword({ onBackToLogin }) {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleGenerateOtp(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/forgot-password',
        { email }
      )

      if (response.data.demoOtp) {
        setMessage(
          `Demo OTP: ${response.data.demoOtp} (Valid for 5 minutes)`
        )
        setOtpSent(true)
      } else {
        setMessage(response.data.message)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate OTP')
    } finally {
      setLoading(false)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/reset-password',
        { email, otp, newPassword }
      )

      setMessage(response.data.message)
      setOtpSent(false)
      setOtp('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.response?.data?.message || 'Password reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button className="auth-back" onClick={onBackToLogin}>
          ← Back to Login
        </button>

        <div className="auth-logo">D</div>

        <h1>Forgot Password?</h1>
        <p className="auth-subtitle">
          Reset your DakTrack account password
        </p>

        {!otpSent ? (
          <form onSubmit={handleGenerateOtp}>
            <label>Registered Email Address</label>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'Generating OTP...' : 'Generate OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <label>Enter 6-digit OTP</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter OTP"
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              required
            />
<label>New Password</label>

<div className="password-field">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Minimum 8 characters"
    value={newPassword}
    onChange={e => setNewPassword(e.target.value)}
    minLength={8}
    required
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? 'Hide' : 'Show'}
  </button>
</div>
            
            <label>Confirm New Password</label>
            <input
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        {message && <p className="auth-switch">{message}</p>}
        {error && <p className="auth-error">{error}</p>}
      </div>
    </div>
  )
}

export default ForgotPassword
