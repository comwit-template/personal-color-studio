import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Process from "@/services/app/page/process";

export const metadata = buildMetadata({ title: "진단 과정", description: "화장을 지우고 빛을 맞춘 뒤 천을 두 장씩 대 봐요. 차례마다 걸리는 시간과 오시기 전에 볼 안내를 적었어요.", path: "/process" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Process />
    </Suspense>
  );
}
