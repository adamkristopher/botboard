/**
 * OpenClaw Log Types
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'trace';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  subsystem?: string;
  tool?: string;
  duration?: number;
  metadata?: Record<string, unknown>;
  error?: string; // For parse errors
}

export interface AuditEvent {
  id: string;
  timestamp: Date;
  type: 'tool_call' | 'message' | 'error' | 'session';
  summary: string;
  details: LogEntry;
}

export interface LogStats {
  totalEntries: number;
  errorCount: number;
  warnCount: number;
  toolCalls: number;
  uniqueTools: string[];
  timeRange: {
    start: string;
    end: string;
  };
}

export interface LogFilter {
  date?: string;
  level?: LogLevel;
  search?: string;
  limit?: number;
  offset?: number;
}
