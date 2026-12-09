
import { Container } from "react-bootstrap";
import { useSiteContent } from "../content/siteContentState";

import Youfinishit from "../assets/Youfinishit.jpg";
import Writing from "../assets/Writing.jpg";
import Trainings from "../assets/Trainings.jpg";
import SelfLearning from "../assets/Self Learning.jpg";
import Realworldtasks from "../assets/Realworldtasks.jpg";
import Proofofwork from "../assets/Proof of work.png";
import ProgressTracking from "../assets/Progress Tracking.jpg";
import PeerReviews from "../assets/PeerReviews.jpg";
import Community from "../assets/Community.jpg";

const features = [
  {
    title: "You finish it",
    color: "blue",
    image: Youfinishit,
    description:
      "By learning together, you'll stay motivated and finish strong. Together we win.",
    link: "Cohorts",
    number: "01",
  },
  {
    title: "Real world tasks",
    color: "gray",
    image: Realworldtasks,
    description:
      "Real-world challenges that mirror industry expectations and build job-ready skills.",
    link: "Tasks",
    number: "02",
  },
  {
    title: "Peer Reviews",
    color: "gold",
    image: PeerReviews,
    description:
      "Give and receive constructive feedback to improve via collaborative learning.",
    link: "Code Reviews",
    number: "03",
  },
  {
    title: "Community",
    color: "peach",
    image: Community,
    description:
      "Get guidance and grow with our developer community on MasterJI.",
    link: "We write code",
    number: "04",
  },
  {
    title: "Trainings",
    color: "yellow",
    image: Trainings,
    description:
      "We bring industry experts into classes for real-world insights.",
    link: "Start learning",
    number: "05",
  },
  {
    title: "Self Learning",
    color: "sky",
    image: SelfLearning,
    description:
      "We offer in-depth courses for you to learn on your own pace.",
    link: "Udemy",
    number: "06",
  },
  {
    title: "Writing",
    color: "purple",
    image: Writing,
    description:
      "Technical writing shows your grip on tech-stack.",
    link: "Topics",
    number: "07",
  },
  {
    title: "Proof of work",
    color: "pink",
    image: Proofofwork,
    description:
      "Everything you create builds a public portfolio you can proudly share with employers.",
    link: "Learn in public",
    number: "08",
  },
  {
    title: "Progress Tracking",
    color: "green",
    image: ProgressTracking,
    description:
      "Track projects, manage assignments, and monitor your learning progress.",
    link: "Practice",
    number: "09",
  },
];

function Testimonials() {
  const content = useSiteContent();
  return (
    <section className="testimonials-section">
      <Container fluid="xxl">

        <div className="features-heading">
          <span className="features-eyebrow">
            {content.home_features_eyebrow ?? "✦ THE SKILLSWAP EXPERIENCE"}
          </span>

          <h2>
            {content.home_features_heading ??
              "Everything you need to grow together."}
          </h2>

          <p>
            {content.home_features_description ??
              "Learn new skills, collaborate with others and turn your knowledge into real-world experience."}
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature, index) => {
            const title =
              content[`home_feature_${index + 1}_title`] ?? feature.title;
            const description =
              content[`home_feature_${index + 1}_description`] ??
              feature.description;
            const image =
              content[`home_feature_${index + 1}_image`] || feature.image;

            return (
            <article
              className={`feature-card feature-card--${feature.color}`}
              key={feature.title}
            >
              <div className="feature-card-top">
                <span className="feature-number">
                  {feature.number}
                </span>

                <span className="feature-arrow">
                  <i className="bi bi-arrow-up-right"></i>
                </span>
              </div>

              <div className="feature-image">
                <img
                  src={image}
                  alt={title}
                />
              </div>

              <div className="feature-content">
                <h3>{title}</h3>

                <p>{description}</p>

                <a href="#experts" className="feature-link">
                  {feature.link}
                  <i className="bi bi-arrow-right"></i>
                </a>
              </div>
            </article>
          );
          })}
        </div>

        <div className="features-bottom">
          {(content.home_bottom_tagline ?? "Learn · Build · Collaborate · Grow")
            .split(" · ")
            .map((tag, index) => (
              <span key={`${tag}-${index}`}>✦ {tag}</span>
            ))}
        </div>

      </Container>
    </section>
  );
}

export default Testimonials;
