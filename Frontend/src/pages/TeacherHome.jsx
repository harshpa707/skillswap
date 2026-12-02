import Navbar_section from "../components/Navbar_section";
import HeroSection from "../components/HeroSection";
import TopExperts from "../components/TopExperts";
import Footer from "../components/Footer";

const reasonsToTeach = [
  {
    icon: "bi-award-fill",
    title: "Showcase Expertise",
    description: "Share what you know with a curious community.",
  },
  {
    icon: "bi-people-fill",
    title: "Grow Your Audience",
    description: "Meet learners who are excited to grow.",
  },
  {
    icon: "bi-stars",
    title: "Earn Recognition",
    description: "Build your profile as you help others.",
  },
  {
    icon: "bi-calendar-check",
    title: "Teach Anytime",
    description: "Choose a schedule that works for you.",
  },
];

const teacherBenefits = [
  {
    icon: "bi-lightbulb-fill",
    title: "Share Your Expertise",
    description: "List the skills you teach so learners can find what you offer.",
  },
  {
    icon: "bi-people-fill",
    title: "Connect with Learners",
    description: "Receive learning requests and start skill-sharing conversations.",
  },
  {
    icon: "bi-person-vcard-fill",
    title: "Grow Your Profile",
    description: "Build experience and recognition as you teach.",
  },
  {
    icon: "bi-calendar-check-fill",
    title: "Teach at Your Pace",
    description: "Manage the skills you offer and share knowledge on your terms.",
  },
];

const teachingSteps = [
  {
    title: "Create Your Profile",
    description: "Add your skills and experience.",
  },
  {
    title: "List a Skill",
    description: "Create a skill learners can discover.",
  },
  {
    title: "Connect with Learners",
    description: "Review requests and start a conversation.",
  },
  {
    title: "Grow Your Impact",
    description: "Share knowledge and support your community.",
  },
];

function TeacherHome() {
  return (
    <div className="teacher-home">
      <Navbar_section memberMode />

      <main>
        <HeroSection teacherMode />

        <section className="teacher-reasons">
          <div className="container">
            <h2>Why Teach on SkillSwap?</h2>
            <div className="teacher-reasons-grid">
              {reasonsToTeach.map((reason) => (
                <article className="teacher-reason" key={reason.title}>
                  <span className="teacher-reason-icon">
                    <i className={`bi ${reason.icon}`}></i>
                  </span>
                  <h3>{reason.title}</h3>
                  <p>{reason.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="teacher-tools container">
          <aside className="teacher-benefits">
            <h2>Teacher Benefits</h2>
            <div className="teacher-benefits-grid">
              {teacherBenefits.map((benefit) => (
                <article className="teacher-benefit-item" key={benefit.title}>
                  <span className="teacher-benefit-icon" aria-hidden="true">
                    <i className={`bi ${benefit.icon}`}></i>
                  </span>
                  <span className="teacher-benefit-copy">
                    <strong>{benefit.title}</strong>
                    <span>{benefit.description}</span>
                  </span>
                </article>
              ))}
            </div>
            <a className="teacher-benefits-link" href="#teacher-steps">
              Know More <i className="bi bi-arrow-down"></i>
            </a>
          </aside>
        </section>

        <TopExperts teacherMode />

        <section className="teacher-steps" id="teacher-steps">
          <div className="container">
            <h2>Start Teaching in 4 Easy Steps</h2>
            <div className="teacher-steps-grid">
              {teachingSteps.map((step, index) => (
                <article className="teacher-step" key={step.title}>
                  <span className="teacher-step-number">{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default TeacherHome;
