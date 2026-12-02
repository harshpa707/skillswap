
import teacherPortrait from "../assets/shraddha.jpg";
import studentHero from "../assets/Learn, Grow,Success.png";
import { useNavigate } from "react-router-dom";

function HeroSection({ studentMode = false, teacherMode = false }) {
  const navigate = useNavigate();

  const handleExplore = () => {
    navigate("/#categories");
  };

  // Select Hero Image
  const heroImage = teacherMode ? teacherPortrait : studentHero;

  return (
    <section
      className={`hero-section${
        studentMode
          ? " student-hero"
          : teacherMode
          ? " teacher-hero"
          : ""
      }`}
      id="home"
    >
      <div className="container">
        <div className="row align-items-center">

          {/* Left Content */}
          <div className="col-lg-6 hero-content">

            {studentMode ? (
              <>
                <h1 className="hero-title">
                  Learn New Skills
                  <br />
                  by <span>Sharing Yours</span>
                </h1>

                <p className="hero-description">
                  Connect with expert teachers and learn anything — anytime,
                  for free!
                </p>
              </>
            ) : teacherMode ? (
              <>
                <h1 className="hero-title">
                  Teach Your Skills
                  <br />
                  &amp; <span>Inspire Others</span>
                </h1>

                <p className="hero-description">
                  Share your expertise, help learners, and grow your
                  professional presence.
                </p>
              </>
            ) : (
              <>
                <div className="hero-badge">
                  Learn · Share · Grow
                </div>

                <h1 className="hero-title">
                  Skill<span>Swap</span>
                </h1>

                <h2 className="hero-subtitle">
                  Exchange Skills,
                  <br />
                  Grow Together
                </h2>

                <p className="hero-description">
                  A platform where you can teach what you know and learn
                  what you want.
                </p>
              </>
            )}

            {/* Buttons */}
            <div className="hero-buttons">

              {studentMode ? (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/explore/all")}
                  >
                    Explore Teachers
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    Browse Skills
                  </button>
                </>
              ) : teacherMode ? (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/my-skills")}
                  >
                    Start Teaching
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={() => navigate("/dashboard")}
                  >
                    View Dashboard
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/signup")}
                  >
                    Get Started
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    Explore Skills
                  </button>
                </>
              )}

            </div>
          </div>

          {/* Right Illustration */}
          <div
            className={`col-lg-6 hero-image-section${
              studentMode
                ? " student-hero-image"
                : teacherMode
                ? " teacher-hero-image"
                : ""
            }`}
          >
            <img
              src={heroImage}
              alt={
                teacherMode
                  ? "SkillSwap teacher"
                  : "SkillSwap student learning and sharing skills"
              }
              className="hero-image"
            />
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
