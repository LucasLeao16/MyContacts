// Placeholder do formulário enquanto as categorias/o contato chegam do servidor.
export default function FormSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-hidden="true">
      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="h-[52px] rounded bg-white shadow-card" />
      ))}
      <div className="mt-2 h-[52px] rounded bg-gray-100" />
    </div>
  );
}
