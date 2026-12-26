import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Process from "@/services/app/page/process";

export const metadata = buildMetadata({ title: "진단 과정", description: "세안부터 색상 비교, 결과 책자 제작까지 단계별 소요 시간과 방문 전 준비 사항을 안내합니다.", path: "/process" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Process />
    </Suspense>
  );
}
