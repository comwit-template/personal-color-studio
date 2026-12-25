import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Courses from "@/services/app/page/courses";

export const metadata = buildMetadata({ title: "코스와 가격", description: "1:1 진단, 메이크업까지 하는 진단, 둘이 함께 받는 진단의 시간과 가격이에요.", path: "/courses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Courses />
    </Suspense>
  );
}
