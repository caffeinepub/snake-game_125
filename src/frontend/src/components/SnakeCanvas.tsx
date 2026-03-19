import { useCallback, useEffect, useRef } from "react";

const CELL = 20;
const COLS = 25;
const ROWS = 20;
const W = COLS * CELL;
const H = ROWS * CELL;

const FOOD_COLORS = ["#39FF88", "#24D8FF", "#FF4BD8", "#FF9A3C", "#FFE66A"];

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Pt = { x: number; y: number };
export type GameStatus = "idle" | "playing" | "gameover";

const OPP: Record<Dir, Dir> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

function initSnake(): Pt[] {
  const y = Math.floor(ROWS / 2);
  return Array.from({ length: 5 }, (_, i) => ({ x: 7 - i, y }));
}

function randFood(snake: Pt[]): Pt {
  let p: Pt;
  do {
    p = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
  } while (snake.some((s) => s.x === p.x && s.y === p.y));
  return p;
}

interface Props {
  status: GameStatus;
  onScore: (s: number) => void;
  onGameOver: (s: number) => void;
}

export function SnakeCanvas({ status, onScore, onGameOver }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const snakeRef = useRef<Pt[]>(initSnake());
  const foodRef = useRef<Pt>(randFood(snakeRef.current));
  const foodColorRef = useRef(FOOD_COLORS[0]);
  const dirRef = useRef<Dir>("RIGHT");
  const nextDirRef = useRef<Dir>("RIGHT");
  const scoreRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  const onScoreRef = useRef(onScore);
  const onGameOverRef = useRef(onGameOver);
  onScoreRef.current = onScore;
  onGameOverRef.current = onGameOver;

  const drawScene = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#070b18";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(36,216,255,0.07)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL, 0);
      ctx.lineTo(x * CELL, H);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL);
      ctx.lineTo(W, y * CELL);
      ctx.stroke();
    }

    const f = foodRef.current;
    const fc = foodColorRef.current;
    ctx.save();
    ctx.shadowColor = fc;
    ctx.shadowBlur = 18;
    ctx.fillStyle = fc;
    ctx.beginPath();
    ctx.arc(
      f.x * CELL + CELL / 2,
      f.y * CELL + CELL / 2,
      CELL / 2 - 3,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(f.x * CELL + CELL / 2, f.y * CELL + CELL / 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    snakeRef.current.forEach((seg, i) => {
      ctx.save();
      const isHead = i === 0;
      if (isHead) {
        ctx.shadowColor = "#39FF88";
        ctx.shadowBlur = 20;
      }
      const alpha = isHead ? 1 : Math.max(0.28, 1 - i * 0.028);
      ctx.fillStyle = isHead ? "#39FF88" : `rgba(57,255,136,${alpha})`;
      const p = isHead ? 1 : 2;
      const r = isHead ? 5 : 3;
      ctx.beginPath();
      ctx.roundRect(
        seg.x * CELL + p,
        seg.y * CELL + p,
        CELL - p * 2,
        CELL - p * 2,
        r,
      );
      ctx.fill();
      if (isHead) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#070b18";
        const ex =
          dirRef.current === "LEFT" ? -3 : dirRef.current === "RIGHT" ? 3 : 0;
        const ey =
          dirRef.current === "UP" ? -3 : dirRef.current === "DOWN" ? 3 : 0;
        const cx = seg.x * CELL + CELL / 2 + ex;
        const cy = seg.y * CELL + CELL / 2 + ey;
        const offX =
          dirRef.current === "UP" || dirRef.current === "DOWN" ? 3 : 0;
        const offY =
          dirRef.current === "LEFT" || dirRef.current === "RIGHT" ? 3 : 0;
        ctx.beginPath();
        ctx.arc(cx - offX, cy - offY, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + offX, cy + offY, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    for (let y = 0; y < H; y += 4) {
      ctx.fillStyle = "rgba(0,0,0,0.1)";
      ctx.fillRect(0, y, W, 2);
    }

    const grad = ctx.createRadialGradient(
      W / 2,
      H / 2,
      H * 0.2,
      W / 2,
      H / 2,
      H * 0.82,
    );
    grad.addColorStop(0, "transparent");
    grad.addColorStop(1, "rgba(0,0,0,0.52)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }, []);

  const drawOverlay = useCallback(
    (headline: string, headColor: string, sub: string, sub2 = "") => {
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      drawScene();
      ctx.save();
      ctx.fillStyle = "rgba(5,8,22,0.82)";
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.shadowColor = headColor;
      ctx.shadowBlur = 32;
      ctx.fillStyle = headColor;
      ctx.font = "bold 38px 'Bricolage Grotesque', sans-serif";
      ctx.fillText(headline, W / 2, H / 2 - 36);
      ctx.shadowColor = "#24D8FF";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#24D8FF";
      ctx.font = "14px 'JetBrains Mono', monospace";
      ctx.fillText(sub, W / 2, H / 2 + 10);
      if (sub2) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(154,166,192,0.8)";
        ctx.font = "12px 'JetBrains Mono', monospace";
        ctx.fillText(sub2, W / 2, H / 2 + 36);
      }
      ctx.restore();
    },
    [drawScene],
  );

  const loop = useCallback(
    (t: number) => {
      if (!runningRef.current) return;
      const spd = Math.max(60, 150 - scoreRef.current * 0.4);
      if (t - lastTimeRef.current >= spd) {
        lastTimeRef.current = t;
        dirRef.current = nextDirRef.current;

        const { x: hx, y: hy } = snakeRef.current[0];
        let nx = hx;
        let ny = hy;
        if (dirRef.current === "UP") ny--;
        else if (dirRef.current === "DOWN") ny++;
        else if (dirRef.current === "LEFT") nx--;
        else nx++;

        const hitWall = nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS;
        const hitSelf = snakeRef.current.some((s) => s.x === nx && s.y === ny);
        if (hitWall || hitSelf) {
          runningRef.current = false;
          cancelAnimationFrame(rafRef.current);
          drawOverlay(
            "GAME OVER",
            "#FF4BD8",
            `FINAL SCORE: ${scoreRef.current.toString().padStart(4, "0")}`,
            "ENTER YOUR NAME BELOW TO SAVE",
          );
          onGameOverRef.current(scoreRef.current);
          return;
        }

        const ate = nx === foodRef.current.x && ny === foodRef.current.y;
        const newSnake = [{ x: nx, y: ny }, ...snakeRef.current];
        if (!ate) {
          newSnake.pop();
        } else {
          scoreRef.current += 10;
          foodRef.current = randFood(newSnake);
          foodColorRef.current =
            FOOD_COLORS[Math.floor(Math.random() * FOOD_COLORS.length)];
          onScoreRef.current(scoreRef.current);
        }
        snakeRef.current = newSnake;
      }
      drawScene();
      rafRef.current = requestAnimationFrame(loop);
    },
    [drawScene, drawOverlay],
  );

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    runningRef.current = false;

    if (status === "playing") {
      snakeRef.current = initSnake();
      foodRef.current = randFood(snakeRef.current);
      foodColorRef.current =
        FOOD_COLORS[Math.floor(Math.random() * FOOD_COLORS.length)];
      dirRef.current = "RIGHT";
      nextDirRef.current = "RIGHT";
      scoreRef.current = 0;
      lastTimeRef.current = 0;
      runningRef.current = true;
      rafRef.current = requestAnimationFrame(loop);
      setTimeout(() => canvasRef.current?.focus(), 50);
    } else if (status === "idle") {
      requestAnimationFrame(() =>
        drawOverlay(
          "NEON SNAKE",
          "#39FF88",
          "PRESS START OR ↵ ENTER TO PLAY",
          "USE ARROW KEYS OR WASD",
        ),
      );
    }
    return () => {
      cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, [status, loop, drawOverlay]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!runningRef.current) return;
      const map: Record<string, Dir> = {
        ArrowUp: "UP",
        w: "UP",
        W: "UP",
        ArrowDown: "DOWN",
        s: "DOWN",
        S: "DOWN",
        ArrowLeft: "LEFT",
        a: "LEFT",
        A: "LEFT",
        ArrowRight: "RIGHT",
        d: "RIGHT",
        D: "RIGHT",
      };
      const d = map[e.key];
      if (d) {
        e.preventDefault();
        if (d !== OPP[dirRef.current]) nextDirRef.current = d;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const dpad = (d: Dir) => {
    if (!runningRef.current) return;
    if (d !== OPP[dirRef.current]) nextDirRef.current = d;
  };

  return (
    <div className="flex flex-col items-center gap-3 p-2">
      <div style={{ width: "100%", maxWidth: W, aspectRatio: `${W}/${H}` }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          tabIndex={0}
          className="outline-none block"
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      <div
        className="grid grid-cols-3 gap-1.5 mt-1"
        aria-label="Directional controls"
      >
        <div />
        <button
          type="button"
          data-ocid="game.dpad_up.button"
          onPointerDown={() => dpad("UP")}
          className="dpad-btn"
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          data-ocid="game.dpad_left.button"
          onPointerDown={() => dpad("LEFT")}
          className="dpad-btn"
        >
          ◀
        </button>
        <div
          className="w-11 h-11 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.13 0.03 264)",
            border: "1px solid oklch(0.22 0.028 264)",
          }}
        >
          <span className="text-[8px] font-mono text-muted-foreground opacity-50">
            DIR
          </span>
        </div>
        <button
          type="button"
          data-ocid="game.dpad_right.button"
          onPointerDown={() => dpad("RIGHT")}
          className="dpad-btn"
        >
          ▶
        </button>
        <div />
        <button
          type="button"
          data-ocid="game.dpad_down.button"
          onPointerDown={() => dpad("DOWN")}
          className="dpad-btn"
        >
          ▼
        </button>
        <div />
      </div>
    </div>
  );
}
