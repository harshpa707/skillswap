
import Navbar_section from "../components/Navbar_section";
import Footer from "../components/Footer";
import aboutImage from "../assets/Share Your Skills, Grow Together..jpg";
import { useSiteContent } from "../content/siteContentState";

function About() {
  const content = useSiteContent();
  return (
    <>
      <Navbar_section />

      <section className="container py-5 about-page">
        <div className="row align-items-center g-4">
          <div className="col-md-6">
            <span className="badge bg-warning text-dark mb-3">
              About SkillSwap
            </span>

            <h1 className="fw-bold">
              {content.about_title ?? (
                <>
                  Share Your Skills,
                  <span className="text-warning"> Grow Together.</span>
                </>
              )}
            </h1>

            <p className="text-secondary mt-3">
              {content.about_description ??
                "SkillSwap brings learners and teachers together to exchange practical skills, share knowledge, and build confidence."}
            </p>

            <p className="text-secondary">
              {content.about_description_two ??
                "Teach what you know, discover what you want to learn, and grow through collaboration with a supportive community."}
            </p>
          </div>

          <div className="col-md-6">
            <img
              src={content.about_image || aboutImage}
              alt="Learners collaborating and sharing skills in a workshop"
              className="img-fluid rounded-4 shadow about-image"
            />
          </div>
        </div>

        <div className="text-center mt-5">
          <h2 className="fw-bold">
            {content.about_why_heading ?? "Why Choose SkillSwap?"}
          </h2>

          <div className="row g-4 mt-3">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-people fs-1 text-warning"></i>
                <h5 className="mt-3">
                  {content.about_card_1_title ?? "Community"}
                </h5>
                <p className="text-secondary mb-0">
                  {content.about_card_1_description ??
                    "Meet supportive learners and people ready to teach."}
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-lightbulb fs-1 text-warning"></i>
                <h5 className="mt-3">
                  {content.about_card_2_title ?? "Learn New Skills"}
                </h5>
                <p className="text-secondary mb-0">
                  {content.about_card_2_description ??
                    "Explore practical skills at your own pace."}
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-arrow-left-right fs-1 text-warning"></i>
                <h5 className="mt-3">
                  {content.about_card_3_title ?? "Skill Exchange"}
                </h5>
                <p className="text-secondary mb-0">
                  {content.about_card_3_description ??
                    "Share what you know and learn something in return."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default About;
