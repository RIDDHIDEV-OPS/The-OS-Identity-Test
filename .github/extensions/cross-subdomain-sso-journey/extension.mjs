import { CanvasError, createCanvas, joinSession } from "@microsoft/copilot-sdk/extension";
import declaration from "./extension.json" with { type: "json" };
import { closeJourneyServer, openJourneyServer } from "./server.mjs";

await joinSession({
  canvases: {
    definitions: declaration.canvases.map((canvas) =>
      createCanvas({
        ...canvas,
        open: async ({ instanceId }) => {
          try {
            const url = await openJourneyServer(instanceId);
            return { title: canvas.displayName, url };
          } catch (error) {
            throw new CanvasError(
              "CANVAS_SERVER_START_FAILED",
              error instanceof Error ? error.message : "Unable to start the journey canvas server."
            );
          }
        },
        onClose: async ({ instanceId }) => {
          await closeJourneyServer(instanceId);
        },
      })
    ),
  },
});
