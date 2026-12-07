import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientThread } from "@/components/clients/ClientThread";

// The client's name is never sent to our server, so the tab title stays generic.
export const metadata: Metadata = { title: "Client · BriefReady" };

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) notFound();
  return <ClientThread id={id} />;
}
