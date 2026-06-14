import Image from "next/image";
import successCircleCheck from "../../../public/successCircleCheck.svg";

export default function SuccessCircleCheck({ altText }: { altText: string }) {
  return <Image role="img" src={successCircleCheck} alt={altText} />;
}
