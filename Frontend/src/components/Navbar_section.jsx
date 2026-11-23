
// import images from "../assets/images.jpg";
// import { useNavigate } from "react-router-dom";

// function Navbar_section() {
//   const navigate = useNavigate();

//   return (
//     <nav className="navbar navbar-expand-lg navbar-light custom-navbar">
//       <div className="container">

//         {/* Logo */}
//         <a
//           className="navbar-brand logo-container"
//           href="/"
//           onClick={(e) => {
//             e.preventDefault();
//             navigate("/");
//           }}
//         >
//           <img src={images} alt="SkillSwap Logo" className="logo-img" />

//           <span className="brand-name">
//             Skill<span>Swap</span>
//           </span>
//         </a>

//         {/* Toggle Button */}
//         <button
//           className="navbar-toggler"
//           type="button"
//           data-bs-toggle="collapse"
//           data-bs-target="#navbarSupportedContent"
//           aria-controls="navbarSupportedContent"
//           aria-expanded="false"
//           aria-label="Toggle navigation"
//         >
//           <span className="navbar-toggler-icon"></span>
//         </button>

//         <div className="collapse navbar-collapse" id="navbarSupportedContent">

//           {/* Navigation Links */}
//           <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
//             <li className="nav-item">
//               <a className="nav-link active" href="/#home">
//                 Home
//               </a>
//             </li>

//             <li className="nav-item">
//               <a className="nav-link" href="/#categories">
//                 Explore
//               </a>
//             </li>

//             <li className="nav-item">
//               <a className="nav-link" href="/#experts">
//                 About
//               </a>
//             </li>

//             <li className="nav-item">
//               <a className="nav-link" href="/#footer">
//                 Contact
//               </a>
//             </li>
//           </ul>

//           {/* Right Section */}
//           <div className="navbar-right">

//             <div className="search-box">
//               <i className="bi bi-search"></i>
//               <input type="search" placeholder="Search skills..." />
//             </div>

//             <div className="notification">
//               <i className="bi bi-bell"></i>
//               <span className="notification-badge">2</span>
//             </div>

//             {/* Auth Buttons */}
//             <div className="auth-buttons">
//               <button
//                 type="button"
//                 className="login-btn"
//                 onClick={() => navigate("/login")}
//               >
//                 Login
//               </button>

//               <button
//                 type="button"
//                 className="signup-btn"
//                 onClick={() => navigate("/signup")}
//               >
//                 Sign Up
//               </button>
//             </div>

//           </div>
//         </div>
//       </div>
//     </nav>
//   );
// }

// export default Navbar_section;



import { Link, NavLink } from "react-router-dom";

function Navbar_section() {
  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm">
      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand fw-bold" to="/">
          <span className="text-warning">Skill</span>Swap
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div
          className="collapse navbar-collapse"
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
              >
                Contact
              </NavLink>
            </li>

            {/* Login */}
            <li className="nav-item">
              <Link to="/login" className="btn btn-warning px-4">
                Login
              </Link>
            </li>

          </ul>
        </div>

      </div>
    </nav>
  );
}

export default Navbar_section;
