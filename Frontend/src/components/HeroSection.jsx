
import studentHero from "../assets/Learn, Grow,Success.png";
import { useNavigate } from "react-router-dom";
import { useSiteContent } from "../content/siteContentState";
import AnimatedText from "./AnimatedText";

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
                  <AnimatedText>
                    {content.student_hero_title_one ?? "Learn New Skills"}
                  </AnimatedText>
                  <br />
                  by{" "}
                  <span>
                    <AnimatedText>
                      {content.student_hero_title_two ?? "Sharing Yours"}
                    </AnimatedText>
                  </span>
                </h1>

                <p className="hero-description">
                  <AnimatedText>
                    {content.student_hero_description ??
                      "Connect with expert teachers and learn anything — anytime, for free!"}
                  </AnimatedText>
                </p>
              </>
            ) : teacherMode ? (
              <>
                <h1 className="hero-title">
                  <AnimatedText>
                    {content.teacher_hero_title_one ?? "Teach Your Skills"}
                  </AnimatedText>
                  <br />
                  &amp;{" "}
                  <span>
                    <AnimatedText>
                      {content.teacher_hero_title_two ?? "Inspire Others"}
                    </AnimatedText>
                  </span>
                </h1>

                <p className="hero-description">
                  <AnimatedText>
                    {content.teacher_hero_description ??
                      "Share your expertise, help learners, and grow your professional presence."}
                  </AnimatedText>
                </p>
              </>
            ) : (
              <>
                <div className="hero-badge">
                  <AnimatedText>
                    {content.home_hero_badge ?? "Learn · Share · Grow"}
                  </AnimatedText>
                </div>

                <h1 className="hero-title">
                  <AnimatedText>
                    {content.home_hero_title ?? (
                      <>
                        Skill<span>Swap</span>
                      </>
                    )}
                  </AnimatedText>
                </h1>

                <h2 className="hero-subtitle">
                  {(content.home_hero_subtitle ?? "Exchange Skills,\nGrow Together")
                    .split("\n")
                    .map((line, index) => (
                      <span key={`${line}-${index}`}>
                        {index > 0 && <br />}
                        <AnimatedText>{line}</AnimatedText>
                      </span>
                    ))}
                </h2>

                <p className="hero-description">
                  <AnimatedText>
                    {content.home_hero_description ??
                      "A platform where you can teach what you know and learn what you want."}
                  </AnimatedText>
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
                    <AnimatedText>
                      {content.student_hero_primary_button ?? "Explore Teachers"}
                    </AnimatedText>
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    <AnimatedText>
                      {content.student_hero_secondary_button ?? "Browse Skills"}
                    </AnimatedText>
                  </button>
                </>
              ) : teacherMode ? (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/my-skills")}
                  >
                    <AnimatedText>
                      {content.teacher_hero_primary_button ?? "Start Teaching"}
                    </AnimatedText>
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={() => navigate("/dashboard")}
                  >
                    <AnimatedText>
                      {content.teacher_hero_secondary_button ?? "View Dashboard"}
                    </AnimatedText>
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="get-started-btn"
                    onClick={() => navigate("/signup")}
                  >
                    <AnimatedText>
                      {content.home_hero_primary_button ?? "Get Started"}
                    </AnimatedText>
                    <i className="bi bi-arrow-right"></i>
                  </button>

                  <button
                    className="explore-btn"
                    onClick={handleExplore}
                  >
                    <AnimatedText>
                      {content.home_hero_secondary_button ?? "Explore Skills"}
                    </AnimatedText>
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
