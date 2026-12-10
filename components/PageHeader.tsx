import Image from "next/image";
import Link from "next/link";

import arrow from "@/assets/icons/arrow.svg";

export default function PageHeader({ title }: { title: string }) {
  return (
    <header className="mb-6">
      <Link href="/" className="flex items-center">
        <Image src={arrow} alt="" className="mr-2 -rotate-90" />
        <span className="font-bold text-primary">Voltar</span>
      </Link>
      <h1 className="text-2xl font-bold">{title}</h1>
    </header>
  );
}
