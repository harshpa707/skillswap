import { useSiteContent } from "../content/siteContentState";

function AuthLayout({ children }) {
  const content = useSiteContent();
  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        {/* LEFT SIDE */}
        <div className="auth-left">
          <div className="brand-logo">
            <i className="bi bi-arrow-left-right"></i>
          </div>

          <h2>{content.auth_brand_name ?? "SkillSwap"}</h2>

          <p>
            {(content.auth_brand_tagline ??
              "Exchange Skills,\nUnlock New Opportunities")
              .split("\n")
              .map((line, index) => (
                <span key={`${line}-${index}`}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
          </p>

          <div className="illustration">
            <i className="bi bi-lightbulb"></i>

            <div className="book-icon">
              <i className="bi bi-journal-bookmark-fill"></i>
            </div>
          </div>

          <div className="features">
            <div>
              <i className="bi bi-check-circle-fill"></i>
              {content.auth_feature_1 ?? "Learn from Experts"}
            </div>

            <div>
              <i className="bi bi-check-circle-fill"></i>
              {content.auth_feature_2 ?? "Share Your Skills"}
            </div>

            <div>
              <i className="bi bi-check-circle-fill"></i>
              {content.auth_feature_3 ?? "Grow Together"}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="auth-right">{children}</div>
      </div>
    </div>
  );
}

export default AuthLayout;
