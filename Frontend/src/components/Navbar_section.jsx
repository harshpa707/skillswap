
import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { RiAccountCircleLine } from "react-icons/ri";

function Navbar_section() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const navigate = useNavigate();

  // Check Login Status
  useEffect(() => {
    const checkLogin = () => {
      const loginStatus = localStorage.getItem("isLoggedIn");

      setIsLoggedIn(loginStatus === "true");
    };

    checkLogin();

    // Listen for login/logout changes
    window.addEventListener("authChange", checkLogin);
    window.addEventListener("storage", checkLogin);

    return () => {
      window.removeEventListener("authChange", checkLogin);
      window.removeEventListener("storage", checkLogin);
    };
  }, []);

  // Close Mobile Menu
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm site-navbar">
      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand fw-bold" to="/" onClick={closeMenu}>
          <span className="text-warning">Skill</span>Swap
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="mainNavbar"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation"
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div
          className={`collapse navbar-collapse${isMenuOpen ? " show" : ""}`}
          id="mainNavbar"
        >
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

            {/* Home */}
            <li className="nav-item">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeMenu}
              >
                Home
              </NavLink>
            </li>

            {/* Explore */}
            <li className="nav-item">
              <NavLink
                to="/explore"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeMenu}
              >
                Explore
              </NavLink>
            </li>

            {/* About */}
            <li className="nav-item">
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeMenu}
              >
                About
              </NavLink>
            </li>

            {/* Contact */}
            <li className="nav-item">
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                onClick={closeMenu}
              >
                Contact
              </NavLink>
            </li>

            {isLoggedIn && (
              <li className="nav-item">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  onClick={closeMenu}
                >
                  Dashboard
                </NavLink>
              </li>
            )}

            {/* Login / Profile */}
            <li className="nav-item">

              {isLoggedIn ? (

                <div className="d-flex align-items-center">
                  {/* Profile Icon */}
                  <button
                    type="button"
                    className="btn border-0 p-1"
                    title="My Profile"
                    aria-label="My Profile"
                    onClick={() => {
                      closeMenu();
                      navigate("/profile");
                    }}
                  >
                    <RiAccountCircleLine
                      size={34}
                      className="text-warning"
                    />
                  </button>
                </div>

              ) : (

                <Link
                  to="/login"
                  className="btn btn-warning px-4"
                  onClick={closeMenu}
                >
                  Login
                </Link>

              )}

            </li>

          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar_section;
