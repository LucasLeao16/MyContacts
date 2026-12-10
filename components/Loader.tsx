import Spinner from "./Spinner";

// Overlay de carregamento só com CSS: `fixed` cobre a tela sem portal (e o Next o
// oculta junto com a página), e transition-discrete + starting: animam a entrada
// e a saída mesmo com a troca de display.
export default function Loader({ isLoading }: { isLoading: boolean }) {
  return (
    <div
      aria-hidden={!isLoading}
      className={`fixed inset-0 z-50 items-center justify-center bg-background/70 transition-[opacity,display] transition-discrete duration-300 starting:opacity-0 ${
        isLoading ? "flex opacity-100" : "hidden opacity-0"
      }`}
    >
      <Spinner size={90} />
    </div>
  );
}
