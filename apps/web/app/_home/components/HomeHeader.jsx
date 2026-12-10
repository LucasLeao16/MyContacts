import Link from "next/link";

export default function HomeHeader({
  hasError,
  qtyOfContacts,
  qtyOfFilteredContacts,
}) {
  let alignment = "justify-center";
  if (hasError) {
    alignment = "justify-end";
  } else if (qtyOfContacts > 0) {
    alignment = "justify-between";
  }

  return (
    <header
      className={`mt-8 flex items-center border-b-2 border-gray-100 pb-4 ${alignment}`}
    >
      {!hasError && qtyOfContacts > 0 && (
        <strong className="text-2xl">
          {qtyOfFilteredContacts}
          {qtyOfFilteredContacts === 1 ? " contato" : " contatos"}
        </strong>
      )}
      <Link
        href="/new"
        className="rounded border-2 border-primary px-4 py-2 font-bold text-primary transition-all duration-200 ease-in hover:bg-primary hover:text-white"
      >
        Novo contato
      </Link>
    </header>
  );
}
