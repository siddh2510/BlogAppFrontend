import { useAppContext } from '../contexts/useAppContext.jsx';
import PostCard from './PostCard.jsx';

function PostFeed() {
  const {
    user,
    posts,
    loading,
    newPost,
    handleNewPostChange,
    handlePostSubmit,
    commentValues,
    updateCommentValue,
    handleCommentSubmit,
    handleLike,
    handleDeletePost
  } = useAppContext();

  return (
    <section className="panel feed-panel">
      <div className="page-header">
        <div>
          <p className="page-step">Step 4</p>
          <h2>Ask for a new post</h2>
          <p className="page-note">Share an image update, then watch friends like and comment.</p>
        </div>
      </div>

      <form className="post-form" onSubmit={handlePostSubmit}>
        <div className="form-grid">
          <label>
            Title
            <input type="text" name="title" value={newPost.title} onChange={handleNewPostChange} placeholder="Post title" />
          </label>
          <label>
            Image
            <input type="file" name="image" accept="image/*" onChange={handleNewPostChange} />
          </label>
          <label className="full-width">
            Description
            <textarea
              name="description"
              value={newPost.description}
              onChange={handleNewPostChange}
              placeholder="Write a caption or story"
              rows="4"
            />
          </label>
        </div>
        <button type="submit" className="primary-button">
          Publish post
        </button>
      </form>

      {loading && <p className="loading-text">Loading posts...</p>}

      <div className="posts-grid">
        {posts.length === 0 && !loading && <div className="empty-state">No posts yet. Create your first story.</div>}
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            userId={user?._id}
            commentValue={commentValues[post._id]}
            onCommentChange={updateCommentValue}
            onCommentSubmit={handleCommentSubmit}
            onLike={handleLike}
            onDelete={handleDeletePost}
          />
        ))}
      </div>
    </section>
  );
}

export default PostFeed;
