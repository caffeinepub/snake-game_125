import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Gamepad2, Heart, HelpCircle, Star, Trophy, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { type GameStatus, SnakeCanvas } from "./components/SnakeCanvas";
import { useGetLeaderboard, useSubmitScore } from "./hooks/useQueries";

const queryClient = new QueryClient();

type Tab = "play" | "leaderboard" | "howto";

const MEDAL = ["🥇", "🥈", "🥉"];

function NeonSnakeApp() {
  const [gameStatus, setGameStatus] = useState<GameStatus>("idle");
  const [score, setScore] = useState(0);
  const [hiScore, setHiScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [tab, setTab] = useState<Tab>("play");
  const [playerName, setPlayerName] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { data: leaderboard = [], refetch: refetchLB } = useGetLeaderboard();
  const { mutate: submitScore, isPending: isSubmitting } = useSubmitScore();

  const handleScore = (s: number) => {
    setScore(s);
    setLevel(Math.floor(s / 50) + 1);
    if (s > hiScore) setHiScore(s);
  };

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    setGameStatus("gameover");
    setSubmitted(false);
  };

  const handleStart = () => {
    setGameStatus("playing");
    setScore(0);
    setLevel(1);
    setSubmitted(false);
    setPlayerName("");
  };

  const handlePlayAgain = () => {
    setGameStatus("playing");
    setScore(0);
    setLevel(1);
    setSubmitted(false);
    setPlayerName("");
  };

  const handleSubmit = () => {
    if (!playerName.trim()) {
      toast.error("Enter your name first!");
      return;
    }
    submitScore(
      { name: playerName.trim(), score },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast.success("Score saved to leaderboard! 🏆");
          refetchLB();
        },
        onError: () => toast.error("Failed to save score. Try again."),
      },
    );
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter" && gameStatus === "idle") {
        setGameStatus("playing");
        setScore(0);
        setLevel(1);
        setSubmitted(false);
        setPlayerName("");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [gameStatus]);

  const navItems: { id: Tab; label: string; icon: typeof Gamepad2 }[] = [
    { id: "play", label: "Play Game", icon: Gamepad2 },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
    { id: "howto", label: "How to Play", icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 40% at 50% -10%, rgba(57,255,136,0.06) 0%, transparent 70%), radial-gradient(ellipse 60% 30% at 80% 80%, rgba(36,216,255,0.04) 0%, transparent 60%)",
        }}
      />

      {/* Header */}
      <header className="relative z-50 border-b border-border/30 backdrop-blur-md bg-background/70 sticky top-0">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <Zap
              className="w-5 h-5"
              style={{
                color: "#39FF88",
                filter: "drop-shadow(0 0 6px #39FF88)",
              }}
            />
            <span className="font-display font-extrabold uppercase tracking-widest text-lg neon-text">
              NEON SNAKE
            </span>
          </div>

          <nav className="hidden md:flex items-center bg-card rounded-full px-2 py-1.5 gap-0.5 border border-border/40">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                data-ocid={`nav.${id}.tab`}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  tab === id
                    ? "bg-primary text-primary-foreground shadow-neon"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <div className="w-8 h-8 rounded-full bg-card border border-border/50 flex items-center justify-center text-base">
            👾
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-10 text-center overflow-hidden">
        <motion.h1
          initial={{ opacity: 0, y: -18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="font-display text-5xl md:text-7xl font-extrabold uppercase tracking-tight neon-text"
        >
          NEON SNAKE
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mt-2 text-sm md:text-base font-mono uppercase tracking-[0.25em] text-muted-foreground"
        >
          ARCADE EDITION · NEON GRID REBORN
        </motion.p>
      </section>

      {/* Main */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-16">
        {/* Mobile nav */}
        <div className="flex md:hidden gap-1 mb-5 bg-card rounded-xl p-1.5 border border-border/40">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              data-ocid={`mobile.nav.${id}.tab`}
              onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${
                tab === id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* PLAY */}
          {tab === "play" && (
            <motion.div
              key="play"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-5"
            >
              <div className="lg:col-span-2">
                {/* HUD */}
                <div className="flex rounded-t-xl overflow-hidden border border-b-0 border-border/40 bg-card">
                  {[
                    { label: "SCORE", value: score },
                    { label: "HI-SCORE", value: hiScore },
                    { label: "LEVEL", value: level },
                  ].map(({ label, value }, i) => (
                    <div
                      key={label}
                      className={`flex-1 flex flex-col items-center py-3 ${i < 2 ? "border-r border-border/30" : ""}`}
                    >
                      <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                        {label}
                      </span>
                      <span className="hud-value text-2xl font-bold tabular-nums">
                        {value.toString().padStart(4, "0")}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Canvas */}
                <div className="game-card-border rounded-b-xl overflow-hidden bg-card">
                  <SnakeCanvas
                    status={gameStatus}
                    onScore={handleScore}
                    onGameOver={handleGameOver}
                  />
                </div>

                {/* State controls */}
                <div className="mt-4">
                  {gameStatus === "idle" && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center gap-2"
                    >
                      <Button
                        data-ocid="game.start.primary_button"
                        onClick={handleStart}
                        className="px-10 py-2.5 font-mono uppercase tracking-widest text-sm bg-primary text-primary-foreground hover:bg-primary/85 shadow-neon"
                      >
                        ▶ START GAME
                      </Button>
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                        or press ENTER
                      </p>
                    </motion.div>
                  )}

                  {gameStatus === "gameover" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-card border border-accent/40 rounded-xl p-5 max-w-sm mx-auto shadow-neon-magenta"
                    >
                      <h3 className="font-display text-xl font-bold uppercase text-center neon-magenta mb-1">
                        GAME OVER
                      </h3>
                      <p className="text-center font-mono text-sm text-muted-foreground mb-4">
                        FINAL SCORE:{" "}
                        <span className="hud-value font-bold text-base">
                          {score.toString().padStart(4, "0")}
                        </span>
                      </p>

                      {!submitted ? (
                        <div className="space-y-2.5">
                          <Input
                            data-ocid="gameover.name.input"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleSubmit()
                            }
                            placeholder="ENTER YOUR NAME"
                            className="bg-background/80 border-border/50 font-mono uppercase text-center tracking-widest placeholder:text-muted-foreground/50 text-sm"
                            maxLength={20}
                          />
                          <Button
                            data-ocid="gameover.submit.primary_button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="w-full bg-primary text-primary-foreground font-mono uppercase tracking-widest text-xs shadow-neon hover:bg-primary/85"
                          >
                            {isSubmitting
                              ? "SAVING..."
                              : "SAVE TO LEADERBOARD 🏆"}
                          </Button>
                        </div>
                      ) : (
                        <p
                          data-ocid="gameover.success_state"
                          className="text-center font-mono text-sm text-secondary mb-2"
                        >
                          ✓ Score saved!
                        </p>
                      )}

                      <Button
                        data-ocid="gameover.play_again.primary_button"
                        onClick={handlePlayAgain}
                        variant="outline"
                        className="w-full mt-2.5 border-border/50 font-mono uppercase tracking-widest text-xs hover:bg-muted hover:text-foreground"
                      >
                        ↺ PLAY AGAIN
                      </Button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="flex flex-col gap-4">
                <div className="bg-card border border-border/40 rounded-xl p-4">
                  <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">
                    CONTROLS
                  </h3>
                  <div className="space-y-2">
                    {[
                      ["↑ / W", "Move Up"],
                      ["↓ / S", "Move Down"],
                      ["← / A", "Move Left"],
                      ["→ / D", "Move Right"],
                      ["ENTER", "Start / Restart"],
                    ].map(([key, action]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2"
                      >
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-mono neon-cyan"
                          style={{
                            background: "oklch(0.11 0.025 264)",
                            border: "1px solid oklch(0.22 0.028 264)",
                          }}
                        >
                          {key}
                        </span>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {action}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-card border border-border/40 rounded-xl p-4 flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      TOP SCORES
                    </h3>
                    <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                  </div>
                  {leaderboard.length === 0 ? (
                    <p
                      data-ocid="leaderboard.empty_state"
                      className="text-[11px] font-mono text-muted-foreground text-center py-4"
                    >
                      No scores yet.
                      <br />
                      Be the first!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {leaderboard.slice(0, 7).map((entry, i) => (
                        <div
                          key={`${entry.name}-${Number(entry.distance)}`}
                          data-ocid={`leaderboard.item.${i + 1}`}
                          className="flex items-center gap-2"
                        >
                          <span className="text-base w-5 text-center">
                            {i < 3 ? (
                              MEDAL[i]
                            ) : (
                              <span className="text-xs font-mono text-muted-foreground">
                                {i + 1}
                              </span>
                            )}
                          </span>
                          <span className="flex-1 text-xs font-mono uppercase text-foreground/80 truncate">
                            {entry.name}
                          </span>
                          <span className="hud-value text-sm font-bold tabular-nums">
                            {Number(entry.distance).toString().padStart(4, "0")}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className="rounded-xl p-4 border"
                  style={{
                    background: "oklch(0.13 0.03 264)",
                    borderColor: "oklch(0.88 0.22 152 / 0.25)",
                  }}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <Star className="w-3 h-3 text-primary" />
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                      TIP
                    </h3>
                  </div>
                  <p className="text-[11px] font-mono text-muted-foreground leading-relaxed">
                    Speed increases every 50 points. Plan your path, not just
                    your next move!
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* LEADERBOARD */}
          {tab === "leaderboard" && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="max-w-2xl mx-auto"
            >
              <div className="bg-card rounded-xl overflow-hidden game-card-border">
                <div className="px-6 py-5 border-b border-border/30 flex items-center gap-3">
                  <Trophy className="w-6 h-6 text-yellow-400" />
                  <div>
                    <h2 className="font-display text-2xl font-extrabold uppercase text-foreground">
                      LEADERBOARD
                    </h2>
                    <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
                      Top 10 All-Time Scores
                    </p>
                  </div>
                </div>
                <div className="divide-y divide-border/20">
                  {leaderboard.length === 0 && (
                    <div
                      data-ocid="leaderboard.full.empty_state"
                      className="py-20 flex flex-col items-center gap-3 text-muted-foreground"
                    >
                      <Trophy className="w-14 h-14 opacity-15" />
                      <p className="font-mono text-sm uppercase tracking-widest">
                        No scores yet
                      </p>
                      <p className="font-mono text-xs opacity-60">
                        Play a game and submit your first score!
                      </p>
                    </div>
                  )}
                  {leaderboard.map((entry, i) => (
                    <div
                      key={`lb-${entry.name}-${Number(entry.distance)}`}
                      data-ocid={`leaderboard.full.item.${i + 1}`}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-background/30 transition-colors"
                    >
                      <span className="text-2xl w-8 text-center">
                        {i < 3 ? (
                          MEDAL[i]
                        ) : (
                          <span className="font-mono text-sm text-muted-foreground">
                            {i + 1}
                          </span>
                        )}
                      </span>
                      <span className="flex-1 font-mono font-bold uppercase text-foreground">
                        {entry.name}
                      </span>
                      <span className="hud-value text-xl font-bold tabular-nums">
                        {Number(entry.distance).toString().padStart(6, "0")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* HOW TO PLAY */}
          {tab === "howto" && (
            <motion.div
              key="howto"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="max-w-2xl mx-auto space-y-4"
            >
              {[
                {
                  icon: "🎯",
                  title: "OBJECTIVE",
                  color: "#39FF88",
                  text: "Guide the neon snake to eat glowing pellets. Each pellet scores +10 points and grows the snake. The longer you survive and the more you eat, the higher your score!",
                },
                {
                  icon: "🕹️",
                  title: "CONTROLS",
                  color: "#24D8FF",
                  text: "Desktop: Arrow Keys or WASD. Mobile: on-screen D-pad. The snake cannot reverse direction — plan your path carefully.",
                },
                {
                  icon: "💀",
                  title: "GAME OVER",
                  color: "#FF4BD8",
                  text: "The game ends when the snake hits a wall or runs into itself. After a game over, enter your name and submit your score to claim your spot on the leaderboard.",
                },
                {
                  icon: "⚡",
                  title: "SPEED UP",
                  color: "#FF9A3C",
                  text: "Every 50 points, the snake speeds up and the level advances. Higher levels = faster snake = more risk. Can you handle the pressure?",
                },
                {
                  icon: "🌈",
                  title: "PELLET COLORS",
                  color: "#FFE66A",
                  text: "Pellets cycle through neon colors — green, cyan, magenta, orange, and yellow. All are worth 10 points. Collect them all!",
                },
              ].map(({ icon, title, color, text }) => (
                <div
                  key={title}
                  className="bg-card rounded-xl p-5 border border-border/40 hover:border-border/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="text-xl">{icon}</span>
                    <h3
                      className="font-mono text-sm font-bold uppercase tracking-widest"
                      style={{ color }}
                    >
                      {title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {text}
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/20 py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" style={{ color: "#39FF88" }} />
            <span className="neon-text font-bold">NEON SNAKE ARCADE</span>
          </div>
          <span className="flex items-center gap-1">
            © {new Date().getFullYear()} · Built with{" "}
            <Heart className="w-3 h-3 inline text-accent" /> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="neon-cyan hover:underline transition-all"
            >
              caffeine.ai
            </a>
          </span>
        </div>
      </footer>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NeonSnakeApp />
    </QueryClientProvider>
  );
}
