import { useCallback, useState } from "react";

export default function useErrors() {
  const [errors, setErrors] = useState([]);

  const setError = useCallback(({ field, message }) => {
    setErrors((prevState) =>
      prevState.some((error) => error.field === field)
        ? prevState
        : [...prevState, { field, message }],
    );
  }, []);

  const removeError = useCallback((fieldName) => {
    setErrors((prevState) =>
      prevState.filter((error) => error.field !== fieldName),
    );
  }, []);

  const getErrorMessageByFieldName = useCallback(
    (fieldName) => errors.find((error) => error.field === fieldName)?.message,
    [errors],
  );

  return { errors, setError, removeError, getErrorMessageByFieldName };
}
