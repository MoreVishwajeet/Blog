import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

export default function BlogPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Blog";
    const fetchBlog = async () => {
      try {
        const res = await fetch(`/api/blog/${id}`, { credentials: "include" });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Blog not found");
          return;
        }
        setBlog(data.blog);
        setComments(data.comments || []);
      } catch (err) {
        setError(err.message || "Failed to load blog");
      }
    };
    fetchBlog();
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`/api/blog/comment/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content }),
      });
      if (res.status === 401) {
        navigate("/user/signin");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add comment");
        return;
      }
      setComments((prev) => [...prev, data.comment]);
      setContent("");
    } catch (err) {
      setError(err.message || "Failed to add comment");
    }
  };

  return (
    <>
      <Navbar error={error} />
      {blog && (
        <>
          <div className="container mt-4">
            <h1>{blog.title}</h1>
            <img src={blog.coverImageURL} width="700px" alt="" />
            <pre className="mt-3">{blog.body}</pre>
          </div>

          <div className="container mt-4">
            <img src={blog.createdBy?.profileImageURL} width="50px" alt="" />{" "}
            {blog.createdBy?.fullName}
          </div>

          <div className="container mt-3">
            <h1>Comments ({comments.length})</h1>
            {user && (
              <form onSubmit={handleAddComment}>
                <div className="mb-3">
                  <input
                    type="text"
                    name="content"
                    className="form-control"
                    placeholder="Enter your comment"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                  <button className="btn btn-sm btn-primary" type="submit">
                    Add
                  </button>
                </div>
              </form>
            )}
            <div className="mt-3">
              {comments.map((comment) => (
                <div key={comment._id}>
                  <img
                    src={comment.createdBy?.profileImageURL}
                    width="50px"
                    alt=""
                  />{" "}
                  {comment.createdBy?.fullName}
                  <pre>{comment.content}</pre>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
