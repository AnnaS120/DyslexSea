import { describe, it, expect, vi, afterEach } from "vitest";
import { screen, render, cleanup, fireEvent, act } from "@testing-library/react";
import { createRef } from "react";

import * as matchers from "@testing-library/jest-dom/matchers";
expect.extend(matchers);

import ReadingRuler, { ReadingRulerToggle, ReadingRulerLineButtons, HANDLE_HEIGHT } from ".";

// jsdom doesn't lay anything out, so give the text box a fake position and size
const BOX_TOP = 100;
const BOX_HEIGHT = 500;
const MAX_TOP = BOX_HEIGHT - HANDLE_HEIGHT;

function renderRuler(props = {}, { paddingTop = 0 } = {}) {
    render(
        <div data-testid="text-box" style={{ paddingTop: `${paddingTop}px` }}>
            <ReadingRuler lineHeight={30} {...props} />
        </div>,
    );

    vi.spyOn(screen.getByTestId("text-box"), "getBoundingClientRect").mockReturnValue({
        top: BOX_TOP,
        height: BOX_HEIGHT,
    });

    return {
        cover: screen.getByTestId("reading-ruler"),
        handle: screen.getByRole("slider", { name: /reading ruler/i }),
    };
}

describe("ReadingRulerToggle component", () => {
    afterEach(() => {
        cleanup();
    });

    it("renders an off switch labelled 'Reading ruler'", () => {
        render(<ReadingRulerToggle />);

        const toggle = screen.getByRole("switch", { name: "Reading ruler" });
        expect(toggle).toHaveAttribute("aria-checked", "false");
        expect(screen.getByText("Off")).toBeInTheDocument();
    });

    it("shows as on when checked", () => {
        render(<ReadingRulerToggle checked />);

        expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
        expect(screen.getByText("On")).toBeInTheDocument();
    });

    it("calls onChange with the opposite state when clicked", () => {
        const handleChange = vi.fn();
        const { rerender } = render(<ReadingRulerToggle checked={false} onChange={handleChange} />);

        fireEvent.click(screen.getByRole("switch"));
        expect(handleChange).toHaveBeenLastCalledWith(true);

        rerender(<ReadingRulerToggle checked onChange={handleChange} />);
        fireEvent.click(screen.getByRole("switch"));
        expect(handleChange).toHaveBeenLastCalledWith(false);
    });
});

describe("ReadingRuler component", () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("starts by covering all the text", () => {
        const { cover, handle } = renderRuler();

        expect(cover).toHaveStyle({ top: "0px" });
        expect(handle).toHaveAttribute("aria-valuenow", "0");
    });

    it("uses the background colour it's given as the base for its shade", () => {
        const { cover } = renderRuler({ baseColour: "#FFDAB9" });

        expect(cover.style.getPropertyValue("--reading-ruler-base")).toBe("#FFDAB9");
    });

    it("follows the pointer when the top edge is dragged down", () => {
        const { cover, handle } = renderRuler();

        // Grab the bar 5px below its top edge, then drag down
        fireEvent.pointerDown(handle, { clientY: BOX_TOP + 5, pointerId: 1 });
        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 205, pointerId: 1 });

        expect(cover).toHaveStyle({ top: "200px" });
    });

    it("stops following the pointer once released", () => {
        const { cover, handle } = renderRuler();

        fireEvent.pointerDown(handle, { clientY: BOX_TOP, pointerId: 1 });
        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 120, pointerId: 1 });
        fireEvent.pointerUp(handle, { clientY: BOX_TOP + 120, pointerId: 1 });
        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 300, pointerId: 1 });

        expect(cover).toHaveStyle({ top: "120px" });
    });

    it("can't be dragged above the text box or below its bottom edge", () => {
        const { cover, handle } = renderRuler();

        fireEvent.pointerDown(handle, { clientY: BOX_TOP, pointerId: 1 });

        fireEvent.pointerMove(handle, { clientY: BOX_TOP - 50, pointerId: 1 });
        expect(cover).toHaveStyle({ top: "0px" });

        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 5000, pointerId: 1 });
        expect(cover).toHaveStyle({ top: `${MAX_TOP}px` });
        expect(handle).toHaveAttribute("aria-valuenow", "100");
    });

    it("moves one line at a time with the arrow keys", () => {
        const { cover, handle } = renderRuler();

        fireEvent.keyDown(handle, { key: "ArrowDown" });
        fireEvent.keyDown(handle, { key: "ArrowDown" });
        expect(cover).toHaveStyle({ top: "60px" });

        fireEvent.keyDown(handle, { key: "ArrowUp" });
        expect(cover).toHaveStyle({ top: "30px" });
    });

    it("jumps to the start and end with Home and End", () => {
        const { cover, handle } = renderRuler();

        fireEvent.keyDown(handle, { key: "End" });
        expect(cover).toHaveStyle({ top: `${MAX_TOP}px` });

        fireEvent.keyDown(handle, { key: "Home" });
        expect(cover).toHaveStyle({ top: "0px" });
    });

    it("moves one line at a time from the page (Next/Previous line) without snapping", () => {
        const ref = createRef();
        const { cover } = renderRuler({ ref });

        act(() => ref.current.nextLine());
        act(() => ref.current.nextLine());
        expect(cover).toHaveStyle({ top: "60px" });

        act(() => ref.current.previousLine());
        expect(cover).toHaveStyle({ top: "30px" });
    });
});

