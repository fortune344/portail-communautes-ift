import { Badge } from "@/components/ui";
import { CONVENTION_STATUS_LABEL, type ConventionState } from "@/lib/convention-status";
import { EVENT_STATUS_LABELS, EVENT_TYPE_LABELS, type EventStatus, type EventType } from "@/lib/constants";

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const tone = status === "realise" ? "pine" : status === "annule" ? "red" : "blue";
  return <Badge tone={tone}>{EVENT_STATUS_LABELS[status]}</Badge>;
}

export function EventTypeBadge({ type }: { type: EventType }) {
  return <Badge>{EVENT_TYPE_LABELS[type]}</Badge>;
}

export function ConventionBadge({ state }: { state: ConventionState }) {
  const tone = state === "active" ? "pine" : state === "a_renouveler" ? "ochre" : "red";
  return <Badge tone={tone}>{CONVENTION_STATUS_LABEL[state]}</Badge>;
}

export function CommunityStatusBadge({ status }: { status: "active" | "veille" }) {
  return <Badge tone={status === "active" ? "blue" : "neutral"}>{status === "active" ? "Active" : "En veille"}</Badge>;
}
