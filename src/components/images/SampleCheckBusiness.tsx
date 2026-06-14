import Image from "next/image";
import sampleCheckImage from "../../../public/sample-check-business.svg";

export default function SampleCheckBusiness({
  altText = "Sample Business Check",
}: {
  altText?: string;
}) {
  return <Image role="img" src={sampleCheckImage} alt={altText} />;
}
