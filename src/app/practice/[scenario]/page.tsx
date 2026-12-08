import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/ChatRoom";
import { SCENARIOS, getScenario } from "@/lib/scenarios";

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ scenario: s.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/practice/[scenario]">): Promise<Metadata> {
  const scenario = getScenario((await params).scenario);
  return { title: scenario ? `${scenario.zh}練習｜AI 英文家教` : "AI 英文家教" };
}

export default async function PracticePage({ params }: PageProps<"/practice/[scenario]">) {
  const scenario = getScenario((await params).scenario);
  if (!scenario) notFound();
  return <ChatRoom scenario={scenario} />;
}
