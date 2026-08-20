// Keeps caption-source-proof text intact while removing punctuation that is redundant on screen.
export const formatCaptionForDisplay = (source: string): string =>
  source.trim().replace(/[。！？；，、…．.!?;,]+$/u, "");
