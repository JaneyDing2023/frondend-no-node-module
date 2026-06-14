import Image from "next/image";
import clockIcon from "../../../public/ClockCircleIcon.svg";

export default function ClockCircleIcon({ altText }: { altText: string }) {
  return <Image role="img" src={clockIcon} alt={altText} />;
}
