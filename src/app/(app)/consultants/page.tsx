import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Consultants from "@/services/app/page/consultants";

export const metadata = buildMetadata({ title: "진단사", description: "진단사별 근무 요일과 담당 코스를 확인하고 예약을 신청할 수 있습니다.", path: "/consultants" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Consultants />
    </Suspense>
  );
}
