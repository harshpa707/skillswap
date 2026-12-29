import { useSiteContent } from "../content/siteContentState";

function AuthLayout({ children }) {
  const content = useSiteContent();
  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        {/* LEFT SIDE */}
        <div className="auth-left">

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

        </div>

        {/* RIGHT SIDE */}
        <div className="auth-right">{children}</div>
      </div>
    </div>
  );
}

export default AuthLayout;
