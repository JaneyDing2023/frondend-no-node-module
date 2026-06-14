import Image from "next/image";
import loggedOut from "../../../public/Loggedout.svg";

export default function LoggedOut({ altText }: { altText: string }) {
  return <Image role="img" src={loggedOut} alt={altText} />;
}
