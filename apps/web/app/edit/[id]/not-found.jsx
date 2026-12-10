import Image from "next/image";
import Link from "next/link";

import magnifierQuestion from "@/assets/icons/magnifier-question.svg";
import PageHeader from "@/components/PageHeader";

export default function ContactNotFound() {
  return (
    <>
      <PageHeader title="Contato não encontrado" />
      <div className="flex items-start">
        <Image src={magnifierQuestion} alt="" />
        <p className="ml-6 text-gray-200">
          O contato que você tentou editar não existe ou foi excluído.{" "}
          <Link href="/" className="font-bold text-primary">
            Voltar para a lista
          </Link>
        </p>
      </div>
    </>
  );
}
