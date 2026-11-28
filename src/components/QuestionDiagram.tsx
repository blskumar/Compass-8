import { DiagramSpec } from '../types/aptitude';

interface QuestionDiagramProps {
  spec: DiagramSpec;
}

export function QuestionDiagram({ spec }: QuestionDiagramProps) {
  if (spec.type === 'series-arcs') {
    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {spec.terms.map((term, idx) => {
            const isMissing = term === '?';
            return (
              <div key={idx} className="flex items-center gap-3">
                <div
                  className={`min-w-[54px] h-12 px-3 rounded-lg flex items-center justify-center font-mono text-lg font-semibold tabular-nums border ${
                    isMissing
                      ? 'bg-[#134E4A]/10 dark:bg-[#2DD4BF]/15 border-[#134E4A] dark:border-[#2DD4BF] text-[#134E4A] dark:text-[#5EEAD4] border-dashed'
                      : 'bg-white dark:bg-[#1F221D] border-[#DEDAD0] dark:border-[#32352E] text-[#18181B] dark:text-[#F3F1EA]'
                  }`}
                >
                  {term}
                </div>
                {idx < spec.terms.length - 1 && (
                  <span className="text-[#8C8A80] dark:text-[#78756C] font-mono text-sm" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (spec.type === 'bar-chart') {
    const maxVal = Math.max(...spec.bars.map((b) => b.value), 10);
    const chartH = 140;
    const chartW = 380;
    const barW = 48;
    const gap = (chartW - spec.bars.length * barW) / (spec.bars.length + 1);

    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <div className="flex items-baseline justify-between mb-3">
          <span className="text-xs font-semibold text-[#3F3E38] dark:text-[#D6D3C8]">{spec.title}</span>
          <span className="text-xs font-mono text-[#6B6A62] dark:text-[#8D8A7F]">Unit: {spec.unit}</span>
        </div>
        <svg
          viewBox={`0 0 ${chartW} ${chartH + 36}`}
          className="w-full max-w-[440px] mx-auto overflow-visible"
          role="img"
          aria-label={spec.title}
        >
          {/* Baseline */}
          <line
            x1="8"
            y1={chartH}
            x2={chartW - 8}
            y2={chartH}
            className="stroke-[#CBC6B9] dark:stroke-[#3D4138]"
            strokeWidth="1.5"
          />
          {/* Midline */}
          <line
            x1="8"
            y1={chartH / 2}
            x2={chartW - 8}
            y2={chartH / 2}
            className="stroke-[#E5E2D9] dark:stroke-[#2C2F29]"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          {spec.bars.map((bar, i) => {
            const h = Math.max(12, (bar.value / maxVal) * (chartH - 24));
            const x = gap + i * (barW + gap);
            const y = chartH - h;
            return (
              <g key={bar.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx="6"
                  className={
                    bar.highlight
                      ? 'fill-[#134E4A] dark:fill-[#14B8A6]'
                      : 'fill-[#A8A498] dark:fill-[#54584E]'
                  }
                />
                <text
                  x={x + barW / 2}
                  y={y - 8}
                  textAnchor="middle"
                  className="fill-[#18181B] dark:fill-[#F3F1EA] text-[12px] font-mono font-semibold"
                >
                  {bar.value}
                </text>
                <text
                  x={x + barW / 2}
                  y={chartH + 20}
                  textAnchor="middle"
                  className="fill-[#57564F] dark:fill-[#A3A095] text-[12px] font-medium"
                >
                  {bar.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (spec.type === 'geometry-trapezium') {
    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <svg viewBox="0 0 340 150" className="w-full max-w-[360px] mx-auto" role="img" aria-label="Trapezium diagram">
          <polygon
            points="95,30 245,30 295,120 45,120"
            className="fill-[#134E4A]/10 dark:fill-[#2DD4BF]/15 stroke-[#134E4A] dark:stroke-[#2DD4BF]"
            strokeWidth="2"
          />
          {/* Height dashed line */}
          <line
            x1="95"
            y1="30"
            x2="95"
            y2="120"
            className="stroke-[#18181B] dark:stroke-[#E5E2D8]"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <rect
            x="95"
            y="108"
            width="12"
            height="12"
            fill="none"
            className="stroke-[#18181B] dark:stroke-[#E5E2D8]"
            strokeWidth="1.2"
          />
          <text x="170" y="21" textAnchor="middle" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[13px] font-semibold">
            a = {spec.sideA} {spec.unit}
          </text>
          <text x="170" y="140" textAnchor="middle" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[13px] font-semibold">
            b = {spec.sideB} {spec.unit}
          </text>
          <text x="106" y="80" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[12px] font-semibold">
            h = {spec.height} {spec.unit}
          </text>
        </svg>
      </div>
    );
  }

  if (spec.type === 'geometry-triangle') {
    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <svg viewBox="0 0 320 155" className="w-full max-w-[340px] mx-auto" role="img" aria-label="Right triangle diagram">
          <polygon
            points="70,25 70,125 250,125"
            className="fill-[#134E4A]/10 dark:fill-[#2DD4BF]/15 stroke-[#134E4A] dark:stroke-[#2DD4BF]"
            strokeWidth="2"
          />
          <rect
            x="70"
            y="111"
            width="14"
            height="14"
            fill="none"
            className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
            strokeWidth="1.5"
          />
          <text x="58" y="80" textAnchor="end" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[12px] font-semibold">
            {spec.height} {spec.unit}
          </text>
          <text x="160" y="144" textAnchor="middle" className="fill-[#18181B] dark:fill-[#F3F1EA] font-mono text-[12px] font-semibold">
            {spec.base} {spec.unit}
          </text>
          <text x="178" y="66" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[13px] font-semibold">
            {spec.hypotenuseLabel}
          </text>
        </svg>
      </div>
    );
  }

  if (spec.type === 'force-block') {
    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <svg viewBox="0 0 360 155" className="w-full max-w-[380px] mx-auto" role="img" aria-label="Force and pressure diagram">
          {/* Surface */}
          <rect x="30" y="118" width="300" height="22" rx="4" className="fill-[#E5E2D9] dark:fill-[#2A2D27]" />
          {/* Block */}
          <rect x="135" y="58" width="90" height="60" rx="4" className="fill-[#1F2421] dark:fill-[#343934]" />
          {/* Downward force arrow */}
          <line x1="180" y1="12" x2="180" y2="52" className="stroke-[#134E4A] dark:stroke-[#2DD4BF]" strokeWidth="3" />
          <polygon points="180,58 172,46 188,46" className="fill-[#134E4A] dark:fill-[#2DD4BF]" />
          <text x="194" y="34" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[13px] font-semibold">
            F = {spec.forceN} N
          </text>
          <text x="180" y="93" textAnchor="middle" className="fill-[#FAF9F6] font-mono text-[12px]">
            Area: {spec.areaCm2} cm²
          </text>
          <text x="180" y="133" textAnchor="middle" className="fill-[#3F3E38] dark:fill-[#D6D3C8] text-[11px] font-medium">
            {spec.surfaceLabel}
          </text>
        </svg>
      </div>
    );
  }

  if (spec.type === 'mirror-angle') {
    if (spec.mode === 'two-mirrors') {
      return (
        <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
          <svg viewBox="0 0 320 150" className="w-full max-w-[340px] mx-auto" role="img" aria-label="Two mirrors angled diagram">
            {/* Mirror 1 horizontal */}
            <line x1="70" y1="125" x2="260" y2="125" className="stroke-[#18181B] dark:stroke-[#E5E2D8]" strokeWidth="4" />
            {/* Mirror 2 at 60 deg */}
            <line x1="70" y1="125" x2="165" y2="20" className="stroke-[#18181B] dark:stroke-[#E5E2D8]" strokeWidth="4" />
            {/* Angle arc */}
            <path d="M 112 125 A 42 42 0 0 0 98 94" fill="none" className="stroke-[#134E4A] dark:stroke-[#2DD4BF]" strokeWidth="2" />
            <text x="122" y="112" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[13px] font-semibold">
              θ = {spec.angleDeg}°
            </text>
            {/* Object bead */}
            <circle cx="170" cy="90" r="7" className="fill-[#134E4A] dark:fill-[#2DD4BF]" />
            <text x="184" y="94" className="fill-[#3F3E38] dark:fill-[#D6D3C8] text-[12px] font-medium">
              Object bead
            </text>
          </svg>
        </div>
      );
    }

    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <svg viewBox="0 0 340 150" className="w-full max-w-[360px] mx-auto" role="img" aria-label="Plane mirror reflection diagram">
          {/* Mirror surface */}
          <line x1="40" y1="120" x2="300" y2="120" className="stroke-[#18181B] dark:stroke-[#E5E2D8]" strokeWidth="4" />
          {/* Normal */}
          <line x1="170" y1="22" x2="170" y2="120" className="stroke-[#78756C] dark:stroke-[#8D8A7F]" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="176" y="34" className="fill-[#6B6A62] dark:fill-[#A3A095] text-[11px] font-medium">
            Normal (90°)
          </text>
          {/* Incident ray */}
          <line x1="65" y1="45" x2="170" y2="120" className="stroke-[#134E4A] dark:stroke-[#2DD4BF]" strokeWidth="2.2" />
          {/* Reflected ray */}
          <line x1="170" y1="120" x2="275" y2="45" className="stroke-[#B45309] dark:stroke-[#F59E0B]" strokeWidth="2.2" strokeDasharray="4 3" />
          <text x="92" y="112" className="fill-[#134E4A] dark:fill-[#2DD4BF] font-mono text-[12px] font-semibold">
            {spec.angleDeg}°
          </text>
          <text x="184" y="78" className="fill-[#B45309] dark:fill-[#FBBF24] font-mono text-[12px] font-semibold">
            r = ?
          </text>
        </svg>
      </div>
    );
  }

  if (spec.type === 'direction-grid') {
    // Compute normalized path
    const pts: { x: number; y: number }[] = [{ x: 0, y: 0 }];
    for (const s of spec.steps) {
      const prev = pts[pts.length - 1];
      if (s.dir === 'E') pts.push({ x: prev.x + s.dist, y: prev.y });
      if (s.dir === 'W') pts.push({ x: prev.x - s.dist, y: prev.y });
      if (s.dir === 'N') pts.push({ x: prev.x, y: prev.y - s.dist });
      if (s.dir === 'S') pts.push({ x: prev.x, y: prev.y + s.dist });
    }
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const scale = Math.min(180 / spanX, 90 / spanY);
    const mapX = (x: number) => 80 + (x - minX) * scale;
    const mapY = (y: number) => 30 + (y - minY) * scale;

    const polyStr = pts.map((p) => `${mapX(p.x)},${mapY(p.y)}`).join(' ');
    const startPt = pts[0];
    const endPt = pts[pts.length - 1];

    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <svg viewBox="0 0 360 150" className="w-full max-w-[380px] mx-auto" role="img" aria-label="Direction path diagram">
          {/* Compass indicator top right */}
          <g transform="translate(320, 32)">
            <line x1="0" y1="-14" x2="0" y2="14" className="stroke-[#9D9A8F] dark:stroke-[#6E6C64]" strokeWidth="1.2" />
            <line x1="-14" y1="0" x2="14" y2="0" className="stroke-[#9D9A8F] dark:stroke-[#6E6C64]" strokeWidth="1.2" />
            <text x="0" y="-17" textAnchor="middle" className="fill-[#57564F] dark:fill-[#B8B5AA] text-[10px] font-mono font-semibold">N</text>
            <text x="19" y="3" textAnchor="start" className="fill-[#6B6A62] dark:fill-[#8D8A7F] text-[10px] font-mono">E</text>
          </g>
          {/* Dashed shortest line */}
          <line
            x1={mapX(startPt.x)}
            y1={mapY(startPt.y)}
            x2={mapX(endPt.x)}
            y2={mapY(endPt.y)}
            className="stroke-[#B45309] dark:stroke-[#F59E0B]"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {/* Walked path */}
          <polyline
            points={polyStr}
            fill="none"
            className="stroke-[#134E4A] dark:stroke-[#2DD4BF]"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx={mapX(startPt.x)} cy={mapY(startPt.y)} r="5" className="fill-[#18181B] dark:fill-[#F3F1EA]" />
          <circle cx={mapX(endPt.x)} cy={mapY(endPt.y)} r="5" className="fill-[#B45309] dark:fill-[#F59E0B]" />
          <text
            x={mapX(startPt.x) - 8}
            y={mapY(startPt.y) + 18}
            className="fill-[#3F3E38] dark:fill-[#D6D3C8] text-[11px] font-medium"
          >
            Start
          </text>
          <text
            x={mapX(endPt.x) + 8}
            y={mapY(endPt.y) - 6}
            className="fill-[#B45309] dark:fill-[#FBBF24] text-[11px] font-semibold"
          >
            End
          </text>
        </svg>
      </div>
    );
  }

  if (spec.type === 'timeline') {
    return (
      <div className="bg-[#FAF9F5] dark:bg-[#151714] border border-[#E5E2D9] dark:border-[#2C2F29] rounded-xl p-5 my-4">
        <div className="relative flex items-start justify-between gap-2 pt-2">
          <div className="absolute left-6 right-6 top-5 h-0.5 bg-[#D6D2C7] dark:bg-[#32352E]" aria-hidden="true" />
          {spec.events.map((ev) => (
            <div key={ev.year} className="relative flex flex-col items-center text-center flex-1">
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white dark:bg-[#191B17] ${
                  ev.highlight
                    ? 'border-[#134E4A] dark:border-[#2DD4BF]'
                    : 'border-[#9D9A8F] dark:border-[#5D6057]'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    ev.highlight
                      ? 'bg-[#134E4A] dark:bg-[#2DD4BF]'
                      : 'bg-[#9D9A8F] dark:bg-[#5D6057]'
                  }`}
                />
              </div>
              <span
                className={`mt-2 font-mono text-sm font-semibold tabular-nums ${
                  ev.highlight
                    ? 'text-[#134E4A] dark:text-[#2DD4BF]'
                    : 'text-[#3F3E38] dark:text-[#D6D3C8]'
                }`}
              >
                {ev.year}
              </span>
              <span className="mt-0.5 text-xs text-[#57564F] dark:text-[#A3A095] leading-snug max-w-[110px]">
                {ev.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
