import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { activePacks } from "@/data";
import { HomeScreen, type AppView } from "@/components/home";
import { Lesson } from "@/components/lesson";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [view, setView] = useState<AppView>({ mode: "home" });

  return (
    <main>
      {view.mode === "home" ? (
        <HomeScreen
          onStartPack={(packId) => setView({ mode: "study", packId, phase: "aula" })}
          onStartReview={() =>
            setView({ mode: "study", packId: activePacks[0].id, phase: "review" })
          }
        />
      ) : (
        <Lesson
          key={`${view.packId}-${view.phase}`}
          initialPackId={view.packId}
          initialPhase={view.phase}
          onBackHome={() => setView({ mode: "home" })}
        />
      )}
    </main>
  );
}
