
import Navbar_section from "../components/Navbar_section";
import Footer from "../components/Footer";

function About() {
  return (
    <>
      <Navbar_section />

      <section className="container py-5">
        <div className="row align-items-center g-4">
          <div className="col-md-6">
            <span className="badge bg-warning text-dark mb-3">
              About SkillSwap
            </span>

            <h1 className="fw-bold">
              Share Your Skills,
              <span className="text-warning"> Grow Together.</span>
            </h1>

            <p className="text-secondary mt-3">
              SkillSwap is a skill-sharing platform where people can teach what
              they know and learn something new from others.
            </p>

            <p className="text-secondary">
              Our mission is to make learning accessible, collaborative and
              enjoyable for everyone.
            </p>
          </div>

          <div className="col-md-6">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800"
              alt="Team learning together"
              className="img-fluid rounded-4 shadow"
            />
          </div>
        </div>

        <div className="text-center mt-5">
          <h2 className="fw-bold">Why Choose SkillSwap?</h2>

          <div className="row g-4 mt-3">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-people fs-1 text-warning"></i>
                <h5 className="mt-3">Community</h5>
                <p className="text-secondary mb-0">
                  Connect with learners and teachers.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-lightbulb fs-1 text-warning"></i>
                <h5 className="mt-3">Learn New Skills</h5>
                <p className="text-secondary mb-0">
                  Discover and learn new skills from others.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card border-0 shadow-sm p-4 h-100">
                <i className="bi bi-arrow-left-right fs-1 text-warning"></i>
                <h5 className="mt-3">Skill Exchange</h5>
                <p className="text-secondary mb-0">
                  Teach your skills and learn in return.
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
