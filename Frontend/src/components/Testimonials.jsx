import { Container } from "react-bootstrap";

const reviews = [
  {
    quote: "SkillSwap helped me learn Python and now I'm better at coding!",
    name: "Harsh Mehta",
    role: "Student",
    image: "https://randomuser.me/api/portraits/men/52.jpg",
  },
  {
    quote: "I found a great mentor for React. Amazing platform!",
    name: "Sneha Patel",
    role: "Designer",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
  },
  {
    quote: "Easy to connect, easy to learn. Highly recommended!",
    name: "Amit Kumar",
    role: "Student",
    image: "https://randomuser.me/api/portraits/men/75.jpg",
  },
];

function Testimonials() {
  return (
    <section className="testimonials-section section-block">
      <Container fluid="xxl">
        <div className="section-heading">
          <span className="heading-line"></span>

          <div className="heading-content">
            <h2>What Our Users Say</h2>
            <p>Real stories from our SkillSwap community</p>
          </div>

          <span className="heading-line"></span>
        </div>

        <div className="reviews-grid">
          {reviews.map((review) => (
            <article className="review-card" key={review.name}>
              <div className="quote-mark">“</div>

              <p className="review-quote">{review.quote}</p>

              <div className="review-person">
                <img src={review.image} alt={review.name} />

                <div className="review-user-info">
                  <strong>{review.name}</strong>
                  <small>{review.role}</small>
                </div>

                <div className="review-stars" aria-label="5 out of 5 stars">
                  ★★★★★
                </div>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Testimonials;
