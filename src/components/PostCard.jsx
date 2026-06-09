function PostCard({ post, userId, commentValue, onCommentChange, onCommentSubmit, onLike, onDelete }) {
  return (
    <article className="post-card">
      <div className="post-header">
        <div>
          <strong>{post.author?.username || 'Unknown'}</strong>
          <p>{new Date(post.createdAt).toLocaleString()}</p>
        </div>
        {post.author?._id === userId && (
          <button className="text-button" onClick={() => onDelete(post._id)}>
            Delete
          </button>
        )}
      </div>

      {post.image && <img className="post-image" src={post.image} alt={post.title} />}

      <div className="post-body">
        <h3>{post.title}</h3>
        <p>{post.description}</p>
      </div>

      <div className="post-actions">
        <button className="like-button" onClick={() => onLike(post._id)}>
          ❤️ {post.likes?.length || 0}
        </button>
        <span>{post.comments?.length || 0} comments</span>
      </div>

      <div className="comments-section">
        {post.comments?.map((comment) => (
          <div key={comment._id} className="comment-row">
            <strong>{comment.username}</strong>
            <span>{comment.text}</span>
          </div>
        ))}
        <form onSubmit={(event) => onCommentSubmit(event, post._id)} className="comment-form">
          <input
            type="text"
            placeholder="Write a comment..."
            value={commentValue || ''}
            onChange={(event) => onCommentChange(post._id, event.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </article>
  );
}

export default PostCard;
