import Workspace from "../../components/Workspace";
import { exampleIds } from "../../graph/review";

export const metadata = { title: "Explore a graph — GraphSense" };

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ example?: string }>;
}) {
  const { example } = await searchParams;
  const index = exampleIds.findIndex((id) => id === example);
  return (
    <Workspace
      key={index >= 0 ? exampleIds[index] : "start"}
      initialExampleIndex={index >= 0 ? index : undefined}
    />
  );
}
