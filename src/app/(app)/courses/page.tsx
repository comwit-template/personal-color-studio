import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Courses from "@/services/app/page/courses";

export const metadata = buildMetadata({ title: "코스와 가격", description: "1인과 2인 진단의 소요 시간, 가격, 추가 옵션과 결과물을 비교할 수 있습니다.", path: "/courses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Courses />
    </Suspense>
  );
}
