import { createFileRoute } from "@tanstack/react-router";
import { Lesson } from "@/components/lesson";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main>
      <Lesson />
    </main>
  );
}
