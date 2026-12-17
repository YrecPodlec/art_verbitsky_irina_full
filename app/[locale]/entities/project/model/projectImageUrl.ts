// Публичный адрес превью не раскрывает путь оригинала в Blob.
export function projectImageUrl(projectId: string, imageId: string) {
  return `/api/project-images/${encodeURIComponent(projectId)}/${encodeURIComponent(imageId)}`;
}
