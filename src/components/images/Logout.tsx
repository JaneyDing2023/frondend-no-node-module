import Image from "next/image";
import logout from "../../../public/Logout.svg";

export default function Logout({ altText }: { altText: string }) {
  return <Image role="img" src={logout} alt={altText} />;
}
