type RevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
};

export default function Reveal({
  children,
  delay = 0,
  className = "",
}: RevealProps) {
  return (
    <div
      className={`reveal ${
        delay > 0 ? "reveal-with-delay" : ""
      } ${className}`}
      style={
        delay > 0
          ? {
              animationDelay: `${delay}s`,
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}