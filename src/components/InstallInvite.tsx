import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canPromptInstall, isStandalone, promptInstall, subscribeInstallPrompt } from "@/lib/install-prompt";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "pitwall-install-dismissed-at";
const DISMISS_DAYS = 30;

function wasDismissedRecently(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const at = Number(raw);
    return Number.isFinite(at) && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // Sin almacenamiento disponible: simplemente se vuelve a preguntar.
  }
}

export function InstallInvite({ className }: { className?: string }) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [native, setNative] = useState(false);

  // Se decide después de montar, porque en el servidor no existe el navegador.
  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    setShow(touch && !isStandalone() && !wasDismissedRecently());
    setNative(canPromptInstall());
    return subscribeInstallPrompt(() => setNative(canPromptInstall()));
  }, []);

  if (!show) return null;

  const dismiss = () => {
    rememberDismissal();
    setShow(false);
  };

  const goToGuide = () => navigate({ to: "/ajustes", search: { tab: "app" } });

  const onYes = async () => {
    if (!native) {
      await goToGuide();
      return;
    }

    const result = await promptInstall();
    if (result === "accepted") setShow(false);
    else if (result === "dismissed") dismiss();
    else await goToGuide();
  };

  return (
    <section className={cn("fade-up rounded-2xl border bg-card p-5", className)}>
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Smartphone className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold uppercase">¿Querés PitWall en tu pantalla de inicio?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Se abre desde un ícono, a pantalla completa, como cualquier otra app.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => void onYes()}
              className="bg-gradient-primary font-semibold transition-transform active:scale-95"
            >
              {native ? "Sí, instalar" : "Sí, mostrame cómo"}
            </Button>
            <Button type="button" variant="outline" onClick={dismiss} className="transition-transform active:scale-95">
              Ahora no
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}