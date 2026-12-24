import {
  Document,
  documentMetadata,
  documentViewport,
} from "@/components/layout/Document";

export const generateMetadata = documentMetadata;
export const viewport = documentViewport;

export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <Document>
      <main className="mx-auto max-w-page px-md py-lg">{children}</main>
    </Document>
  );
}
