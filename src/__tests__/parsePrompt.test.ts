import { describe, it, expect } from 'vitest';
import { parsePrompt } from '../common/libs/parsePrompt';

describe('parsePrompt', () => {
  it('returns a single text part for plain text', () => {
    const result = parsePrompt('What is a closure?');
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ type: 'text', content: 'What is a closure?' });
  });

  it('splits text and a code block into two parts', () => {
    const prompt = 'What does this do?\n```\nconst x = 1;\n```';
    const result = parsePrompt(prompt);
    expect(result).toHaveLength(2);
    expect(result[0].type).toBe('text');
    expect(result[1].type).toBe('code');
    expect(result[1].content).toBe('const x = 1;');
  });

  it('handles a prompt that is only a code block', () => {
    const prompt = '```\nconsole.log(x)\n```';
    const result = parsePrompt(prompt);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('code');
    expect(result[0].content).toBe('console.log(x)');
  });

  it('preserves text before and after a code block', () => {
    const prompt = 'Question:\n```\nlet a = 1\n```\nWhat is a?';
    const result = parsePrompt(prompt);
    expect(result).toHaveLength(3);
    expect(result[0].type).toBe('text');
    expect(result[1].type).toBe('code');
    expect(result[2].type).toBe('text');
  });
});
