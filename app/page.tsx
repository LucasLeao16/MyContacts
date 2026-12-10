import { Suspense } from "react";

import Loader from "@/components/Loader";
import { getContacts } from "@/lib/data/contacts";

import HomeView from "./_home/HomeView";

export default function Page({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<Loader isLoading />}>
      <Contacts searchParams={searchParams} />
    </Suspense>
  );
}

// Server Component: lê o banco direto, sem API intermediária.
async function Contacts({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const { orderBy } = await searchParams;
  const order = orderBy === "desc" ? "desc" : "asc";
  const contacts = await getContacts(order);

  return <HomeView contacts={contacts} orderBy={order} />;
}
