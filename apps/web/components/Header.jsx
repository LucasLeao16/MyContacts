import Image from "next/image";

import logo from "@/assets/logo.svg";

export default function Header() {
  return (
    <header className="mt-[74px] mb-12 flex flex-col items-center">
      <Image src={logo} alt="MyContacts" width={201} priority />
    </header>
  );
}
