export function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
