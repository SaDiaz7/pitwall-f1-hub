import { useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useChallenges } from "@/hooks/useChallenges";
import { useFriends } from "@/hooks/useFriends";
import { getInitials } from "@/hooks/useProfile";
import type { ChallengeItem, ChallengeOther } from "@/lib/challenges";
import { GAME_LABELS } from "@/lib/games";
import { cn } from "@/lib/utils";

type Tone = "action" | "win" | "lose" | "draw" | "wait";

const TONE_STYLES: Record<Tone, string> = {
  action: "border-primary/60",
  win: "border-emerald-400/60 bg-emerald-500/10",
  lose: "border-red-400/50 bg-red-500/10",
  draw: "border-amber-400/50 bg-amber-500/10",
  wait: "",
};

const TONE_TEXT: Record<Tone, string> = {
  action: "text-primary",
  win: "text-emerald-400",
  lose: "text-red-400",
  draw: "text-amber-400",
  wait: "text-muted-foreground",
};

const nameOf = (person: ChallengeOther) => person.display_name || person.username || "Sin nombre";

function describe(item: ChallengeItem): { text: string; tone: Tone } {
  const name = nameOf(item.other);
  const unit = item.game === "hl" ? "aciertos" : "pts";
  const score = `${item.my_score ?? 0} a ${item.their_score ?? 0} ${unit}`;

  if (item.outcome === "won") return { text: `¡Ganaste! ${score}`, tone: "win" };
  if (item.outcome === "lost") return { text: `Perdiste. ${score}`, tone: "lose" };
  if (item.outcome === "draw") return { text: `Empate. ${score}`, tone: "draw" };
  if (item.outcome === "expired") return { text: "Sin respuesta", tone: "wait" };

  if (item.outcome === "invited") return { text: "Te retó · aceptá antes de jugar", tone: "action" };
  if (item.outcome === "awaiting") return { text: `Esperando que ${name} acepte`, tone: "wait" };
  if (item.outcome === "declined") {
    return {
      text: item.direction === "sent" ? `${name} rechazó el reto` : "Rechazaste el reto",
      tone: "wait",
    };
  }
  if (item.outcome === "void") {
    return {
      text: item.direction === "sent" ? `${name} jugó sin aceptar · reto anulado` : "Jugaste sin aceptar · reto anulado",
      tone: "wait",
    };
  }

  if (!item.my_finished) {
    return {
      text: item.direction === "received" ? "Reto aceptado · jugá tu partida" : `${name} aceptó · jugá tu partida`,
      tone: "action",
    };
  }
  return { text: `Esperando a ${name}`, tone: "wait" };
}

