export function parsePrompt(text: string) {
  const lines = text.split('\n');

  const parts: { type: 'text' | 'code'; content: string }[] = [];

  let buffer: string[] = [];
  let inCode = false;

  for (let line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        parts.push({
          type: 'code',
          content: buffer.join('\n'),
        });
        buffer = [];
        inCode = false;
      } else {
        if (buffer.length > 0) {
          parts.push({
            type: 'text',
            content: buffer.join('\n'),
          });
          buffer = [];
        }
        inCode = true;
      }
    } else {
      buffer.push(line);
    }
  }

  // leftover buffer
  if (buffer.length > 0) {
    parts.push({
      type: inCode ? 'code' : 'text',
      content: buffer.join('\n'),
    });
  }

  return parts;
}