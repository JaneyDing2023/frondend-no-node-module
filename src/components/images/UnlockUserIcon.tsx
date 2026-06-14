import Image from "next/image";
import svg from "../../../public/UnlockUserIcon.svg";

export default function UnlockUserIcon({ altText }: { altText: string }) {
  return <Image role="img" src={svg} alt={altText} />;
}