function dayLabel(date: string, today: string): string {
  if (date === today) return "Hoy";
  return new Date(`${date}T12:00:00`).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

function stagger(index: number): CSSProperties {
  return { "--i": Math.min(index, 8) } as CSSProperties;
}

function PersonAvatar({ person }: { person: ChallengeOther }) {
  return (
    <Avatar className="h-9 w-9 shrink-0">
      {person.avatar_url && <AvatarImage src={person.avatar_url} alt="" />}
      <AvatarFallback className="bg-secondary text-xs font-bold">{getInitials(nameOf(person))}</AvatarFallback>
    </Avatar>
  );
}

export function ChallengesPanel({ refreshKey, canChallenge }: { refreshKey: number; canChallenge: boolean }) {
  const { data, loading, error, challenge, respond } = useChallenges(refreshKey);
  const { rows } = useFriends();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  if (loading) return <div className="skeleton h-32 max-w-3xl" />;
  if (error || !data) return null;

  const friends = rows.filter((row) => row.relation === "friends");
  const challengedToday = new Set(
    data.items.filter((item) => item.play_date === data.today).map((item) => item.other.user_id),
  );
  const available = canChallenge ? friends.filter((friend) => !challengedToday.has(friend.user_id)) : [];

  const onChallenge = async (friendId: string) => {
    setBusyId(friendId);
    setMessage(null);
    const result = await challenge(friendId);
    setBusyId(null);
    setMessage(
      result.ok
        ? { type: "ok", text: "¡Reto enviado! Tu amigo tiene que aceptarlo antes de jugar." }
        : { type: "error", text: result.message },
    );
  };

  const onRespond = async (challengeId: string, accept: boolean) => {
    setBusyId(challengeId);
    setMessage(null);
    const result = await respond(challengeId, accept);
    setBusyId(null);
    setMessage(
      result.ok
        ? { type: "ok", text: accept ? "¡Reto aceptado! Jugá tu partida para competir." : "Reto rechazado." }
        : { type: "error", text: result.message },
    );
  };

  return (
    <section className="fade-up max-w-5xl space-y-4">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold uppercase">
          <Trophy className="h-6 w-6 text-primary" aria-hidden="true" /> Retos con amigos
        </h2>
        <p className="text-sm text-muted-foreground">
          Retá a un amigo que todavía no haya empezado el juego de hoy. Tiene que aceptar antes de jugar; después cada
          uno juega por su cuenta y, cuando los dos terminan, se compara quién lo hizo mejor.
        </p>
      </div>

      {message && (
        <p
          className={cn(
            "rounded-md p-2 text-sm",
            message.type === "ok" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive",
          )}
        >
          {message.text}
        </p>
      )}

      {friends.length === 0 && data.items.length === 0 ? (
        <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          Todavía no tenés amigos en la app.{" "}
          <Link to="/amigos" className="font-semibold text-primary hover:underline">
            Buscalos en Amigos
          </Link>{" "}
          para poder retarlos.
        </p>
      ) : (
        <>
          {canChallenge && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Retar a…</p>
              {available.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {friends.length === 0
                    ? "Agregá amigos para poder retarlos."
                    : "Ya retaste (o te retaron) a todos tus amigos hoy."}
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {available.map((friend, index) => (
                    <li key={friend.user_id} className="fade-up" style={stagger(index)}>
                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => void onChallenge(friend.user_id)}
                        className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm font-semibold transition hover:border-primary/60 active:scale-95 disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
                      >
                        <Avatar className="h-7 w-7">
                          {friend.avatar_url && <AvatarImage src={friend.avatar_url} alt="" />}
                          <AvatarFallback className="bg-secondary text-[10px] font-bold">
                            {getInitials(friend.display_name || friend.username)}
                          </AvatarFallback>
                        </Avatar>
                        {busyId === friend.user_id ? "Enviando…" : friend.display_name || friend.username || "Sin nombre"}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {data.items.length > 0 && (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-2">
              {data.items.map((item, index) => {
                const state = describe(item);
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "fade-up flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border bg-card p-3",
                      TONE_STYLES[state.tone],
                    )}
                    style={stagger(index)}
                  >
                    <PersonAvatar person={item.other} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{nameOf(item.other)}</p>
                      <p className={cn("truncate text-xs font-semibold", TONE_TEXT[state.tone])}>{state.text}</p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {dayLabel(item.play_date, data.today)} · {GAME_LABELS[item.game] ?? item.game}
                      </p>
                    </div>
                    {item.outcome === "invited" && (
                      <div className="flex w-full gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={busyId !== null}
                          onClick={() => void onRespond(item.id, true)}
                          className="bg-gradient-primary font-semibold transition-transform active:scale-95"
                        >
                          Aceptar
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busyId !== null}
                          onClick={() => void onRespond(item.id, false)}
                          className="transition-transform active:scale-95"
                        >
                          Rechazar
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {data.records.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Historial</p>
              <ul className="flex flex-wrap gap-2">
                {data.records.map((record) => (
                  <li
                    key={record.other.user_id}
                    className="rounded-full border bg-card px-3 py-1 text-xs font-semibold tabular-nums"
                  >
                    {nameOf(record.other)}:{" "}
                    <span className="text-emerald-400">{record.wins} G</span> ·{" "}
                    <span className="text-red-400">{record.losses} P</span> ·{" "}
                    <span className="text-amber-400">{record.draws} E</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}