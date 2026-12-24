"use client";

import { Volume2 } from "lucide-react";
import { IconButton } from "@/components/ui";
import type { Recording } from "@/lib/assets";
import { playAudio } from "@/lib/play-audio";

type PlayButtonProps = { url: Recording | string; label: string; large?: boolean };

export function PlayButton({ url, label, large }: PlayButtonProps) {
  return (
    <IconButton
      label={label}
      onClick={() => playAudio(url)}
      tone={large ? "solid" : "plain"}
      className="shrink-0"
    >
      <Volume2 aria-hidden size={large ? 32 : 24} />
    </IconButton>
  );
}
