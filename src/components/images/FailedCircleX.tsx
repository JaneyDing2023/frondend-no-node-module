import Image from "next/image";
import failedCheck from "../../../public/failedCircleX.svg";

export default function FailedCircleX({ altText }: { altText: string }) {
  return <Image role="img" src={failedCheck} alt={altText} />;
}
