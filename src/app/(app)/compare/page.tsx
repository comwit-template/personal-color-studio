import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Compare from "@/services/app/page/compare";

export const metadata = buildMetadata({ title: "두 색 비교", description: "같은 모델에 두 가지 색의 천을 대고 비교한 뒤 관심 있는 색을 최대 5개까지 예약에 담을 수 있습니다.", path: "/compare" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Compare />
    </Suspense>
  );
}
