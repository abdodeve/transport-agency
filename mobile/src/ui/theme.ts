/**
 * Brand colours as hex, for the few places that cannot use Tailwind classes
 * (navigation headers, status bar, app.json). Keep in sync with the RGB tokens in global.css.
 */
export const brand = {
  primary: '#0F626E', // --primary: 15 98 110
  onPrimary: '#FFFFFF',
  background: '#F6F9F9', // --background: 246 249 249
} as const;
