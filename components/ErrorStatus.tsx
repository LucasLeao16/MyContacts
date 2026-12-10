import Image from "next/image";

import sad from "@/assets/icons/sad.svg";
import Button from "@/components/Button";

type ErrorStatusProps = {
  message: string;
  onTryAgain: () => void;
  isRetrying?: boolean;
};

export default function ErrorStatus({
  message,
  onTryAgain,
  isRetrying = false,
}: ErrorStatusProps) {
  return (
    <div className="mt-4 flex items-center">
      <Image src={sad} alt="" />
      <div className="ml-6">
        <strong className="mb-2 block text-[22px] text-danger">
          {message}
        </strong>
        <Button onClick={onTryAgain} isLoading={isRetrying}>
          Tentar novamente
        </Button>
      </div>
    </div>
  );
}
