import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Compare from "@/services/app/page/compare";

export const metadata = buildMetadata({ title: "두 색 대 보기", description: "같은 얼굴에 색 천 두 장을 나란히 대 보고, 눈에 들어온 색을 다섯 개까지 예약에 담으세요.", path: "/compare" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Compare />
    </Suspense>
  );
}
