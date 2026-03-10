interface SpinnerProps {
  size?: string;
  color?: string;
  colors?: string[];
  message?: string | null;
  textStyle?: React.CSSProperties;
  textPosition?: "top" | "bottom" | "left" | "right";
}

const Spinner: React.FC<SpinnerProps> = ({
  size = "25vh",
  color = "black",
  colors,
  message = null,
  textStyle = {},
  textPosition = "bottom",
}) => {
  const getFlexDirection = (position: string): string => {
    switch (position) {
      case "top":
        return "flex-col-reverse";
      case "bottom":
        return "flex-col";
      case "left":
        return "flex-row-reverse";
      case "right":
        return "flex-row";
      default:
        return "flex-col";
    }
  };

  // Génère dynamiquement les @keyframes pour l’animation des couleurs
  const keyframes = colors
    ? `@keyframes changeColor {
      0% { stroke: ${colors[0]}; }
      25% { stroke: ${colors[1]}; }
      50% { stroke: ${colors[2]}; }
      75% { stroke: ${colors[3]}; }
      100% { stroke: ${colors[0]}; }
    }`
    : "";

  return (
    <>
      {colors && <style>{keyframes}</style>}
      <div
        className={`flex items-center justify-center ${getFlexDirection(
          textPosition
        )} gap-2`}
      >
        <div className="animate-spin-slow">
          <svg viewBox="0 0 50 50" style={{ width: size, height: size }}>
            <circle
              cx="25"
              cy="25"
              r="20"
              fill="none"
              stroke={colors ? colors[0] : color}
              strokeWidth="0.2em"
              strokeLinecap="round"
              style={{
                animation: `dash 1.7s ease-in-out infinite${
                  colors ? ", changeColor 5s linear infinite" : ""
                }`,
              }}
            />
          </svg>
        </div>
        {message && (
          <div style={textStyle} className="text-sm text-gray-700">
            {message}
          </div>
        )}

        <style>
          {`
          @keyframes dash {
            0% {
              stroke-dasharray: 1, 150;
              stroke-dashoffset: 0;
            }
            50% {
              stroke-dasharray: 90, 150;
              stroke-dashoffset: -35;
            }
            100% {
              stroke-dasharray: 90, 150;
              stroke-dashoffset: -123;
            }
          }

          .animate-spin-slow {
            animation: rotate 2s linear infinite;
          }

          @keyframes rotate {
            100% {
              transform: rotate(360deg);
            }
          }
        `}
        </style>
      </div>
    </>
  );
};

export default Spinner;
