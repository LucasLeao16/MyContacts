import Link from "next/link";

export default function HomeHeader({
  qtyOfContacts,
  qtyOfFilteredContacts,
}: {
  qtyOfContacts: number;
  qtyOfFilteredContacts: number;
}) {
  const hasContacts = qtyOfContacts > 0;

  return (
    <header
      className={`mt-8 flex items-center border-b-2 border-gray-100 pb-4 ${hasContacts ? "justify-between" : "justify-center"}`}
    >
      {hasContacts && (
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
