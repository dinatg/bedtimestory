import { promises as fs } from "fs";
import path from "path";
import type { Storage } from "./index";

const ROOT = path.join(process.cwd(), "public", "stories");

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

function dirFor(storyId: string) {
  return path.join(ROOT, storyId);
}

function imagePath(storyId: string, sceneIndex: number) {
  return path.join(dirFor(storyId), `scene-${sceneIndex}.png`);
}

export const localDiskStorage: Storage = {
  async saveImage(storyId, sceneIndex, png) {
    await ensureDir(dirFor(storyId));
    const file = imagePath(storyId, sceneIndex);
    await fs.writeFile(file, png);
    return `/stories/${storyId}/scene-${sceneIndex}.png`;
  },

  async readImageBase64(storyId, sceneIndex) {
    try {
      const buf = await fs.readFile(imagePath(storyId, sceneIndex));
      return buf.toString("base64");
    } catch {
      return null;
    }
  },
};
