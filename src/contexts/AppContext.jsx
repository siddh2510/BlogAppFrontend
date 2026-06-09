import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContext } from './AppContextObject.jsx';

const API = 'http://localhost:5000/api';

export function AppProvider({ children }) {
  const [mode, setMode] = useState('register');
  const [section, setSection] = useState('feed');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null
  );
  const [posts, setPosts] = useState([]);
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [profileForm, setProfileForm] = useState({
    username: user?.username || '',
    email: user?.email || '',
    profilePic: null
  });
  const [newPost, setNewPost] = useState({ title: '', description: '', image: null });
  const [commentValues, setCommentValues] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const clearAuth = useCallback(() => {
    setToken('');
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setSection('feed');
    setMessage('Logged out successfully.');
  }, []);

  const apiFetch = useCallback(
    async (path, options = {}) => {
      const headers = { ...(options.headers || {}) };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const body = options.body;
      if (body && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      const response = await fetch(`${API}${path}`, { ...options, headers });
      const contentType = response.headers.get('content-type') || '';

      let data;
      if (contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { success: false, message: text || response.statusText };
      }

      if (response.status === 401) {
        clearAuth();
        return { success: false, message: 'Unauthorized', status: 401 };
      }

      if (response.status >= 400 && !data.success) {
        return { ...data, status: response.status };
      }

      return data;
    },
    [token, clearAuth]
  );

  const saveAuth = useCallback((tokenValue, userData) => {
    setToken(tokenValue);
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('user', JSON.stringify(userData));
    setProfileForm({ username: userData.username, email: userData.email, profilePic: null });
    setSection('feed');
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    const response = await apiFetch('/posts');

    if (response.success) {
      setPosts(response.posts || []);
    }
    setLoading(false);
  }, [apiFetch]);

  const handleRegister = useCallback(
    async (event) => {
      event.preventDefault();
      setMessage('');
      const { username, email, password } = authForm;

      if (!username || !email || !password) {
        setMessage('Please fill in all fields.');
        return;
      }

      const response = await apiFetch('/users/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
      });

      if (response.success) {
        setMode('login');
        setAuthForm({ username: '', email: '', password: '' });
        setMessage('Registration successful. Please log in.');
      } else {
        setMessage(response.message || 'Registration failed.');
      }
    },
    [authForm, apiFetch]
  );

  const handleLogin = useCallback(
    async (event) => {
      event.preventDefault();
      setMessage('');
      const { email, password } = authForm;

      if (!email || !password) {
        setMessage('Please enter email and password.');
        return;
      }

      const response = await apiFetch('/users/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (response.success) {
        saveAuth(response.token, response.user);
        setAuthForm({ username: '', email: '', password: '' });
        setMessage('Welcome back!');
      } else {
        setMessage(response.message || 'Login failed.');
      }
    },
    [authForm, apiFetch, saveAuth]
  );

  const handleProfileUpdate = useCallback(
    async (event) => {
      event.preventDefault();
      setMessage('');
      const formData = new FormData();
      formData.append('username', profileForm.username);
      formData.append('email', profileForm.email);
      if (profileForm.profilePic) {
        formData.append('profilePic', profileForm.profilePic);
      }

      const response = await apiFetch('/users/profile', {
        method: 'PUT',
        body: formData
      });

      if (response.success) {
        setUser(response.user);
        localStorage.setItem('user', JSON.stringify(response.user));
        setSection('feed');
        setMessage('Profile updated successfully. Redirecting to create post.');
      } else {
        setMessage(response.message || 'Update failed.');
      }
    },
    [apiFetch, profileForm]
  );

  const handlePostSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      setMessage('');
      const { title, description, image } = newPost;

      if (!title || !description) {
        setMessage('Add a title and description for your post.');
        return;
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      if (image) {
        formData.append('image', image);
      }

      const response = await apiFetch('/posts', {
        method: 'POST',
        body: formData
      });

      if (response.success) {
        setNewPost({ title: '', description: '', image: null });
        setMessage('Post created successfully.');
        fetchPosts();
      } else {
        setMessage(response.message || 'Could not create post.');
      }
    },
    [apiFetch, fetchPosts, newPost]
  );

  const handleLike = useCallback(
    async (postId) => {
      const response = await apiFetch(`/posts/${postId}/like`, { method: 'POST' });
      if (response.success) {
        fetchPosts();
      }
    },
    [apiFetch, fetchPosts]
  );

  const handleCommentSubmit = useCallback(
    async (event, postId) => {
      event.preventDefault();
      const text = commentValues[postId];
      if (!text) return;

      const response = await apiFetch(`/posts/${postId}/comment`, {
        method: 'POST',
        body: JSON.stringify({ text })
      });

      if (response.success) {
        setCommentValues((prev) => ({ ...prev, [postId]: '' }));
        fetchPosts();
      }
    },
    [apiFetch, commentValues, fetchPosts]
  );

  const handleDeletePost = useCallback(
    async (postId) => {
      const response = await apiFetch(`/posts/${postId}`, { method: 'DELETE' });
      if (response.success) {
        setMessage('Post removed successfully.');
        fetchPosts();
      }
    },
    [apiFetch, fetchPosts]
  );

  const handleInputChange = useCallback((event) => {
    const { name, value } = event.target;
    setAuthForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleProfileChange = useCallback((event) => {
    const { name, value, files } = event.target;
    if (name === 'profilePic') {
      setProfileForm((prev) => ({ ...prev, profilePic: files?.[0] || null }));
    } else {
      setProfileForm((prev) => ({ ...prev, [name]: value }));
    }
  }, []);

  const handleNewPostChange = useCallback((event) => {
    const { name, value, files } = event.target;
    if (name === 'image') {
      setNewPost((prev) => ({ ...prev, image: files?.[0] || null }));
    } else {
      setNewPost((prev) => ({ ...prev, [name]: value }));
    }
  }, []);

  const updateCommentValue = useCallback((postId, text) => {
    setCommentValues((prev) => ({ ...prev, [postId]: text }));
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (!token) {
        setAuthChecked(true);
        setIsAuthenticated(false);
        return;
      }

      setLoading(true);
      const profileResult = await apiFetch('/users/profile');

      if (profileResult.success) {
        setUser(profileResult.user);
        setIsAuthenticated(true);
        localStorage.setItem('user', JSON.stringify(profileResult.user));
        setProfileForm({
          username: profileResult.user.username,
          email: profileResult.user.email,
          profilePic: null
        });
        await fetchPosts();
      } else {
        clearAuth();
      }

      setAuthChecked(true);
      setLoading(false);
    };

    loadData();
  }, [token, apiFetch, fetchPosts, clearAuth]);

  const value = useMemo(
    () => ({
      mode,
      setMode,
      section,
      setSection,
      token,
      user,
      posts,
      authForm,
      profileForm,
      newPost,
      commentValues,
      message,
      loading,
      isAuthenticated,
      authChecked,
      clearAuth,
      setMessage,
      handleRegister,
      handleLogin,
      handleProfileUpdate,
      handlePostSubmit,
      handleLike,
      handleCommentSubmit,
      handleDeletePost,
      handleInputChange,
      handleProfileChange,
      handleNewPostChange,
      updateCommentValue
    }),
    [
      mode,
      section,
      token,
      user,
      posts,
      authForm,
      profileForm,
      newPost,
      commentValues,
      message,
      loading,
      isAuthenticated,
      authChecked,
      clearAuth,
      handleRegister,
      handleLogin,
      handleProfileUpdate,
      handlePostSubmit,
      handleLike,
      handleCommentSubmit,
      handleDeletePost,
      handleInputChange,
      handleProfileChange,
      handleNewPostChange,
      updateCommentValue
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
