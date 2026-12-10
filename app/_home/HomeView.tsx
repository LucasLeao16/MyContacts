"use client";

import { useRouter } from "next/navigation";
import {
  useDeferredValue,
  useLayoutEffect,
  useMemo,
  useState,
  useTransition,
} from "react";

import Loader from "@/components/Loader";
import Modal from "@/components/Modal";
import { deleteContactAction } from "@/lib/actions/contacts";
import type { Contact, OrderBy } from "@/lib/types";
import { toast } from "sonner";

import ContactsList from "./components/ContactsList";
import EmptyList from "./components/EmptyList";
import HomeHeader from "./components/HomeHeader";
import InputSearch from "./components/InputSearch";
import SearchNotFound from "./components/SearchNotFound";

export default function HomeView({
  contacts,
  orderBy,
}: {
  contacts: Contact[];
  orderBy: OrderBy;
}) {
  const router = useRouter();
  const [isChangingOrder, startOrderTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [contactBeingDeleted, setContactBeingDeleted] =
    useState<Contact | null>(null);

  const filteredContacts = useMemo(
    () =>
      contacts.filter((contact) =>
        contact.name
          .toLocaleLowerCase()
          .includes(deferredSearchTerm.toLocaleLowerCase()),
      ),
    [contacts, deferredSearchTerm],
  );

  // Com Cache Components a página fica oculta (não desmontada) ao navegar:
  // fecha o modal para ele não reaparecer aberto quando o usuário voltar.
  useLayoutEffect(() => () => setIsDeleteModalVisible(false), []);

  function handleToggleOrderBy() {
    // A ordenação vem do banco: muda a URL e o Server Component busca de novo.
    startOrderTransition(() => {
      router.replace(orderBy === "asc" ? "/?orderBy=desc" : "/", {
        scroll: false,
      });
    });
  }

  function handleDeleteContact(contact: Contact) {
    setContactBeingDeleted(contact);
    setIsDeleteModalVisible(true);
  }

  function handleConfirmDeleteContact() {
    if (!contactBeingDeleted) {
      return;
    }

    startDeleteTransition(async () => {
      try {
        const result = await deleteContactAction(contactBeingDeleted.id);
        if (!result.ok) {
          toast.error(result.error);
          return;
        }
        // A Server Action revalida "/": a lista chega atualizada do servidor.
        setIsDeleteModalVisible(false);
        toast.success("Contato excluído com sucesso!");
      } catch {
        toast.error("Ocorreu um erro ao excluir o contato!");
      }
    });
  }

  const hasContacts = contacts.length > 0;
  const isSearchEmpty = hasContacts && filteredContacts.length === 0;

  return (
    <div className="mt-8">
      <Loader isLoading={isChangingOrder} />

      {hasContacts && (
        <InputSearch
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      )}

      <HomeHeader
        qtyOfContacts={contacts.length}
        qtyOfFilteredContacts={filteredContacts.length}
      />

      {!hasContacts && <EmptyList />}
      {isSearchEmpty && <SearchNotFound searchTerm={searchTerm} />}

      {hasContacts && (
        <>
          <ContactsList
            filteredContacts={filteredContacts}
            orderBy={orderBy}
            onToggleOrderBy={handleToggleOrderBy}
            onDeleteContact={handleDeleteContact}
          />
          <Modal
            danger
            isLoading={isDeleting}
            visible={isDeleteModalVisible}
            title={`Tem certeza que deseja remover o contato "${contactBeingDeleted?.name}"?`}
            confirmLabel="Excluir"
            onCancel={() => setIsDeleteModalVisible(false)}
            onConfirm={handleConfirmDeleteContact}
          >
            <p>Esta ação não poderá ser desfeita!</p>
          </Modal>
        </>
      )}
    </div>
  );
}
