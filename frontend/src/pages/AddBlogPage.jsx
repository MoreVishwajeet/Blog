import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function AddBlogPage() {
  const navigate = useNavigate();
  const [coverImage, setCoverImage] = useState(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Add New Blog";
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const formData = new FormData();
    if (coverImage) {
      formData.append("coverImage", coverImage);
    }
    formData.append("title", title);
    formData.append("body", body);

    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.status === 401) {
        navigate("/user/signin");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create blog");
        return;
      }
      navigate(`/blog/${data.blog._id}`);
    } catch (err) {
      setError(err.message || "Failed to create blog");
    }
  };

  return (
    <>
      <Navbar error={error} />
      <div className="container mt-3">
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div className="mb-3">
            <label htmlFor="coverImage" className="form-label">
              Cover Image
            </label>
            <input
              type="file"
              className="form-control"
              id="coverImage"
              name="coverImage"
              aria-describedby="coverImage"
              onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">
              Title
            </label>
            <input
              type="text"
              className="form-control"
              id="title"
              name="title"
              aria-describedby="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="body">Body</label>
            <textarea
              name="body"
              className="form-control"
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            ></textarea>
          </div>
          <div className="mb-3">
            <button className="btn btn-primary" type="submit">
              Submit
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
