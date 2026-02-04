/**
 * Parser for OpenClaw session JSONL files
 */

interface ContentBlock {
  type: 'text' | 'thinking' | 'toolCall' | 'toolResult';
  text?: string;
  thinking?: string;
  name?: string;
  id?: string;
  arguments?: Record<string, unknown>;
  content?: ContentBlock[];
}

interface Message {
  role: 'user' | 'assistant' | 'toolResult';
  content: ContentBlock[];
  model?: string;
  provider?: string;
  usage?: {
    input: number;
    output: number;
    totalTokens: number;
  };
  stopReason?: string;
  timestamp?: number;
  toolCallId?: string;
  toolName?: string;
}

interface SessionEntry {
  type: string;
  id: string;
  parentId?: string;
  timestamp: string;
  message: Message;
}

interface ParsedSession {
  entries: SessionEntry[];
  summary: {
    totalMessages: number;
    userMessages: number;
    assistantMessages: number;
    toolCalls: number;
    models: string[];
    startTime: string | null;
    endTime: string | null;
    totalTokens: number;
  };
  conversation: ConversationItem[];
}

interface ConversationItem {
  id: string;
  timestamp: string;
  role: string;
  text?: string;
  thinking?: string;
  toolCalls?: { name: string; id: string; args: Record<string, unknown> }[];
  toolResult?: { name: string; output: string };
}

/**
 * Parse a JSONL string into session entries
 */
export function parseSessionJsonl(jsonlContent: string): ParsedSession {
  const lines = jsonlContent.split('\n').filter(line => line.trim());
  const entries: SessionEntry[] = [];

  for (const line of lines) {
    try {
      const entry = JSON.parse(line) as SessionEntry;
      if (entry.type === 'message') {
        entries.push(entry);
      }
    } catch (e) {
      // Skip invalid JSON lines
      console.warn('Skipping invalid JSON line:', line.slice(0, 100));
    }
  }

  // Build conversation timeline
  const conversation = buildConversation(entries);

  // Calculate summary stats
  const summary = {
    totalMessages: entries.length,
    userMessages: entries.filter(e => e.message.role === 'user').length,
    assistantMessages: entries.filter(e => e.message.role === 'assistant').length,
    toolCalls: entries.filter(e => e.message.role === 'toolResult').length,
    models: [...new Set(entries.map(e => e.message.model).filter(Boolean))] as string[],
    startTime: entries[0]?.timestamp || null,
    endTime: entries[entries.length - 1]?.timestamp || null,
    totalTokens: entries.reduce((sum, e) => sum + (e.message.usage?.totalTokens || 0), 0),
  };

  return { entries, summary, conversation };
}

/**
 * Build a readable conversation from entries
 */
function buildConversation(entries: SessionEntry[]): ConversationItem[] {
  const conversation: ConversationItem[] = [];

  for (const entry of entries) {
    const item: ConversationItem = {
      id: entry.id,
      timestamp: entry.timestamp,
      role: entry.message.role,
    };

    if (entry.message.role === 'user') {
      // Extract user text
      const textBlock = entry.message.content?.find(c => c.type === 'text');
      item.text = textBlock?.text;
    }
    else if (entry.message.role === 'assistant') {
      // Extract assistant thinking and text
      const thinkingBlock = entry.message.content?.find(c => c.type === 'thinking');
      const textBlock = entry.message.content?.find(c => c.type === 'text');
      const toolCalls = entry.message.content?.filter(c => c.type === 'toolCall');

      if (thinkingBlock?.thinking) {
        item.thinking = thinkingBlock.thinking;
      }
      if (textBlock?.text) {
        item.text = textBlock.text;
      }
      if (toolCalls && toolCalls.length > 0) {
        item.toolCalls = toolCalls.map(tc => ({
          name: tc.name || 'unknown',
          id: tc.id || '',
          args: tc.arguments || {},
        }));
      }
    }
    else if (entry.message.role === 'toolResult') {
      // Extract tool result
      const textContent = entry.message.content?.find(c => c.type === 'text');
      item.toolResult = {
        name: entry.message.toolName || 'unknown',
        output: textContent?.text?.slice(0, 500) || '', // Truncate long outputs
      };
    }

    conversation.push(item);
  }

  return conversation;
}

/**
 * Get a human-readable summary of the session
 */
export function getSessionSummary(parsed: ParsedSession): string {
  const { summary } = parsed;
  const duration = summary.startTime && summary.endTime
    ? getTimeDiff(summary.startTime, summary.endTime)
    : 'unknown';

  return `Session Summary:
- Duration: ${duration}
- Messages: ${summary.totalMessages} total (${summary.userMessages} user, ${summary.assistantMessages} assistant)
- Tool calls: ${summary.toolCalls}
- Models used: ${summary.models.join(', ') || 'unknown'}
- Total tokens: ${summary.totalTokens.toLocaleString()}`;
}

/**
 * Extract just the user/assistant text exchanges (no tool calls)
 */
export function getTextConversation(parsed: ParsedSession): string {
  return parsed.conversation
    .filter(item => item.text && (item.role === 'user' || item.role === 'assistant'))
    .map(item => {
      const role = item.role === 'user' ? 'User' : 'Assistant';
      return `[${role}] ${item.text}`;
    })
    .join('\n\n');
}

function getTimeDiff(start: string, end: string): string {
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins} minutes`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hours}h ${mins}m`;
}
