
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar_section({ memberMode = false }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-light skillswap-navbar">
      <div className="container">

        {/* Brand Logo */}
        <Link
          className="navbar-brand skillswap-brand"
          to="/"
          onClick={closeMenu}
        >
          Skill<span>Swap</span>
          <i className="bi bi-arrow-left-right"></i>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler skillswap-toggler"
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-controls="skillswapNavbar"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Content */}
        <div
          className={`collapse navbar-collapse ${
            isMenuOpen ? "show" : ""
          }`}
          id="skillswapNavbar"
        >

          {/* Navigation Links */}
          <ul className="navbar-nav mb-2 mb-lg-0">

            <li className="nav-item">
              <NavLink
                to="/"
                end
                className="nav-link"
                onClick={closeMenu}
              >
                Home
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/explore"
                className="nav-link"
                onClick={closeMenu}
              >
                Explore
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/about"
                className="nav-link"
                onClick={closeMenu}
              >
                About
              </NavLink>
            </li>

            <li className="nav-item">
              <NavLink
                to="/contact"
                className="nav-link"
                onClick={closeMenu}
              >
                Contact
              </NavLink>
            </li>

          </ul>

          {/* Right Side Buttons */}
          <div className="skillswap-nav-actions">

            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  className="btn skillswap-dashboard-btn"
                  onClick={closeMenu}
                >
                  
                  Dashboard
                </Link>
                

                <Link
                  to="/profile"
                  className="skillswap-profile-btn"
                  onClick={closeMenu}
                  title="My Profile"
                >
                  {currentUser?.profileImage ? (
                    <img
                      src={currentUser.profileImage}
                      alt="Profile"
                    />
                  ) : (
                    <i className="bi bi-person-circle"></i>
                  )}
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn skillswap-login-btn"
                  onClick={closeMenu}
                >
                  Login
                </Link>

                <Link
                  to="/signup"
                  className="btn skillswap-signup-btn"
                  onClick={closeMenu}
                >
                  Join Now
                  <i className="bi bi-arrow-right"></i>
                </Link>
              </>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar_section;
