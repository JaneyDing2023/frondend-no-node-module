import Image from "next/image";
import svg from "../../../public/Image_Icon.svg";

export default function ImageIcon() {
  return <Image role="img" src={svg} alt="Image Icon" />;
}
