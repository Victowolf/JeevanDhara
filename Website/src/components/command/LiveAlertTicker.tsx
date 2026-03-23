const tickerItems = [
  { text: "CRITICAL: Cholera cluster confirmed — Gadag District · 34 cases", level: "critical" },
  { text: "WARNING: Arsenic spike detected — Bijapur Sector 7", level: "warning" },
  { text: "ALERT: Water supply disruption — Dharwad Zone 3", level: "alert" },
  { text: "UPDATE: ASHA deployment confirmed — Ballari District", level: "info" },
  { text: "INFO: AI model retrained — accuracy improved to 91.4%", level: "info" },
  { text: "CRITICAL: Typhoid cases rising — Raichur Block 5 · 37 cases", level: "critical" },
  { text: "WARNING: Chlorine levels critical — Koppal Sector 2", level: "warning" },
  { text: "UPDATE: Emergency ORS shipment dispatched — Gadag Sector 4", level: "info" },
];

const levelColors: Record<string, string> = {
  critical: 'text-red-400',
  warning: 'text-amber-400',
  alert: 'text-amber-300',
  info: 'text-foreground',
};

const LiveAlertTicker = () => {
  const doubled = [...tickerItems, ...tickerItems];

  return (
    <div className="bg-secondary/50 rounded px-3 py-1.5 overflow-hidden">
      <div className="ticker-scroll flex items-center gap-6 whitespace-nowrap" style={{ width: 'max-content' }}>
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
            <span className={`text-xs ${levelColors[item.level]}`}>{item.text}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default LiveAlertTicker;
