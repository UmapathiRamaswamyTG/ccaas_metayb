import { useNavigate } from "react-router-dom";

interface AIWelcomeCardProps {
  isAdmin?: boolean;
}

export default function AIWelcomeCard({
  isAdmin = false,
}: AIWelcomeCardProps) {
  const navigate = useNavigate();

  return (
    <section className="md-hero">
      <div className="md-hero-content">
        <div className="md-eyebrow">
          ✦ MEET YOUR AI TEAMMATE
        </div>

        <h2>
          Great demos.
          <br />
          <span>Zero friction.</span>
        </h2>

        <p>
          Deliver intelligent, personalized product
          demonstrations with AI and human expertise.
        </p>

        <div className="md-actions">
          <button
            className="md-primary"
            onClick={() => navigate("/demos")}
          >
            Explore demos →
          </button>

          {isAdmin && (
            <button
              className="md-secondary"
              onClick={() =>
                navigate("/admin/configuration/knowledge?tab=products")
              }
            >
              + Add product
            </button>
          )}
        </div>
      </div>

      <div className="md-ai-container">
        <div className="md-ai-orbit">
          <div className="md-ai-ring" />

          <div className="md-ai-face">
            <div className="md-ai-eyes">
              <i />
              <i />
            </div>

            <div className="md-ai-wave">
              {Array.from({ length: 9 }).map(
                (_, index) => (
                  <i
                    key={index}
                    style={{
                      animationDelay: `${index * 0.12}s`,
                    }}
                  />
                )
              )}
            </div>
          </div>
        </div>

        <div className="md-ai-caption">
          METAMATE AI
        </div>

        <small>Your demo's best teammate.</small>
      </div>
    </section>
  );
}