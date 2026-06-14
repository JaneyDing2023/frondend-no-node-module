import Image from "next/image";
import deleteCircleTrash from "../../../public/deleteCircleTrash.svg";

export default function DeleteCircleTrash({ altText }: { altText: string }) {
  return <Image role="img" src={deleteCircleTrash} alt={altText} />;
}
