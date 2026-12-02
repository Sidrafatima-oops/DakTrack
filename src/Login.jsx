
import { useState } from 'react'
import axios from 'axios'
import './Auth.css'

function Login({ onLoginSuccess, onGoToRegister, onBack, onForgotPassword }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post(
        'http://localhost:5000/api/auth/login',
        { email, password }
      )

      localStorage.setItem('daktrackToken', response.data.token)
      localStorage.setItem(
        'daktrackUser',
        JSON.stringify(response.data.user)
      )

      onLoginSuccess(response.data.user)

    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button className="auth-back" onClick={onBack}>
          ← Back to Home
        </button>

        <div className="auth-logo">D</div>

        <h1>Welcome Back!</h1>
        <p className="auth-subtitle">
          Login to continue with DakTrack
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <div className="password-field">
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Enter your password"
    value={password}
    onChange={e => setPassword(e.target.value)}
    required
  />

  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? 'Hide' : 'Show'}
  </button>
</div>

<button
  type="button"
  className="auth-forgot"
  onClick={onForgotPassword}
>
  Forgot Password?
</button> 

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{' '}
          <button type="button" onClick={onGoToRegister}>
            Register
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login
