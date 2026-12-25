import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Consultants from "@/services/app/page/consultants";

export const metadata = buildMetadata({ title: "진단사", description: "천을 대 드리는 진단사와 맡는 코스, 보는 날을 확인하세요.", path: "/consultants" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Consultants />
    </Suspense>
  );
}
