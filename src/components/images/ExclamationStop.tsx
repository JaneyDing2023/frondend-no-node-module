import Image from "next/image";
import svg from "../../../public/ExclamationStop.svg";

export default function ExclamationStop() {
  return <Image role="img" src={svg} alt="Stop" />;
}
