import type { ChangeEventHandler } from "react";

export default function InputSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <input
      type="search"
      aria-label="Pesquisar contato pelo nome"
      placeholder="Pesquise pelo nome"
      value={value}
      onChange={onChange}
      className="h-[50px] w-full rounded-[25px] bg-white px-4 shadow-card outline-none placeholder:text-gray-200"
    />
  );
}
