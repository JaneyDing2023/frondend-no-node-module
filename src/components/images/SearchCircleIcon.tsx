import Image from "next/image";
import svg from "../../../public/SearchCircleIcon.svg";

export default function SearchCircleIcon() {
  return <Image role="img" src={svg} alt="Search" />;
}
