import { civicPrompts } from "@/lib/mockResponses";

type HeroProps = {
  onOpenAssistant: () => void;
  onSelectPrompt: (prompt: string) => void;
};

export default function Hero({ onOpenAssistant, onSelectPrompt }: HeroProps) {
  return (
    <div className="hero-grid">
      <div>
        <div className="eyebrow">
          <span className="pulse-dot" />
          <span>NYC civic intelligence</span>
        </div>

        <h1 id="discover-title" className="display-title" style={{ color: "#fff" }}>
          Your AI Copilot for New York City
        </h1>

        <p className="copy">
          Ask natural questions and instantly discover libraries, food pantries, parks,
          healthcare, transit information, housing resources, and other public services near you.
        </p>

        <div className="mt-8">
          <button className="primary-button" type="button" onClick={onOpenAssistant} data-open-assistant>
            Start Exploring NYC
          </button>
        </div>

        <div className="prompt-list" aria-label="Suggested civic questions">
          {civicPrompts.map((prompt) => (
            <button key={prompt} type="button" className="prompt-chip" data-prompt onClick={() => onSelectPrompt(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <div className="tech-badges" aria-label="Powered by partner services">
          <span className="tech-label">Powered by</span>
          <span>OpenAI</span>
          <span>Google Maps</span>
          <span>NYC Open Data</span>
        </div>
      </div>

      <aside className="glass-panel signal-panel" aria-labelledby="signals-title">
        <p className="eyebrow" style={{ margin: 0 }}>Live neighborhood signal</p>
        <h2 id="signals-title" style={{ marginTop: "0.5rem", marginBottom: "0.25rem", fontSize: "24px" }}>
          Recommended for you now
        </h2>

        <div className="mt-3">
          <div className="signal-row">
            <div className="signal-icon" aria-hidden="true">
              <span className="signal-emoji">📚</span>
            </div>
            <div>
              <p className="m-0 font-semibold text-sm" style={{ color: "#fff" }}>
                Queens Public Library
              </p>
              <p className="signal-copy">Open until 8 PM · 0.4 miles away</p>
            </div>
          </div>

          <div className="signal-row">
            <div className="signal-icon" aria-hidden="true">
              <span className="signal-emoji">🍽</span>
            </div>
            <div>
              <p className="m-0 font-semibold text-sm" style={{ color: "#fff" }}>
                Community Food Pantry
              </p>
              <p className="signal-copy">Open now · 0.7 miles away</p>
            </div>
          </div>

          <div className="signal-row">
            <div className="signal-icon" aria-hidden="true">
              <span className="signal-emoji">🏥</span>
            </div>
            <div>
              <p className="m-0 font-semibold text-sm" style={{ color: "#fff" }}>
                NYC Health Clinic
              </p>
              <p className="signal-copy">Appointments available · 1.1 miles away</p>
            </div>
          </div>

          <div className="signal-row">
            <div className="signal-icon" aria-hidden="true">
              <span className="signal-emoji">🚇</span>
            </div>
            <div>
              <p className="m-0 font-semibold text-sm" style={{ color: "#fff" }}>
                Subway Status
              </p>
              <p className="signal-copy">No major delays on nearby lines</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
