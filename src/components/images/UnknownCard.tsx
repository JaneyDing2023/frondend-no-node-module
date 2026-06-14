import Image from "next/image";
import svg from "../../../public/UnknownCard.svg";

export default function UnknownCard() {
  return <Image role="img" src={svg} alt="Unknown card brand" />;
}
