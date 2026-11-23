function AuthLayout({ children }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        {/* LEFT SIDE */}
        <div className="auth-left">
          <div className="brand-logo">
            <i className="bi bi-arrow-left-right"></i>
          </div>

          <h2>SkillSwap</h2>

          <p>
            Exchange Skills,
            <br />
            Unlock New Opportunities
          </p>

          <div className="illustration">
            <i className="bi bi-lightbulb"></i>

            <div className="book-icon">
              <i className="bi bi-journal-bookmark-fill"></i>
            </div>
          </div>

          <div className="features">
            <div>
              <i className="bi bi-check-circle-fill"></i>
              Learn from Experts
            </div>

            <div>
              <i className="bi bi-check-circle-fill"></i>
              Share Your Skills
            </div>

            <div>
              <i className="bi bi-check-circle-fill"></i>
              Grow Together
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="auth-right">{children}</div>
      </div>
    </div>
  );
}

export default AuthLayout;
