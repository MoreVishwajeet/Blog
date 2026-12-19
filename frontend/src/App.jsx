import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import HomePage from "./pages/HomePage";
import BlogPage from "./pages/BlogPage";
import AddBlogPage from "./pages/AddBlogPage";
import SigninPage from "./pages/SigninPage";
import SignupPage from "./pages/SignupPage";
import './App.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/user/signin" element={<SigninPage />} />
          <Route path="/user/signup" element={<SignupPage />} />
          <Route path="/blog/add-new" element={<AddBlogPage />} />
          <Route path="/blog/:id" element={<BlogPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App
