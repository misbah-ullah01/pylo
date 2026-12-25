import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LESSONS_BY_ID } from "@/data/curriculum";
import { LECTURES } from "@/data/lectures";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export function generateStaticParams() {
  return [
    ...Object.keys(LESSONS_BY_ID).map((id) => ({ id })),
    { id: "sample" },
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const key = id === "sample" ? "w01-l01" : id;
  return {
    title: LESSONS_BY_ID[key]?.title,
    description: LECTURES[key]?.question,
  };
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

  return <LessonPlayer lesson={lesson} lecture={LECTURES[resolvedId]} />;
}
