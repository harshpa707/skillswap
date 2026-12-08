
import { Container } from "react-bootstrap";

function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <Container>
        <div className="footer-main">

          {/* Brand Section */}
          <div className="footer-brand">
            <a href="#home" className="brand footer-logo">
              <span className="brand-mark">
                <i className="bi bi-arrow-left-right"></i>
              </span>

              <span>
                Skill<span className="orange">Swap</span>
              </span>
            </a>

            <small>Learn. Share. Grow.</small>

            <p>
              A skill exchange platform for learners
              and creators worldwide.
            </p>

            <div className="social-links">
              <a href="#footer" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>

              <a href="#footer" aria-label="Twitter">
                <i className="bi bi-twitter"></i>
              </a>

              <a href="#footer" aria-label="LinkedIn">
                <i className="bi bi-linkedin"></i>
              </a>

              <a href="#footer" aria-label="YouTube">
                <i className="bi bi-youtube"></i>
              </a>

              <a href="#footer" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-column">
            <h3>Quick Links</h3>

            <a href="#home">Home</a>
            <a href="#categories">Explore</a>
            <a href="#experts">About</a>
            <a href="#footer">Contact</a>
            <a href="#footer">FAQs</a>
          </div>

          {/* Resources */}
          <div className="footer-column">
            <h3>Resources</h3>

            <a href="#footer">Help Center</a>
            <a href="#footer">Community</a>
            <a href="#footer">Blog</a>
            <a href="#footer">Terms & Conditions</a>
            <a href="#footer">Privacy Policy</a>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <span>© 2025 SkillSwap. All rights reserved.</span>

          <span>Made with ❤️ for learners</span>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
