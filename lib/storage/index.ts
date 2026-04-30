export interface Storage {
  saveImage(storyId: string, sceneIndex: number, png: Buffer): Promise<string>;
  readImageBase64(storyId: string, sceneIndex: number): Promise<string | null>;
}

export { localDiskStorage as storage } from "./localDisk";
