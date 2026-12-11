import Swal from "sweetalert2";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { useSiteContent } from "../content/siteContentState";
import AnimatedText from "./AnimatedText";

function HowItWorks({ studentMode = false }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const content = useSiteContent();

  const studentSteps = [
    {
      icon: "bi-search",
      title: "Explore",
      description: "Find skills to learn.",
      to: "/explore",
    },
    {
      icon: "bi-send-fill",
      title: "Request",
      description: "Request a teacher.",
      to: "/requests",
      requiresAuth: true,
    },
    {
      icon: "bi-play-btn-fill",
      title: "Learn",
      description: "Learn and practice.",
      to: "/messages",
      requiresAuth: true,
    },
    {
      icon: "bi-trophy-fill",
      title: "Grow",
      description: "Grow with the community.",
      to: "/dashboard",
      requiresAuth: true,
    },
  ];

  const handleStepClick = async (event, step) => {
    if (!step.requiresAuth || user) return;

    event.preventDefault();
    const result = await Swal.fire({
      icon: "info",
      title: "Login required",
      text: `Please log in to open ${step.title}.`,
      showCancelButton: true,
      confirmButtonText: "Go to Login",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#0a66c2",
    });

    if (result.isConfirmed) {
      navigate("/login", { state: { from: step.to } });
    }
  };

  if (studentMode) {
    return (
      <section className="how-section student-how-section" id="how-it-works">
        <div className="container">
          <h2>
            <AnimatedText>
              {content.student_how_heading ?? "How It Works?"}
            </AnimatedText>
          </h2>
          <div className="student-steps-grid">
            {studentSteps.map((step, index) => (
              <Link
                className="student-step"
                key={step.title}
                style={{ animationDelay: `${index * 120}ms` }}
                to={step.to}
                onClick={(event) => handleStepClick(event, step)}
                aria-label={`${step.title}: ${step.description}`}
              >
                <span className="student-step-icon">
                  <i className={`bi ${step.icon}`}></i>
                </span>
                <div>
                  <h3>
                    <AnimatedText>
                      {index + 1}. {step.title}
                    </AnimatedText>
                  </h3>
                  <p>
                    <AnimatedText>{step.description}</AnimatedText>
                  </p>
                </div>
                {index < studentSteps.length - 1 && (
                  <i className="bi bi-arrow-right student-step-arrow"></i>
                )}
              </Link>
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
      title: content.home_step_1_title ?? "Join SkillSwap",
      description: content.home_step_1_description ??
        "Create your account and showcase your talents, interests and learning goals.",
      tag: "Get Started",
      to: "/signup",
    },
    {
      number: "02",
      icon: "bi-lightbulb-fill",
      title: content.home_step_2_title ?? "Share Your Skills",
      description: content.home_step_2_description ??
        "Add the skills you can teach and discover what you want to learn from others.",
      tag: "Share Knowledge",
      to: "/my-skills",
      requiresAuth: true,
    },
    {
      number: "03",
      icon: "bi-people-fill",
      title: content.home_step_3_title ?? "Find Your Match",
      description: content.home_step_3_description ??
        "Connect with learners who have the skills you need and need the skills you have.",
      tag: "Build Connections",
      to: "/explore/all",
    },
    {
      number: "04",
      icon: "bi-arrow-left-right",
      title: content.home_step_4_title ?? "Exchange & Grow",
      description: content.home_step_4_description ??
        "Start exchanging knowledge, collaborate and grow together without limits.",
      tag: "Learn Together",
      to: "/dashboard",
      requiresAuth: true,
    },
  ];

  return (
    <section className="how-section" id="how-it-works">
      <div className="container">
        {/* Section Heading */}
        <div className="how-heading">
          <span className="heading-line"></span>

          <div>
            <span className="how-subtitle">
              <AnimatedText>
                {content.home_how_subtitle ?? "YOUR JOURNEY STARTS HERE"}
              </AnimatedText>
            </span>
            <h2>
              <AnimatedText>
                {content.home_how_heading ?? "How SkillSwap Works?"}
              </AnimatedText>
            </h2>
            <p>
              <AnimatedText>
                {content.home_how_description ??
                  "Learn something new. Share what you know. Grow together."}
              </AnimatedText>
            </p>
          </div>

          <span className="heading-line"></span>
        </div>

        {/* Journey Steps */}
        <div className="row how-steps">
          {steps.map((step, index) => (
            <div className="col-lg-3 col-md-6" key={step.number}>
              <Link
                className="journey-card"
                to={step.to}
                style={{ animationDelay: `${index * 120}ms` }}
                onClick={(event) => handleStepClick(event, step)}
                aria-label={`${step.title}: ${step.description}`}
              >
                {/* Number */}
                <div className="journey-top">
                  <span className="journey-number">
                    <AnimatedText>{step.number}</AnimatedText>
                  </span>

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
                <h4>
                  <AnimatedText>{step.title}</AnimatedText>
                </h4>

                <p>
                  <AnimatedText>{step.description}</AnimatedText>
                </p>

                {/* Tag */}
                <span className="journey-tag">
                  <i className="bi bi-check-circle-fill"></i>
                  <AnimatedText>{step.tag}</AnimatedText>
                </span>
              </Link>
            </div>
          ))}
        </div>

        {/* Bottom Message */}
        <div className="how-bottom">
          <div className="how-bottom-icon">
            <i className="bi bi-stars"></i>
          </div>
          <div>
            <h5>
              <AnimatedText>
                {content.home_how_bottom_title ??
                  "Knowledge is better when shared!"}
              </AnimatedText>
            </h5>
            <p>
              <AnimatedText>
                {content.home_how_bottom_description ??
                  "Everyone has something to teach and something to learn."}
              </AnimatedText>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
