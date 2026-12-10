import Image from "next/image";

import emptyBox from "@/assets/icons/empty-box.svg";

export default function EmptyList() {
  return (
    <div className="mt-4 flex flex-col items-center">
      <Image src={emptyBox} alt="" />
      <p className="mt-2 text-center text-gray-200">
        Você ainda não tem nenhum contato cadastrado! Clique no botão{" "}
        <strong className="text-primary">“Novo contato”</strong> acima para
        cadastrar o seu primeiro!
      </p>
    </div>
  );
}
