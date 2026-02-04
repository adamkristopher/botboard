/**
 * LogEntry Component Tests
 */

import { render, screen } from '@testing-library/react';
import LogEntry from '@/components/LogEntry';
import type { LogEntry as LogEntryType } from '@/lib/types/log';

const mockEntry: LogEntryType = {
  timestamp: '2026-02-01T10:00:00Z',
  level: 'info',
  message: 'Test message',
};

describe('LogEntry', () => {
  it('renders timestamp and message', () => {
    render(<LogEntry entry={mockEntry} />);

    // Check for time format (HH:MM:SS) without checking exact value due to timezone
    const timeElement = screen.getByText(/\d{2}:\d{2}:\d{2}/);
    expect(timeElement).toBeInTheDocument();
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('renders level badge', () => {
    render(<LogEntry entry={mockEntry} />);

    expect(screen.getByText('INFO')).toBeInTheDocument();
  });

  it('applies error styling for error level', () => {
    const errorEntry: LogEntryType = { ...mockEntry, level: 'error', message: 'Error occurred' };
    const { container } = render(<LogEntry entry={errorEntry} />);

    const row = container.querySelector('.log-entry-error');
    expect(row).toBeInTheDocument();
  });

  it('displays subsystem when provided', () => {
    const entryWithSubsystem: LogEntryType = {
      ...mockEntry,
      subsystem: 'gateway',
    };
    render(<LogEntry entry={entryWithSubsystem} />);

    expect(screen.getByText('gateway')).toBeInTheDocument();
  });

  it('displays tool when provided', () => {
    const entryWithTool: LogEntryType = {
      ...mockEntry,
      tool: 'bash',
    };
    render(<LogEntry entry={entryWithTool} />);

    expect(screen.getByText('bash')).toBeInTheDocument();
  });

  it('displays duration when provided', () => {
    const entryWithDuration: LogEntryType = {
      ...mockEntry,
      duration: 150,
    };
    render(<LogEntry entry={entryWithDuration} />);

    expect(screen.getByText('150ms')).toBeInTheDocument();
  });

  it('handles different log levels with correct styling', () => {
    const levels: Array<LogEntryType['level']> = ['debug', 'info', 'warn', 'error', 'trace'];

    levels.forEach((level) => {
      const { container, unmount } = render(
        <LogEntry entry={{ ...mockEntry, level }} />
      );

      const badge = container.querySelector(`.log-level-${level}`);
      expect(badge).toBeInTheDocument();
      unmount();
    });
  });
});
