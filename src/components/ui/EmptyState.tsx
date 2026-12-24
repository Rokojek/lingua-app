import type { ReactNode } from "react";
import { Heading, Text } from "./Typography";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-md rounded-card border border-dashed border-border-strong px-lg py-xl text-center">
      {icon && (
        <div className="rounded-pill bg-primary-soft p-md text-primary">{icon}</div>
      )}
      <Heading level={3} size="heading">
        {title}
      </Heading>
      {description && <Text muted>{description}</Text>}
      {action}
    </div>
  );
}
