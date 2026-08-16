import Icon from "@/components/ui/Icon";

type NavbarProps = {
  onOpenAssistant: () => void;
};

export default function Navbar({ onOpenAssistant }: NavbarProps) {
  return (
    <header className="topbar">
      <div className="brand-wrap">
        <div className="brand-mark" aria-hidden="true">
          <Icon name="mapPin" size={18} />
        </div>
        <span className="brand-name">NeighborAI</span>
      </div>

      <div className="tool-row">
        <span className="badge">NYC city services · live</span>
        <button id="theme-toggle" className="theme-toggle" type="button" aria-pressed="false">
          <Icon name="moon" size={15} />
          <span className="theme-label-dark">Dark</span>
          <span className="theme-label-light">Light</span>
        </button>
        <button className="outline-button" type="button" onClick={onOpenAssistant} data-open-assistant>
          Ask NeighborAI
        </button>
      </div>
    </header>
  );
}
