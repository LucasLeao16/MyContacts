import Image from "next/image";

import sad from "@/assets/icons/sad.svg";
import Button from "@/components/Button";

export default function ErrorStatus({ onTryAgain }) {
  return (
    <div className="mt-4 flex items-center">
      <Image src={sad} alt="" />
      <div className="ml-6">
        <strong className="mb-2 block text-[22px] text-danger">
          Ocorreu um erro ao obter os seus contatos!
        </strong>
        <Button onClick={onTryAgain}>Tentar novamente</Button>
      </div>
    </div>
  );
}
