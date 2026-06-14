import Image from "next/image";
import svg from "../../../public/WarningExclamation.svg";

export default function WarningExclamation() {
  return <Image role="img" src={svg} alt="Warning" />;
}
