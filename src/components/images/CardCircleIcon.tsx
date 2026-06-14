import Image from "next/image";
import cardCircleIcon from "../../../public/CardCircleIcon.svg";

export default function CardCircleIcon({ altText }: { altText: string }) {
  return <Image role="img" src={cardCircleIcon} alt={altText} />;
}
