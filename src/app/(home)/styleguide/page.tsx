import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Library, Volume2 } from "lucide-react";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  Heading,
  IconButton,
  Input,
  ProgressBar,
  Stack,
  Text,
} from "@/components/ui";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false } };

// Token names from src/styles/tokens.css
const colors = [
  "bg",
  "surface",
  "surface-muted",
  "border",
  "border-strong",
  "text",
  "muted",
  "primary",
  "primary-hover",
  "on-primary",
  "primary-soft",
  "success",
  "success-soft",
  "warning",
  "warning-soft",
  "danger",
  "danger-hover",
  "on-danger",
  "danger-soft",
  "accent",
  "accent-hover",
  "highlight",
  "sea",
  "sea-deep",
];
const spacing = ["xs", "sm", "md", "lg", "xl", "control", "nav"];
const radii = ["control", "card", "pill"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <Stack>
        <Heading>{title}</Heading>
        {children}
      </Stack>
    </section>
  );
}

export default function StyleguidePage() {
  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Heading level={1} size="display">
          Styleguide
        </Heading>
        <Text muted>
          Every token and component in one place. Edit src/styles/tokens.css and this page
          updates at once. It follows the light or dark mode of your system.
        </Text>
      </Stack>

      <Section title="Colors">
        <ul className="grid grid-cols-2 gap-md md:grid-cols-4">
          {colors.map((name) => (
            <li key={name}>
              <div
                className="h-nav rounded-control border border-border"
                style={{ background: `var(--color-${name})` }}
              />
              <Text size="small">{name}</Text>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Typography">
        <Card>
          <Stack>
            <Heading size="display">Display: ¿Qué tal, mañana?</Heading>
            <Heading size="title">Title: ¿Qué tal, mañana?</Heading>
            <Heading size="heading">Heading: Zażółć gęślą jaźń</Heading>
            <Text>Body: El niño come una manzana roja en el jardín.</Text>
            <Text muted>Body muted: The boy eats a red apple in the garden.</Text>
            <Text size="small">Small: supporting text and hints.</Text>
            <Text size="caption">Caption: labels in badges and navigation.</Text>
          </Stack>
        </Card>
      </Section>

      <Section title="Spacing">
        <Card>
          <Stack gap="sm">
            {spacing.map((name) => (
              <Stack key={name} direction="row">
                <Text size="small" className="w-1/4">
                  {name}
                </Text>
                <div
                  className="h-md bg-primary"
                  style={{ width: `var(--spacing-${name})` }}
                />
              </Stack>
            ))}
          </Stack>
        </Card>
      </Section>

      <Section title="Shape">
        <Stack direction="row">
          {radii.map((name) => (
            <div
              key={name}
              className="flex h-nav items-center border border-border-strong bg-surface px-xl shadow-card"
              style={{ borderRadius: `var(--radius-${name})` }}
            >
              <Text size="small">{name}</Text>
            </div>
          ))}
        </Stack>
      </Section>

      <Section title="Buttons">
        <Stack direction="row">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" icon={<Volume2 aria-hidden size={20} />}>
            With icon
          </Button>
          <ButtonLink href="/styleguide" variant="secondary">
            Link
          </ButtonLink>
          <IconButton label="Play sound">
            <Volume2 aria-hidden size={24} />
          </IconButton>
          <IconButton label="Play sound (disabled)" disabled>
            <Volume2 aria-hidden size={24} />
          </IconButton>
        </Stack>
        <Button fullWidth>Full width</Button>
      </Section>

      <Section title="Inputs">
        <Card>
          <Stack gap="lg">
            <Input
              label="Default"
              placeholder="Type in Spanish"
              hint="Accents are optional."
            />
            <Input label="Error" defaultValue="ano" error="Careful: año has an ñ." />
            <Input label="Disabled" defaultValue="Not editable" disabled />
          </Stack>
        </Card>
      </Section>

      <Section title="Badges">
        <Stack direction="row" gap="sm">
          <Badge>Neutral</Badge>
          <Badge tone="primary">Primary</Badge>
          <Badge tone="success">Success</Badge>
          <Badge tone="warning">Warning</Badge>
          <Badge tone="danger">Danger</Badge>
        </Stack>
      </Section>

      <Section title="Progress">
        <ProgressBar value={0} label="Empty" />
        <ProgressBar value={0.4} label="In progress" />
        <ProgressBar value={1} label="Done" />
      </Section>

      <Section title="Empty state">
        <EmptyState
          icon={<Library aria-hidden size={28} />}
          title="Nothing here yet"
          description="Used whenever a list has no items."
          action={<Button variant="secondary">Optional action</Button>}
        />
      </Section>
    </Stack>
  );
}
