import Image from "next/image";

import magnifierQuestion from "@/assets/icons/magnifier-question.svg";

export default function SearchNotFound({ searchTerm }: { searchTerm: string }) {
  return (
    <div className="mt-4 flex items-start">
      <Image src={magnifierQuestion} alt="" />
      <span className="ml-6 break-words text-gray-200">
        Nenhum resultado foi encontrado para <strong>{searchTerm}</strong>
      </span>
    </div>
  );
}
