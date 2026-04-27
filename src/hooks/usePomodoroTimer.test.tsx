import { act, renderHook } from "@testing-library/react";

import { usePomodoroTimer } from "@/hooks/usePomodoroTimer";

describe("usePomodoroTimer", () => {
  it("supports pause and resume transitions", () => {
    vi.useFakeTimers();

    const { result } = renderHook(() =>
      usePomodoroTimer({
        focusDurationMinutes: 1,
      }),
    );

    act(() => {
      result.current.start();
    });

    expect(result.current.status).toBe("running");

    act(() => {
      vi.advanceTimersByTime(5_000);
      result.current.pause();
    });

    expect(result.current.status).toBe("paused");
    expect(result.current.remainingSeconds).toBe(55);

    act(() => {
      result.current.resume();
    });

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.status).toBe("running");
    expect(result.current.remainingSeconds).toBe(50);

    vi.useRealTimers();
  });

  it("completes the focus cycle and notifies the callback", async () => {
    vi.useFakeTimers();
    const onFocusComplete = vi.fn();

    renderHook(() =>
      usePomodoroTimer({
        focusDurationMinutes: 1,
        autoStart: true,
        onFocusComplete,
      }),
    );

    await act(async () => {
      vi.advanceTimersByTime(60_000);
      await Promise.resolve();
    });

    expect(onFocusComplete).toHaveBeenCalledTimes(1);
    expect(onFocusComplete.mock.calls[0]?.[0].durationMinutes).toBe(1);

    vi.useRealTimers();
  });
});
