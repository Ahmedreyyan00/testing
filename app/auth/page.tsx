'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
  const router = useRouter();
  const [isRightPanelActive, setIsRightPanelActive] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [formData, setFormData] = useState({
    loginEmail: '',
    loginPassword: '',
    registerName: '',
    registerEmail: '',
    registerPassword: '',
    forgotEmail: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.loginEmail,
          password: formData.loginPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push('/');
        router.refresh();
      } else {
        setError(data.error || 'Invalid email or password');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.registerName,
          email: formData.registerEmail,
          password: formData.registerPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`✅ Account created for ${formData.registerName}! Please sign in now.`);
        setFormData(prev => ({ ...prev, registerName: '', registerEmail: '', registerPassword: '' }));
        setIsRightPanelActive(false);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (error) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.forgotEmail.length > 5 && formData.forgotEmail.includes('@')) {
      alert(`📧 Success! A password reset link has been sent to ${formData.forgotEmail} (Simulated).`);
      setFormData(prev => ({ ...prev, forgotEmail: '' }));
      setShowForgotPassword(false);
    } else {
      setError('❌ Please enter a valid email address for recovery.');
    }
  };

  return (
    <div className="auth-container">
      <div className={`auth-main-container ${isRightPanelActive ? 'right-panel-active' : ''}`}>
        <div className="auth-logo"></div>

        <div className="form-container sign-up-container">
          <form className="auth-form" onSubmit={handleRegister}>
            <h1>Create Account</h1>
            <span>Use your email for registration:</span>
            {error && <span style={{ color: 'red' }}>{error}</span>}
            <input
              type="text"
              placeholder="Name"
              required
              value={formData.registerName}
              onChange={(e) => setFormData(prev => ({ ...prev, registerName: e.target.value }))}
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={formData.registerEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, registerEmail: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Password"
              required
              minLength={6}
              value={formData.registerPassword}
              onChange={(e) => setFormData(prev => ({ ...prev, registerPassword: e.target.value }))}
            />
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Signing Up...' : 'Sign Up'}
            </button>
            <a
              className="mobile-switch-link"
              onClick={() => setIsRightPanelActive(false)}
            >
              Already have an account? Sign In
            </a>
          </form>
        </div>

        <div className={`form-container sign-in-container ${showForgotPassword ? 'forgot-active' : ''}`}>
          <form className="auth-form main-login-form" onSubmit={handleLogin}>
            <h1>Sign In</h1>
            <span>Use your account</span>
            {error && <span style={{ color: 'red' }}>{error}</span>}
            <input
              type="email"
              placeholder="Email"
              required
              value={formData.loginEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, loginEmail: e.target.value }))}
            />
            <input
              type="password"
              placeholder="Password"
              required
              value={formData.loginPassword}
              onChange={(e) => setFormData(prev => ({ ...prev, loginPassword: e.target.value }))}
            />
            <a className="forgot-password-link" onClick={() => setShowForgotPassword(true)}>
              Forgot your password?
            </a>
            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
            <a
              className="mobile-switch-link"
              onClick={() => setIsRightPanelActive(true)}
            >
              Need an account? Sign Up
            </a>
          </form>

          <form className="auth-form forgot-password-form" onSubmit={handleForgotPassword}>
            <h1>Forgot Password</h1>
            <p style={{ fontSize: '14px', color: '#777', marginBottom: '20px' }}>
              Enter your email and we'll send you a password reset link (Simulated).
            </p>
            {error && <span style={{ color: 'red' }}>{error}</span>}
            <input
              type="email"
              placeholder="Email"
              required
              value={formData.forgotEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, forgotEmail: e.target.value }))}
            />
            <button type="submit" className="auth-button">Send Reset Link</button>
            <a className="forgot-password-link" onClick={() => setShowForgotPassword(false)}>
              Back to Sign In
            </a>
          </form>
        </div>

        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h1>Welcome Back!</h1>
              <p>To keep connected with us please login with your personal info</p>
              <button className="ghost" onClick={() => setIsRightPanelActive(false)}>
                Sign In
              </button>
            </div>
            <div className="overlay-panel overlay-right">
              <h1>Hello, Friend!</h1>
              <p>Enter your personal details and start journey with us</p>
              <button className="ghost" onClick={() => setIsRightPanelActive(true)}>
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

