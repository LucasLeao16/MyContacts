import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

import arrow from "@/assets/icons/arrow.svg";
import edit from "@/assets/icons/edit.svg";
import trash from "@/assets/icons/trash.svg";
import type { Contact, OrderBy } from "@/lib/types";

type ContactsListProps = {
  filteredContacts: Contact[];
  orderBy: OrderBy;
  onToggleOrderBy: () => void;
  onDeleteContact: (contact: Contact) => void;
};

function ContactsList({
  filteredContacts,
  orderBy,
  onToggleOrderBy,
  onDeleteContact,
}: ContactsListProps) {
  if (filteredContacts.length === 0) {
    return null;
  }

  return (
    <>
      <header className="mt-6 mb-2">
        <button
          type="button"
          onClick={onToggleOrderBy}
          aria-label={`Ordenar por nome (${orderBy === "asc" ? "crescente" : "decrescente"})`}
          className="flex cursor-pointer items-center"
        >
          <span className="mr-2 font-bold text-primary">Nome</span>
          <Image
            src={arrow}
            alt=""
            className={`transition-transform duration-200 ease-in ${
              orderBy === "asc" ? "rotate-180" : "rotate-0"
            }`}
          />
        </button>
      </header>

      <ul className="flex flex-col gap-4">
        {filteredContacts.map((contact) => (
          <li
            key={contact.id}
            className="flex items-center justify-between rounded bg-white p-4 shadow-card"
          >
            <div>
              <div className="flex items-center">
                <strong>{contact.name}</strong>
                {contact.category.name && (
                  <small className="ml-2 bg-primary-lighter p-1 font-bold text-primary uppercase">
                    {contact.category.name}
                  </small>
                )}
              </div>
              <span className="block text-sm text-gray-200">
                {contact.email}
              </span>
              <span className="block text-sm text-gray-200">
                {contact.phone}
              </span>
            </div>

            <div className="flex items-center">
              <Link
                href={`/edit/${contact.id}`}
                aria-label={`Editar ${contact.name}`}
              >
                <Image src={edit} alt="" />
              </Link>
              <button
                type="button"
                onClick={() => onDeleteContact(contact)}
                aria-label={`Excluir ${contact.name}`}
                className="ml-2 cursor-pointer"
              >
                <Image src={trash} alt="" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default memo(ContactsList);
