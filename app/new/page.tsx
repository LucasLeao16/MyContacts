import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import FormSkeleton from "@/components/FormSkeleton";
import PageHeader from "@/components/PageHeader";
import { getCategories } from "@/lib/data/categories";

import NewContactView from "./NewContactView";

export const metadata: Metadata = { title: "Novo contato | MyContacts" };

export default function Page() {
  return (
    <>
      <PageHeader title="Novo contato" />
      <Suspense fallback={<FormSkeleton />}>
        <NewContactForm />
      </Suspense>
    </>
  );
}

async function NewContactForm() {
  // Categorias podem mudar a qualquer momento: lê no momento da requisição.
  await connection();
  const categories = await getCategories();

  return <NewContactView categories={categories} />;
}
