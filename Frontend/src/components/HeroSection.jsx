
import studentHero from "../assets/Learn, Grow,Success.png";
import { useNavigate } from "react-router-dom";
import { useSiteContent } from "../content/siteContentState";

function HeroSection({ studentMode = false, teacherMode = false }) {
  const navigate = useNavigate();
  const content = useSiteContent();

  const handleExplore = () => {
    navigate("/#categories");
  };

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
          <div
            className={`${
              teacherMode ? "col-12" : "col-lg-6"
            } hero-content`}
          >

            {studentMode ? (
              <>
                <h1 className="hero-title">
                  {content.student_hero_title_one ?? "Learn New Skills"}
                  <br />
                  by <span>{content.student_hero_title_two ?? "Sharing Yours"}</span>
                </h1>

                <p className="hero-description">
                  {content.student_hero_description ??
                    "Connect with expert teachers and learn anything — anytime, for free!"}
                </p>
              </>
            ) : teacherMode ? (
              <>
                <h1 className="hero-title">
                  {content.teacher_hero_title_one ?? "Teach Your Skills"}
                  <br />
                  &amp; <span>{content.teacher_hero_title_two ?? "Inspire Others"}</span>
                </h1>

                <p className="hero-description">
                  {content.teacher_hero_description ??
                    "Share your expertise, help learners, and grow your professional presence."}
                </p>
              </>
            ) : (
              <>
                <div className="hero-badge">
                  {content.home_hero_badge ?? "Learn · Share · Grow"}
                </div>

                <h1 className="hero-title">
                  {content.home_hero_title ?? (
                    <>
                      Skill<span>Swap</span>
                    </>
                  )}
                </h1>

                <h2 className="hero-subtitle">
                  {(content.home_hero_subtitle ?? "Exchange Skills,\nGrow Together")
                    .split("\n")
                    .map((line, index) => (
                      <span key={`${line}-${index}`}>
                        {index > 0 && <br />}
                        {line}
                      </span>
                    ))}
                </h2>

                <p className="hero-description">
                  {content.home_hero_description ??
                    "A platform where you can teach what you know and learn what you want."}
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
                    {content.student_hero_primary_button ?? "Explore Teachers"}
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    {content.student_hero_secondary_button ?? "Browse Skills"}
                  </button>
                </>
              ) : teacherMode ? (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/my-skills")}
                  >
                    {content.teacher_hero_primary_button ?? "Start Teaching"}
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={() => navigate("/dashboard")}
                  >
                    {content.teacher_hero_secondary_button ?? "View Dashboard"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/signup")}
                  >
                    {content.home_hero_primary_button ?? "Get Started"}
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    {content.home_hero_secondary_button ?? "Explore Skills"}
                  </button>
                </>
              )}

            </div>
          </div>

          {/* Right Illustration */}
          {!teacherMode && (
            <div
              className={`col-lg-6 hero-image-section${
                studentMode ? " student-hero-image" : ""
              }`}
            >
              <img
                src={content.home_hero_image || studentHero}
                alt="SkillSwap student learning and sharing skills"
                className="hero-image"
              />
            </div>
          )}

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
