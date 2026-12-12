// Coalesce continuous fader/note edits without serializing the entire project
// on each pointer event. Call flush on pagehide/visibility loss and unmount.
export function deferredSessionSave(write, report, delay = 600) {
  let pending,
    timer,
    firstAt = 0,
    inflight;
  const flush = async () => {
    clearTimeout(timer);
    if (inflight) return inflight.then(flush);
    if (!pending) return;
    const value = pending;
    pending = undefined;
    firstAt = 0;
    const failed = (error) => {
      // Keep the newest edit available for retry, including after a background
      // save failed before an explicit save-before-reset/cleanup flush.
      if (!pending) pending = value;
      report(error);
      throw error;
    };
    try {
      const result = write(value);
      if (result?.then) {
        inflight = Promise.resolve(result)
          .catch(failed)
          .finally(() => {
            inflight = null;
          });
        return inflight;
      }
    } catch (error) {
      return failed(error);
    }
  };
  // Timer and page lifecycle callers cannot await failures. Explicit callers
  // must use flush so they do not proceed with destructive work after failure.
  const flushBackground = () => void flush().catch(() => {});
  return {
    schedule(value) {
      pending = value;
      firstAt ||= Date.now();
      clearTimeout(timer);
      timer = setTimeout(
        flushBackground,
        Math.max(0, Math.min(delay, 3000 - (Date.now() - firstAt)))
      );
    },
    flush,
    flushBackground,
  };
}
