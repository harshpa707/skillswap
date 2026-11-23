import { Button, Container } from "react-bootstrap";
import public1 from "../assets/public1.jpg"
import public2 from "../assets/public2.jpg"
import public3 from "../assets/public3.jpg"
import public4 from "../assets/public4.jpg"
const experts = [
  {
    name: "Rohit Sharma",
    role: "Full Stack Dev",
    rating: "4.9 (120)",
    image: public1,
  },
  {
    name: "Priya Verma",
    role: "Data Science",
    rating: "4.8 (98)",
    image: public2,
  },
  {
    name: "Aman Singh",
    role: "Python Developer",
    rating: "4.7 (85)",
    image: public3,
  },
  {
    name: "Sneha Gupta",
    role: "UI/UX Designer",
    rating: "4.8 (76)",
    image: public4,
  },
];

function TopExperts() {
  return (
    <section className="experts-section section-block" id="experts">
      <Container >
        <div className="experts-intro">
          <span className="eyebrow">Top Learners</span>
          <h2>
            Our Top
            <br />
            Skill Experts
          </h2>
          <p>Learn from the best in our community.</p>
          <Button className="orange-btn">
            View All <i className="bi bi-arrow-right" />
          </Button>
        </div>
        <div className="experts-grid">
          {experts.map((expert) => (
            <article className="expert-card" key={expert.name}>
              <img src={expert.image} alt={expert.name} />
              <h3>{expert.name}</h3>
              <p>{expert.role}</p>
              <div className="rating">
                <i className="bi bi-star-fill" /> {expert.rating}
              </div>
              <Button variant="outline-warning">Connect</Button>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default TopExperts;
