
export default function Spinner({
  size = 40,
  thickness = 4,
  color = "#3b82f6",
  track = "#e5e7eb",
  label = "Loading",
  fullPage = true,
}) {
  return (
    <>
      <style>{`
        @keyframes spinner-rotate {
          to { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .spinner-ring { animation-duration: 2.4s !important; }
        }
      `}</style>
      <div
        role="status"
        aria-live="polite"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: fullPage ? "100vh" : "100%",
          position: "relative",
        }}
      >
        <span
          className="spinner-ring"
          style={{
            width: size,
            height: size,
            boxSizing: "border-box",
            border: `${thickness}px solid ${track}`,
            borderTopColor: color,
            borderRadius: "50%",
            animation: "spinner-rotate 0.8s linear infinite",
          }}
        />
        <span
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0 0 0 0)",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      </div>
    </>
  );
}

 