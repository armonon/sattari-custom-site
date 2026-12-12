import { it, expect, vi } from 'vitest';
import { deferredSessionSave } from './deferredSessionSave';
it('serializes asynchronous writes and flushes the newest pending revision', async () => {
  let finish;
  const write = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        })
    )
    .mockResolvedValue(undefined);
  const report = vi.fn(),
    saver = deferredSessionSave(write, report);
  saver.schedule({ revision: 1 });
  const first = saver.flush();
  saver.schedule({ revision: 2 });
  const second = saver.flush();
  expect(write).toHaveBeenCalledTimes(1);
  finish();
  await Promise.all([first, second]);
  expect(write.mock.calls.map(([item]) => item.revision)).toEqual([1, 2]);
  expect(report).not.toHaveBeenCalled();
});
it('coalesces rapid edits, flushes latest on close, and reports conflicts', async () => {
  vi.useFakeTimers();
  try {
    const write = vi.fn(),
      report = vi.fn(),
      saver = deferredSessionSave(write, report);
    for (let i = 0; i < 200; i++) saver.schedule({ revision: i });
    expect(write).not.toHaveBeenCalled();
    vi.advanceTimersByTime(600);
    expect(write).toHaveBeenCalledExactlyOnceWith({ revision: 199 });
    saver.schedule({ revision: 200 });
    saver.flush();
    expect(write).toHaveBeenLastCalledWith({ revision: 200 });
    write.mockImplementation(() => {
      throw new Error('Another Studio tab');
    });
    saver.schedule({ revision: 201 });
    await expect(saver.flush()).rejects.toThrow('Another Studio tab');
    expect(report).toHaveBeenCalledOnce();
  } finally {
    vi.useRealTimers();
  }
});

it('retains a failed background save and blocks save-dependent work until retry succeeds', async () => {
  const error = new Error('Storage quota exceeded');
  const write = vi.fn().mockRejectedValue(error);
  const report = vi.fn();
  const saver = deferredSessionSave(write, report);
  const snapshot = { revision: 1 };
  saver.schedule(snapshot);
  saver.flushBackground();
  await vi.waitFor(() => expect(report).toHaveBeenCalledOnce());
  const destructiveWork = vi.fn();
  await expect(saver.flush().then(destructiveWork)).rejects.toBe(error);
  expect(destructiveWork).not.toHaveBeenCalled();
  write.mockResolvedValue(undefined);
  await saver.flush();
  expect(write).toHaveBeenLastCalledWith(snapshot);
  expect(write).toHaveBeenCalledTimes(3);
});

it('preserves newer edits when an older in-flight write fails', async () => {
  let rejectWrite;
  const write = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((resolve, reject) => {
          rejectWrite = reject;
        })
    )
    .mockResolvedValue(undefined);
  const saver = deferredSessionSave(write, vi.fn());
  saver.schedule({ revision: 1 });
  const first = saver.flush();
  saver.schedule({ revision: 2 });
  const waiting = saver.flush();
  const firstFailure = expect(first).rejects.toThrow('write failed');
  const waitingFailure = expect(waiting).rejects.toThrow('write failed');
  rejectWrite(new Error('write failed'));
  await Promise.all([firstFailure, waitingFailure]);
  expect(write).toHaveBeenCalledTimes(1);
  await saver.flush();
  expect(write.mock.calls.map(([item]) => item.revision)).toEqual([1, 2]);
});

it('retries a synchronous storage failure with the retained snapshot', async () => {
  const write = vi.fn().mockImplementationOnce(() => {
    throw new Error('unavailable');
  });
  const saver = deferredSessionSave(write, vi.fn());
  saver.schedule({ revision: 1 });
  await expect(saver.flush()).rejects.toThrow('unavailable');
  await saver.flush();
  expect(write.mock.calls.map(([item]) => item.revision)).toEqual([1, 1]);
});
