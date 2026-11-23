

function HowItWorks() {
  return (
   <section className="how-section" id="how-it-works">
      <div className="container">

        {/* Heading */}
        <div className="how-heading">
          <span className="heading-line"></span>

          <div>
            <h2>How SkillSwap Works?</h2>
            <p>Simple steps to start your skill exchange journey</p>
          </div>

          <span className="heading-line"></span>
        </div>

        {/* Steps */}
        <div className="row align-items-center justify-content-center">

          {/* Step 1 */}
          <div className="col-lg-3 col-md-6">
            <div className="step-card">
              <span className="step-number">1</span>

              <div className="step-icon">
                <i className="bi bi-person-plus-fill"></i>
              </div>

              <h5>Create Account</h5>
              <p>Sign up and build your profile.</p>
            </div>
          </div>

          {/* Arrow */}
          <div className="step-arrow">
            <i className="bi bi-chevron-right"></i>
          </div>

          {/* Step 2 */}
          <div className="col-lg-3 col-md-6">
            <div className="step-card">
              <span className="step-number">2</span>

              <div className="step-icon">
                <i className="bi bi-search"></i>
              </div>

              <h5>Explore Skills</h5>
              <p>Find the skills you want to learn.</p>
            </div>
          </div>

          {/* Arrow */}
          <div className="step-arrow">
            <i className="bi bi-chevron-right"></i>
          </div>

          {/* Step 3 */}
          <div className="col-lg-3 col-md-6">
            <div className="step-card">
              <span className="step-number">3</span>

              <div className="step-icon">
                <i className="bi bi-handshake-fill"></i>
              </div>

              <h5>Connect & Exchange</h5>
              <p>Request a skill exchange with others.</p>
            </div>
          </div>

          {/* Arrow */}
          <div className="step-arrow">
            <i className="bi bi-chevron-right"></i>
          </div>

          {/* Step 4 */}
          <div className="col-lg-3 col-md-6">
            <div className="step-card">
              <span className="step-number">4</span>

              <div className="step-icon">
                <i className="bi bi-trophy-fill"></i>
              </div>

              <h5>Learn & Grow</h5>
              <p>Enhance your skills together.</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
