export type BoxModel = "fsob" | "blurt";
export type BoxViewer = { show(model: BoxModel): void; readonly model: BoxModel; dispose(): void };
export function createBoxViewer(
  container: HTMLElement,
  options?: {
    model?: BoxModel;
    assetsBase?: string;
    autoRotate?: boolean;
    autoRotateSpeed?: number;
    zoom?: boolean;
    preload?: boolean;
    onStatus?: (s: { state: "loading" | "ready" | "error"; model: string; error?: Error }) => void;
  },
): BoxViewer;
