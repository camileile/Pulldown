import { Mark } from "@/components/brand";

/**
 * A drawing of the browser's right-click menu with the Pulldown item, to show
 * where the extension appears. Decorative: the real menu is the browser's.
 */
export function ContextMenuMock({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`pd-menu-mock ${compact ? "pd-menu-mock-compact" : ""}`} aria-hidden="true">
      <div className="pd-menu-video">
        <span className="pd-menu-play" />
        <span className="pd-menu-cursor" />
      </div>
      <ul className="pd-menu">
        <li>Voltar</li>
        <li>Recarregar</li>
        <li className="pd-menu-sep" />
        <li className="pd-menu-active">
          <Mark className="pd-menu-icon" />
          Baixar este vídeo com Pulldown
        </li>
        <li className="pd-menu-sep" />
        <li>Salvar como…</li>
        <li>Inspecionar</li>
      </ul>
    </div>
  );
}
