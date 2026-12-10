import {
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

import toast from "@/lib/toast";
import ContactsService from "@/services/ContactsService";

export default function useHome() {
  const [contacts, setContacts] = useState([]);
  const [orderBy, setOrderBy] = useState("asc");
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [contactBeingDeleted, setContactBeingDeleted] = useState(null);
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);

  const filteredContacts = useMemo(
    () =>
      contacts.filter((contact) =>
        contact.name
          .toLocaleLowerCase()
          .includes(deferredSearchTerm.toLocaleLowerCase()),
      ),
    [contacts, deferredSearchTerm],
  );

  const loadContacts = useCallback(
    (signal) =>
      ContactsService.listContacts(signal, orderBy)
        .then((contactsList) => {
          setHasError(false);
          setContacts(contactsList);
          setIsLoading(false);
        })
        .catch((error) => {
          // Requisição cancelada (troca de ordenação ou saída da página):
          // outra carga assume o estado, então não mexe no loader.
          if (error instanceof DOMException && error.name === "AbortError") {
            return;
          }
          setHasError(true);
          setContacts([]);
          setIsLoading(false);
        }),
    [orderBy],
  );

  // Também roda quando o Next volta a exibir a página (Activity), recarregando a lista
  // em segundo plano. O loader é ligado por quem dispara a carga (estado inicial,
  // troca de ordenação e "Tentar novamente"), não pelo efeito.
  useEffect(() => {
    const controller = new AbortController();
    loadContacts(controller.signal);
    return () => controller.abort();
  }, [loadContacts]);

  // Com Cache Components a página fica oculta (não desmontada) ao navegar:
  // fecha o modal para ele não reaparecer aberto quando o usuário voltar.
  useLayoutEffect(() => () => setIsDeleteModalVisible(false), []);

  const handleToggleOrderBy = useCallback(() => {
    setIsLoading(true);
    setOrderBy((prevState) => (prevState === "asc" ? "desc" : "asc"));
  }, []);

  function handleChangeSearchTerm(event) {
    setSearchTerm(event.target.value);
  }

  function handleTryAgain() {
    setIsLoading(true);
    loadContacts();
  }

  const handleDeleteContact = useCallback((contact) => {
    setContactBeingDeleted(contact);
    setIsDeleteModalVisible(true);
  }, []);

  function handleCloseDeleteModal() {
    setIsDeleteModalVisible(false);
  }

  async function handleConfirmDeleteContact() {
    try {
      setIsLoadingDelete(true);
      await ContactsService.deleteContact(contactBeingDeleted.id);
      setContacts((prevState) =>
        prevState.filter((contact) => contact.id !== contactBeingDeleted.id),
      );
      handleCloseDeleteModal();
      toast({ type: "success", text: "Contato excluído com sucesso!" });
    } catch {
      toast({ type: "danger", text: "Ocorreu um erro ao excluir o contato!" });
    } finally {
      setIsLoadingDelete(false);
    }
  }

  return {
    isLoading,
    isLoadingDelete,
    isDeleteModalVisible,
    contactBeingDeleted,
    handleCloseDeleteModal,
    handleConfirmDeleteContact,
    contacts,
    searchTerm,
    handleChangeSearchTerm,
    hasError,
    handleTryAgain,
    filteredContacts,
    orderBy,
    handleToggleOrderBy,
    handleDeleteContact,
  };
}
