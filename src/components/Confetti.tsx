const COLORS = ["#e10600", "#f4c542", "#27f4d2", "#d961d3", "#6692ff", "#ffffff"];

export function Confetti() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            backgroundColor: COLORS[i % COLORS.length],
            animationDelay: `${(i % 14) * 0.07}s`,
          }}
        />
      ))}
    </div>
  );
}