import { File, Paths } from "expo-file-system";

export function getFullImagePath(filename: string | null | undefined): string {
  if (!filename) return "";
  return new File(Paths.document, filename).uri;
}

export function getFilenameFromPath(pathOrFilename: string): string {
  return pathOrFilename.split("/").pop() ?? pathOrFilename;
}

export async function saveImagePermanently(tempUri: string, personId: number, index: number, type?: string) {
  let filename: string;
  switch(type) {
    case "image": 
      filename = `${personId}_${Date.now()}_${index}.jpg`;
      break;
    case "video": 
      filename = `${personId}_${Date.now()}_${index}.mp4`;
      break;
    default:
      filename = `${personId}_${Date.now()}_${index}.jpg`;
  }
  const sourceFile = new File(tempUri);
  const destFile = new File(Paths.document, filename);
  console.log(destFile)
  sourceFile.copy(destFile);
  return filename;
}

export const lockSuppression = { current: false };