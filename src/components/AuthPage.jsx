import { useAppContext } from '../contexts/useAppContext.jsx';

function AuthPage() {
  const { mode, setMode, authForm, handleInputChange, handleLogin, handleRegister, message } = useAppContext();

  return (
    <section className="panel auth-panel">
      <div className="auth-split">
        <div className="auth-intro">
          <p className="page-step">Step 1</p>
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your new profile'}</h2>
          <p className="page-note">
            {mode === 'login'
              ? 'Enter your credentials to continue posting, commenting, and liking.'
              : 'Register now to start creating beautiful image posts and connect with readers.'}
          </p>
          <ul className="auth-benefits">
            <li>Share stories with image posts</li>
            <li>Receive likes and comments</li>
            <li>Customize your profile picture</li>
          </ul>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
              Login
            </button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          <form className="auth-form" onSubmit={mode === 'login' ? handleLogin : handleRegister}>
            {mode === 'register' && (
              <label>
                Username
                <input
                  type="text"
                  name="username"
                  value={authForm.username}
                  onChange={handleInputChange}
                  placeholder="Choose a username"
                  autoComplete="username"
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                name="email"
                value={authForm.email}
                onChange={handleInputChange}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={authForm.password}
                onChange={handleInputChange}
                placeholder="Enter a secure password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </label>
            <button type="submit" className="primary-button">
              {mode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>

          {message && <div className="page-feedback">{message}</div>}
        </div>
      </div>
    </section>
  );
}

export default AuthPage;
