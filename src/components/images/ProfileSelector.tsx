import Image from "next/image";
import loggedOut from "../../../public/ProfileSelector.svg";

export default function ProfileSelector({ altText }: { altText: string }) {
  return <Image role="img" src={loggedOut} alt={altText} />;
}
