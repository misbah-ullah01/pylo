import React from "react";
import { notFound } from "next/navigation";
import { LESSONS_BY_ID } from "@/data/curriculum";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export function generateStaticParams() {
  return [
    ...Object.keys(LESSONS_BY_ID).map((id) => ({ id })),
    { id: "sample" },
  ];
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const resolvedId = id === "sample" ? "w01-l01" : id;
  const lesson = LESSONS_BY_ID[resolvedId];

  if (!lesson) {
    notFound();
  }

  return <LessonPlayer lesson={lesson} />;
}
