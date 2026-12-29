/**
 * Filtro puro das fotos reais do workspace: somente arquivos terminados em
 * `.jpg` cujo nome não contenha `Zone.Identifier` são copiados para
 * `public/images/`.
 */
export function isCopyableImage(fileName: string): boolean {
  return fileName.endsWith(".jpg") && !fileName.includes("Zone.Identifier");
}

/** Aplica `isCopyableImage` preservando a ordem de entrada. */
export function filterCopyableImages(fileNames: string[]): string[] {
  return fileNames.filter(isCopyableImage);
}
