import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Homepage";
    const fetchBlogs = async () => {
      try {
        const res = await fetch("/api/blog", { credentials: "include" });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to load blogs");
          return;
        }
        setBlogs(data.blogs || []);
      } catch (err) {
        setError(err.message || "Failed to load blogs");
      }
    };
    fetchBlogs();
  }, []);

  return (
    <>
      <Navbar error={error} />
      <div className="container mt-3">
        <div className="row row-cols-4">
          {blogs.map((blog) => (
            <div className="col" key={blog._id}>
              <div className="card blog-card" style={{ width: "18rem" }}>
                <img src={blog.coverImageURL} className="card-img-top" alt="" />
                <div className="card-body">
                  <h5 className="card-title">{blog.title}</h5>
                  <Link to={`/blog/${blog._id}`} className="btn btn-primary">
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
