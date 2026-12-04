import { fireEvent, render, screen } from '@testing-library/react';
import { GraphView } from '@/components/editors/md/organisms/GraphView';
import { seedNotes } from '@/data/editors/md/seed';
import { vi, type Mock } from 'vitest';

const chainable = (): Record<string, Mock> => {
  const self: Record<string, Mock> = {};
  self.id = vi.fn(() => self);
  self.distance = vi.fn(() => self);
  self.strength = vi.fn(() => self);
  return self;
};

vi.mock('d3-force', () => ({
  forceSimulation: vi.fn(() => {
    const sim: Record<string, Mock> = {
      tick: vi.fn(),
      stop: vi.fn(),
      force: vi.fn(),
    };
    sim.force.mockReturnValue(sim);
    sim.stop.mockReturnValue(sim);
    return sim;
  }),
  forceLink: vi.fn(() => chainable()),
  forceManyBody: vi.fn(() => chainable()),
  forceCenter: vi.fn(() => ({})),
  forceCollide: vi.fn(() => ({})),
}));

const resizeObserver = {
  observe: vi.fn(),
  disconnect: vi.fn(),
};

class MockResizeObserver {
  observe(...args: unknown[]): void {
    resizeObserver.observe(...args);
  }
  disconnect(...args: unknown[]): void {
    resizeObserver.disconnect(...args);
  }
}

const createCtx = (): Record<string, unknown> => ({
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  strokeStyle: '',
  lineWidth: 1,
  fillStyle: '',
});

const rect = {
  width: 100,
  height: 80,
  left: 0,
  top: 0,
  right: 100,
  bottom: 80,
  x: 0,
  y: 0,
  toJSON: () => ({}),
};

describe('GraphView', () => {
  const notes = seedNotes();

  afterEach(() => {
    vi.restoreAllMocks();
    resizeObserver.observe.mockClear();
    resizeObserver.disconnect.mockClear();
    delete (global as { ResizeObserver?: unknown }).ResizeObserver;
  });

  it('renders with the graph summary and canvas 2d drawing', () => {
    (global as { ResizeObserver?: unknown }).ResizeObserver =
      MockResizeObserver;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      rect as DOMRect
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createCtx() as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const onSelectNote = vi.fn();
    const onClose = vi.fn();
    render(
      <GraphView notes={notes} onSelectNote={onSelectNote} onClose={onClose} />
    );

    expect(screen.getByRole('heading', { name: 'Graph' })).toBeInTheDocument();
    expect(screen.getByText(/notes · \d+ links/)).toBeInTheDocument();
    expect(screen.getByLabelText('Notes graph')).toBeInTheDocument();
    expect(resizeObserver.observe).toHaveBeenCalled();
  });

  it('shows the hovered note and clears it on mouse leave', () => {
    (global as { ResizeObserver?: unknown }).ResizeObserver =
      MockResizeObserver;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      rect as DOMRect
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createCtx() as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    render(
      <GraphView notes={notes} onSelectNote={vi.fn()} onClose={vi.fn()} />
    );

    const canvas = screen.getByLabelText('Notes graph');
    fireEvent.mouseMove(canvas, { clientX: 50, clientY: 40 });
    expect(screen.getByText('click to open')).toBeInTheDocument();

    fireEvent.mouseLeave(canvas);
    expect(screen.queryByText('click to open')).not.toBeInTheDocument();
  });

  it('selects a note when a node is clicked and ignores empty space', () => {
    (global as { ResizeObserver?: unknown }).ResizeObserver =
      MockResizeObserver;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      rect as DOMRect
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createCtx() as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const onSelectNote = vi.fn();
    render(
      <GraphView notes={notes} onSelectNote={onSelectNote} onClose={vi.fn()} />
    );

    const canvas = screen.getByLabelText('Notes graph');
    fireEvent.click(canvas, { clientX: 50, clientY: 40 });
    expect(onSelectNote).toHaveBeenCalledTimes(1);
    expect(onSelectNote).toHaveBeenCalledWith(expect.any(String));

    fireEvent.click(canvas, { clientX: 500, clientY: 500 });
    expect(onSelectNote).toHaveBeenCalledTimes(1);
  });

  it('closes the graph via the close button', () => {
    (global as { ResizeObserver?: unknown }).ResizeObserver =
      MockResizeObserver;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      rect as DOMRect
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      createCtx() as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(Math, 'random').mockReturnValue(0.5);

    const onClose = vi.fn();
    render(
      <GraphView notes={notes} onSelectNote={vi.fn()} onClose={onClose} />
    );

    fireEvent.click(screen.getByLabelText('Close graph'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('mounts safely when there is no canvas 2d context', () => {
    render(
      <GraphView notes={notes} onSelectNote={vi.fn()} onClose={vi.fn()} />
    );

    expect(screen.getByRole('heading', { name: 'Graph' })).toBeInTheDocument();
  });
});
