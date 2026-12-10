import Spinner from "./Spinner";

export default function FormGroup({
  children,
  error = null,
  isLoading = false,
}) {
  return (
    <div>
      <div className="relative">
        {children}
        {isLoading && (
          <div className="absolute top-[18px] right-4">
            <Spinner size={16} />
          </div>
        )}
      </div>
      {error && (
        <small className="mt-2 block text-xs text-danger">{error}</small>
      )}
    </div>
  );
}
