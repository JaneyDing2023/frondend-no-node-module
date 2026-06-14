import Image from "next/image";
import sampleCheckImage from "../../../public/sample-check.svg";

export default function SampleCheck({
  altText = "Sample Check",
}: {
  altText?: string;
}) {
  return <Image role="img" src={sampleCheckImage} alt={altText} />;
}
