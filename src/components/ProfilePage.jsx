import { useAppContext } from '../contexts/useAppContext.jsx';

function ProfilePage() {
  const { user, profileForm, handleProfileChange, handleProfileUpdate, loading } = useAppContext();

  return (
    <section className="panel profile-panel">
      <div className="page-header">
        <div>
          <p className="page-step">Step 3</p>
          <h2>Your profile page</h2>
          <p className="page-note">Update your display name, email, and profile picture.</p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="profile-preview card">
          <img src={user?.profilePic || 'https://via.placeholder.com/180?text=Profile'} alt="Profile" />
          <div>
            <h3>{user?.username || 'New creator'}</h3>
            <p>{user?.email || 'No email yet'}</p>
          </div>
        </div>

        <form className="profile-form card" onSubmit={handleProfileUpdate}>
          <label>
            Username
            <input type="text" name="username" value={profileForm.username} onChange={handleProfileChange} />
          </label>
          <label>
            Email
            <input type="email" name="email" value={profileForm.email} onChange={handleProfileChange} />
          </label>
          <label>
            Profile picture
            <input type="file" name="profilePic" accept="image/*" onChange={handleProfileChange} />
          </label>
          <button type="submit" className="primary-button">
            Save profile
          </button>
          {loading && <p className="loading-text">Saving changes...</p>}
        </form>
      </div>
    </section>
  );
}

export default ProfilePage;
