import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card, Heading, Text } from "@/components/ui";

/** Grammar notes are written in Markdown inside content/units. */
export function GrammarNote({ children }: { children: string }) {
  return (
    <Card className="flex flex-col gap-md">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <Heading level={3} size="heading">
              {children}
            </Heading>
          ),
          p: ({ children }) => <Text>{children}</Text>,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="text-left">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-border-strong py-sm pr-lg">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-b border-border py-sm pr-lg">{children}</td>
          ),
        }}
      >
        {children}
      </Markdown>
    </Card>
  );
}
