import { notFound } from "next/navigation";
import { Suspense } from "react";

import FormSkeleton from "@/components/FormSkeleton";
import PageHeader from "@/components/PageHeader";
import { getCategories } from "@/lib/data/categories";
import { getContactById } from "@/lib/data/contacts";
import isValidUUID from "@/utils/isValidUUID";

import EditContactView from "./EditContactView";

export const metadata = { title: "Editar contato | MyContacts" };

export default function Page({ params }) {
  // O id só é conhecido na requisição: o conteúdo é transmitido dentro do Suspense.
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Carregando..." />
          <FormSkeleton />
        </>
      }
    >
      <EditContact params={params} />
    </Suspense>
  );
}

async function EditContact({ params }) {
  const { id } = await params;
  if (!isValidUUID(id)) {
    notFound();
  }

  const [contact, categories] = await Promise.all([
    getContactById(id),
    getCategories(),
  ]);
  if (!contact) {
    notFound();
  }

  return (
    <>
      <PageHeader title={`Editar ${contact.name}`} />
      <EditContactView contact={contact} categories={categories} />
    </>
  );
}
