function HowItWorks({ studentMode = false }) {
  const studentSteps = [
    {
      icon: "bi-search",
      title: "Explore",
      description: "Find skills to learn.",
    },
    {
      icon: "bi-send-fill",
      title: "Request",
      description: "Request a teacher.",
    },
    {
      icon: "bi-play-btn-fill",
      title: "Learn",
      description: "Learn and practice.",
    },
    {
      icon: "bi-trophy-fill",
      title: "Grow",
      description: "Grow with the community.",
    },
  ];

  if (studentMode) {
    return (
      <section className="how-section student-how-section" id="how-it-works">
        <div className="container">
          <h2>How It Works?</h2>
          <div className="student-steps-grid">
            {studentSteps.map((step, index) => (
              <article className="student-step" key={step.title}>
                <span className="student-step-icon">
                  <i className={`bi ${step.icon}`}></i>
                </span>
                <div>
                  <h3>
                    {index + 1}. {step.title}
                  </h3>
                  <p>{step.description}</p>
                </div>
                {index < studentSteps.length - 1 && (
                  <i className="bi bi-arrow-right student-step-arrow"></i>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const steps = [
    {
      number: "01",
      icon: "bi-person-plus-fill",
      title: "Join SkillSwap",
      description:
        "Create your account and showcase your talents, interests and learning goals.",
      tag: "Get Started",
    },
    {
      number: "02",
      icon: "bi-lightbulb-fill",
      title: "Share Your Skills",
      description:
        "Add the skills you can teach and discover what you want to learn from others.",
      tag: "Share Knowledge",
    },
    {
      number: "03",
      icon: "bi-people-fill",
      title: "Find Your Match",
      description:
        "Connect with learners who have the skills you need and need the skills you have.",
      tag: "Build Connections",
    },
    {
      number: "04",
      icon: "bi-arrow-left-right",
      title: "Exchange & Grow",
      description:
        "Start exchanging knowledge, collaborate and grow together without limits.",
      tag: "Learn Together",
    },
  ];

  return (
    <section className="how-section" id="how-it-works">
      <div className="container">
        {/* Section Heading */}
        <div className="how-heading">
          <span className="heading-line"></span>

          <div>
            <span className="how-subtitle">YOUR JOURNEY STARTS HERE</span>
            <h2>How SkillSwap Works?</h2>
            <p>Learn something new. Share what you know. Grow together.</p>
          </div>

          <span className="heading-line"></span>
        </div>

        {/* Journey Steps */}
        <div className="row how-steps">
          {steps.map((step, index) => (
            <div className="col-lg-3 col-md-6" key={step.number}>
              <div className="journey-card">
                {/* Number */}
                <div className="journey-top">
                  <span className="journey-number">{step.number}</span>

                  {index !== steps.length - 1 && (
                    <span className="journey-connector">
                      <i className="bi bi-arrow-right"></i>
                    </span>
                  )}
                </div>

                {/* Icon */}
                <div className="journey-icon">
                  <i className={`bi ${step.icon}`}></i>
                </div>

                {/* Content */}
                <h4>{step.title}</h4>

                <p>{step.description}</p>

                {/* Tag */}
                <span className="journey-tag">
                  <i className="bi bi-check-circle-fill"></i>
                  {step.tag}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Message */}
        <div className="how-bottom">
          <div className="how-bottom-icon">
            <i className="bi bi-stars"></i>
          </div>

          <div>
            <h5>Knowledge is better when shared!</h5>
            <p>Everyone has something to teach and something to learn.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
