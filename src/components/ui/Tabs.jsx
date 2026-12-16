export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="category-tabs">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`category-tab ${active === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
