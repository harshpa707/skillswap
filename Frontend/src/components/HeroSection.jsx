
import heroIllustration from "../assets/skillswap-hero-illustration (1).png";
import { useNavigate } from "react-router-dom";

function HeroSection() {
  const navigate = useNavigate();

  const handleExplore = () => {
    navigate("/#categories");
  };

  return (
    <section className="hero-section" id="home">
      <div className="container">
        <div className="row align-items-center">

          {/* Left Content */}
          <div className="col-lg-6 hero-content">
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
              A platform where you can teach what you know and learn what you want.
            </p>

            {/* Buttons */}
            <div className="hero-buttons">
              <button
                className="get-started-btn"
                onClick={() => navigate("/signup")}
              >
                Get Started <i className="bi bi-arrow-right"></i>
              </button>

              <button
                className="explore-btn"
                onClick={handleExplore}
              >
                Explore Skills
              </button>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="col-lg-6 hero-image-section">
            <img
              src={heroIllustration}
              alt="Students exchanging skills"
              className="hero-image"
            />
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
