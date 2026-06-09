import './App.css';
import AuthPage from './components/AuthPage.jsx';
import ProfilePage from './components/ProfilePage.jsx';
import PostFeed from './components/PostFeed.jsx';
import { AppProvider } from './contexts/AppContext.jsx';
import { useAppContext } from './contexts/useAppContext.jsx';

function AppShell() {
  const {
    section,
    setSection,
    token,
    message,
    authChecked,
    isAuthenticated,
    clearAuth
  } = useAppContext();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>InstaBlog</h1>
          <p>The new flow for registration, login, profile and shared posts.</p>
        </div>
        {token && (
          <div className="topbar-actions">
            <button className={section === 'feed' ? 'active' : ''} onClick={() => setSection('feed')}>
              Feed
            </button>
            <button className={section === 'profile' ? 'active' : ''} onClick={() => setSection('profile')}>
              Profile
            </button>
            <button className="logout-button" onClick={clearAuth}>
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="main-grid">
        {message && <div className="status-banner">{message}</div>}
        {(!authChecked || !isAuthenticated) ? (
          <AuthPage />
        ) : section === 'feed' ? (
          <PostFeed />
        ) : (
          <ProfilePage />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