describe("ReadingRuler with snap to line", () => {
    // Text starts 24px down (the box's padding) and each line is 30px tall,
    // so line edges are at 0 (all covered), 54, 84, 114, ...
    const PADDING = 24;

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("jumps to the nearest line edge while dragging", () => {
        const { cover, handle } = renderRuler({ snapToLine: true }, { paddingTop: PADDING });

        fireEvent.pointerDown(handle, { clientY: BOX_TOP, pointerId: 1 });

        // 70px is closest to the edge after line 2 (84px)
        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 70, pointerId: 1 });
        expect(cover).toHaveStyle({ top: "84px" });

        // 60px is closest to the edge after line 1 (54px)
        fireEvent.pointerMove(handle, { clientY: BOX_TOP + 60, pointerId: 1 });
        expect(cover).toHaveStyle({ top: "54px" });
    });

    it("reveals exactly one more or one fewer line with Next/Previous line", () => {
        const ref = createRef();
        const { cover } = renderRuler({ snapToLine: true, ref }, { paddingTop: PADDING });

        act(() => ref.current.nextLine());
        expect(cover).toHaveStyle({ top: "54px" });

        act(() => ref.current.nextLine());
        expect(cover).toHaveStyle({ top: "84px" });

        act(() => ref.current.previousLine());
        act(() => ref.current.previousLine());
        act(() => ref.current.previousLine());
        expect(cover).toHaveStyle({ top: "0px" });
    });

    it("moves line by line with the arrow keys", () => {
        const { cover, handle } = renderRuler({ snapToLine: true }, { paddingTop: PADDING });

        fireEvent.keyDown(handle, { key: "ArrowDown" });
        expect(cover).toHaveStyle({ top: "54px" });
    });

    it("stops at the last whole line that fits in the box", () => {
        const { cover, handle } = renderRuler({ snapToLine: true }, { paddingTop: PADDING });

        // The furthest the edge can go is 484px; the last line edge before that is 474px
        fireEvent.keyDown(handle, { key: "End" });
        expect(cover).toHaveStyle({ top: "474px" });
    });
});

describe("ReadingRulerToggle used for other switches", () => {
    afterEach(() => {
        cleanup();
    });

    it("shows a custom label", () => {
        render(<ReadingRulerToggle label="Snap to line" />);

        expect(screen.getByRole("switch", { name: "Snap to line" })).toBeInTheDocument();
    });

    it("is muted and can't be switched when disabled", () => {
        const handleChange = vi.fn();
        render(<ReadingRulerToggle label="Snap to line" disabled onChange={handleChange} />);

        const toggle = screen.getByRole("switch", { name: "Snap to line" });
        expect(toggle).toBeDisabled();

        fireEvent.click(toggle);
        expect(handleChange).not.toHaveBeenCalled();
    });

    it("gives each switch its own label", () => {
        render(
            <>
                <ReadingRulerToggle />
                <ReadingRulerToggle label="Snap to line" />
            </>,
        );

        expect(screen.getByRole("switch", { name: "Reading ruler" })).toBeInTheDocument();
        expect(screen.getByRole("switch", { name: "Snap to line" })).toBeInTheDocument();
    });
});

describe("ReadingRulerLineButtons component", () => {
    afterEach(() => {
        cleanup();
    });

    it("calls onPrevious and onNext when clicked", () => {
        const handlePrevious = vi.fn();
        const handleNext = vi.fn();
        render(<ReadingRulerLineButtons onPrevious={handlePrevious} onNext={handleNext} />);

        fireEvent.click(screen.getByRole("button", { name: /previous line/i }));
        fireEvent.click(screen.getByRole("button", { name: /next line/i }));

        expect(handlePrevious).toHaveBeenCalledTimes(1);
        expect(handleNext).toHaveBeenCalledTimes(1);
    });

    it("mutes both buttons when disabled", () => {
        const handleNext = vi.fn();
        render(<ReadingRulerLineButtons onNext={handleNext} disabled />);

        expect(screen.getByRole("button", { name: /previous line/i })).toBeDisabled();
        const next = screen.getByRole("button", { name: /next line/i });
        expect(next).toBeDisabled();

        fireEvent.click(next);
        expect(handleNext).not.toHaveBeenCalled();
    });
});
