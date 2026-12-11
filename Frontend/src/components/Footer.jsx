
import { Container } from "react-bootstrap";
import { useSiteContent } from "../content/siteContentState";
import AnimatedText from "./AnimatedText";

function Footer() {
  const content = useSiteContent();
  return (
    <footer className="site-footer" id="footer">
      <Container>
        <div className="footer-main">

          {/* Brand Section */}
          <div className="footer-brand" style={{ animationDelay: "0ms" }}>
            <a href="#home" className="brand footer-logo">
              <span className="brand-mark">
                <i className="bi bi-arrow-left-right"></i>
              </span>
              <AnimatedText>
                Skill<span className="orange">Swap</span>
              </AnimatedText>
            </a>

            <small>
              <AnimatedText>
                {content.home_footer_tagline ?? "Learn. Share. Grow."}
              </AnimatedText>
            </small>

            <p>
              <AnimatedText>
                {content.home_footer_description ??
                  "A skill exchange platform for learners and creators worldwide."}
              </AnimatedText>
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
          <div className="footer-column" style={{ animationDelay: "140ms" }}>
            <h3>
              <AnimatedText>
                {content.home_footer_quick_links_heading ?? "Quick Links"}
              </AnimatedText>
            </h3>

            <a href="#home"><AnimatedText>Home</AnimatedText></a>
            <a href="#categories"><AnimatedText>Explore</AnimatedText></a>
            <a href="#experts"><AnimatedText>About</AnimatedText></a>
            <a href="#footer"><AnimatedText>Contact</AnimatedText></a>
            <a href="#footer"><AnimatedText>FAQs</AnimatedText></a>
          </div>

          {/* Resources */}
          <div className="footer-column" style={{ animationDelay: "280ms" }}>
            <h3>
              <AnimatedText>
                {content.home_footer_resources_heading ?? "Resources"}
              </AnimatedText>
            </h3>

            <a href="#footer"><AnimatedText>Help Center</AnimatedText></a>
            <a href="#footer"><AnimatedText>Community</AnimatedText></a>
            <a href="#footer"><AnimatedText>Blog</AnimatedText></a>
            <a href="#footer"><AnimatedText>Terms &amp; Conditions</AnimatedText></a>
            <a href="#footer"><AnimatedText>Privacy Policy</AnimatedText></a>
          </div>

        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <span>
            <AnimatedText>
              {content.home_footer_copyright ??
                "© 2025 SkillSwap. All rights reserved."}
            </AnimatedText>
          </span>

          <span><AnimatedText>Made with ❤️ for Harsh</AnimatedText></span>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
