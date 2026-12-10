import { Suspense } from "react";

import PageHeader from "@/components/PageHeader";

import EditContactPage from "./EditContactPage";

export const metadata = { title: "Editar contato | MyContacts" };

export default function Page() {
  // O id só é conhecido na requisição: com Cache Components, useParams
  // precisa de um limite de Suspense para o build pré-renderizar o resto.
  return (
    <Suspense fallback={<PageHeader title="Carregando..." />}>
      <EditContactPage />
    </Suspense>
  );
}
