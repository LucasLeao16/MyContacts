export default function Spinner({ size = 32 }) {
  return (
    <div
      className="spinner text-primary"
      style={{ fontSize: size }}
      role="status"
      aria-label="Carregando"
    />
  );
}
