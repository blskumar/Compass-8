import { jsPDF } from 'jspdf';
import {
  ClassTrackId,
  DOMAIN_META,
  DomainId,
  GradeLevel,
  SkillAxis,
  StudentProgress,
} from '../types/aptitude';
import { CLASS_TRACKS } from '../data/syllabusCatalog';
import {
  classifyQuadrant,
  getAxisScores,
  getDomainMetrics,
  getWeakestDomain,
} from './storage';
import { evaluateBadges, getNextClosestBadge } from './badges';
import { getAllTopicCatalog } from '../data/questionEngine';

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];

const AXIS_LABELS: { key: SkillAxis; label: string }[] = [
  { key: 'quantitative', label: 'Quant Math' },
  { key: 'geometryAlgebra', label: 'Algebra & Geo' },
  { key: 'logicalPatterns', label: 'Logic Patterns' },
  { key: 'mentalSpeed', label: 'Mental Speed' },
  { key: 'scientificInquiry', label: 'Science Inquiry' },
  { key: 'socialData', label: 'Social & Data' },
];

export interface PdfReportOptions {
  studentName?: string;
  classTrack?: ClassTrackId;
  combinedGrades?: GradeLevel[];
}

export function generateMasteryPdfReport(
  progress: StudentProgress,
  options: PdfReportOptions = {}
): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth(); // 210
  const pageH = doc.internal.pageSize.getHeight(); // 297
  const margin = 16;
  const contentW = pageW - margin * 2;
  let y = 18;

  const classTrack: ClassTrackId = options.classTrack ?? 'class8';
  const classLabel = CLASS_TRACKS[classTrack].shortLabel;
  const defaultStudentLabel = classTrack === 'class8' ? 'Class 8 Student' : `${classLabel} Student`;
  const cleanName = (options.studentName ?? '').trim() || defaultStudentLabel;
  const generatedDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const overallAccuracy =
    progress.totalSolved > 0
      ? Math.round((progress.totalCorrect / progress.totalSolved) * 100)
      : null;
  const weakestDomain = getWeakestDomain(progress);
  const axisScores = getAxisScores(progress);
  const allBadges = evaluateBadges(progress);
  const unlockedBadges = allBadges.filter((b) => b.unlocked);
  const nextClosestBadge = getNextClosestBadge(allBadges);

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageH - 20) {
      doc.addPage();
      y = 18;
    }
  };

  // --------------------------------------------------------------------------
  // 1. HEADER BAND
  // --------------------------------------------------------------------------
  doc.setFillColor(19, 78, 74); // Deep Pine #134E4A
  doc.roundedRect(margin, y, contentW, 28, 3, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('ScholarQuest', margin + 6, y + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(204, 251, 241); // Soft teal tint
  doc.text('Classes 7–10 Learning & Quantitative Mastery Report', margin + 6, y + 17.5);
  doc.text(`Prepared for: ${cleanName}`, margin + 6, y + 23.2);

  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(`Generated ${generatedDate}`, pageW - margin - 6, y + 10.5, { align: 'right' });
  doc.text('Math | Mental Ability | Science | Social', pageW - margin - 6, y + 23.2, {
    align: 'right',
  });

  y += 35;

  // --------------------------------------------------------------------------
  // 2. EXECUTIVE KPI STRIP (4 EQUAL BOXES)
  // --------------------------------------------------------------------------
  const kpiGap = 4;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const kpis = [
    {
      label: 'Questions Solved',
      value: String(progress.totalSolved),
      sub: `${progress.sessions.length} ${progress.sessions.length === 1 ? 'session' : 'sessions'} logged`,
    },
    {
      label: 'Overall Accuracy',
      value: overallAccuracy !== null ? `${overallAccuracy}%` : 'Not tested',
      sub: progress.totalSolved > 0 ? `${progress.totalCorrect} correct` : 'Take diagnostic',
    },
    {
      label: 'Learning Streak',
      value: `${progress.streakDays}d`,
      sub:
        progress.bestSprintScore > 0
          ? `Best sprint: ${progress.bestSprintScore} Qs`
          : 'Consecutive days',
    },
    {
      label: 'Badges Earned',
      value: `${unlockedBadges.length} / ${allBadges.length}`,
      sub: weakestDomain ? `Focus: ${DOMAIN_META[weakestDomain].shortName}` : 'Start diagnostic',
    },
  ];

  kpis.forEach((kpi, i) => {
    const x = margin + i * (kpiW + kpiGap);
    doc.setFillColor(250, 249, 245); // Warm archival paper
    doc.setDrawColor(222, 218, 208);
    doc.roundedRect(x, y, kpiW, 22, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 106, 98);
    doc.text(kpi.label, x + 3.5, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(24, 24, 27);
    doc.text(kpi.value, x + 3.5, y + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 106, 98);
    doc.text(kpi.sub, x + 3.5, y + 19);
  });

  y += 30;

  // --------------------------------------------------------------------------
  // 3. DOMAIN MASTERY & 6-AXIS RADAR (2-COLUMN SECTION)
  // --------------------------------------------------------------------------
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(24, 24, 27);
  doc.text('Domain Mastery Breakdown', margin, y);
  doc.text('Six-Dimension Aptitude Profile', margin + contentW * 0.57, y);
  y += 5;

  const sectionTopY = y;

  // Left Column: 4 Domain Mastery Cards with vector progress bars
  const leftColW = contentW * 0.53;
  let leftY = sectionTopY;

  DOMAIN_ORDER.forEach((domId) => {
    const meta = DOMAIN_META[domId];
    const m = getDomainMetrics(progress, domId);
    const acc = m.accuracy ?? 0;

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(222, 218, 208);
    doc.roundedRect(margin, leftY, leftColW, 17, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(24, 24, 27);
    doc.text(meta.name, margin + 3.5, leftY + 5.8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(19, 78, 74); // Deep pine
    doc.text(m.accuracy !== null ? `${m.accuracy}%` : '-', margin + leftColW - 3.5, leftY + 5.8, {
      align: 'right',
    });

    // Progress bar track
    const barX = margin + 3.5;
    const barY = leftY + 8.5;
    const barW = leftColW - 7;
    doc.setFillColor(239, 236, 229);
    doc.roundedRect(barX, barY, barW, 2.5, 1, 1, 'F');

    if (m.accuracy !== null) {
      if (acc >= 75) {
        doc.setFillColor(19, 78, 74); // deep teal
      } else if (acc >= 50) {
        doc.setFillColor(180, 83, 9); // ochre amber
      } else {
        doc.setFillColor(190, 18, 60); // rose
      }
      doc.roundedRect(barX, barY, Math.max(2, (barW * acc) / 100), 2.5, 1, 1, 'F');
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 106, 98);
    const detailLine =
      m.attempts > 0
        ? `${m.correct}/${m.attempts} correct | ${m.avgSeconds}s avg pace | ${m.topicsCovered} topics`
        : 'Not yet attempted';
    doc.text(detailLine, margin + 3.5, leftY + 14.8);

    leftY += 19.5;
  });

  // Right Column: Vector 6-Axis Radar Chart
  const rightColX = margin + contentW * 0.57;
  const rightColW = contentW * 0.43;
  const radarBoxH = 75.5;

  doc.setFillColor(250, 249, 245);
  doc.setDrawColor(222, 218, 208);
  doc.roundedRect(rightColX, sectionTopY, rightColW, radarBoxH, 2, 2, 'FD');

  const cx = rightColX + rightColW / 2;
  const cy = sectionTopY + radarBoxH / 2 + 1;
  const maxR = 23;

  const getRadarPt = (idx: number, pct: number) => {
    const angle = (Math.PI * 2 * idx) / AXIS_LABELS.length - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  // Concentric rings
  doc.setDrawColor(214, 210, 199);
  doc.setLineWidth(0.25);
  [33, 66, 100].forEach((ring) => {
    const pts = AXIS_LABELS.map((_, idx) => getRadarPt(idx, ring));
    for (let i = 0; i < pts.length; i++) {
      const next = pts[(i + 1) % pts.length];
      doc.line(pts[i].x, pts[i].y, next.x, next.y);
    }
  });

  // Spokes & labels
  AXIS_LABELS.forEach((axis, idx) => {
    const edge = getRadarPt(idx, 100);
    doc.setDrawColor(214, 210, 199);
    doc.line(cx, cy, edge.x, edge.y);

    const lblPt = getRadarPt(idx, 134);
    const val = axisScores[axis.key];
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(63, 62, 56);
    doc.text(axis.label, lblPt.x, lblPt.y - 1.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(19, 78, 74);
    doc.text(val.attempts > 0 ? `${val.score}%` : '-', lblPt.x, lblPt.y + 2.1, {
      align: 'center',
    });
  });

  // Radar data polygon
  const dataPts = AXIS_LABELS.map((axis, idx) =>
    getRadarPt(idx, Math.max(8, axisScores[axis.key].score))
  );
  doc.setDrawColor(19, 78, 74);
  doc.setLineWidth(0.75);
  for (let i = 0; i < dataPts.length; i++) {
    const next = dataPts[(i + 1) % dataPts.length];
    doc.line(dataPts[i].x, dataPts[i].y, next.x, next.y);
  }
  doc.setFillColor(19, 78, 74);
  dataPts.forEach((pt) => {
    doc.circle(pt.x, pt.y, 1.1, 'F');
  });

  y = Math.max(leftY, sectionTopY + radarBoxH) + 7;

  // --------------------------------------------------------------------------
  // 4. EARNED ACHIEVEMENT BADGES & MILESTONES
  // --------------------------------------------------------------------------
  ensureSpace(28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(24, 24, 27);
  doc.text(`Earned Achievement Badges (${unlockedBadges.length} of ${allBadges.length})`, margin, y);
  y += 5;

  if (unlockedBadges.length === 0) {
    doc.setFillColor(250, 249, 245);
    doc.setDrawColor(222, 218, 208);
    doc.roundedRect(margin, y, contentW, 14, 2, 2, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(87, 86, 79);
    const nextMsg = nextClosestBadge
      ? `No badges unlocked yet. Next closest milestone: ${nextClosestBadge.title} (${nextClosestBadge.progressLabel}).`
      : 'Complete your first diagnostic or solve 10 domain problems to unlock your first virtual merit seal.';
    doc.text(nextMsg, margin + 4, y + 8.5);
    y += 20;
  } else {
    const badgeGap = 4;
    const badgeW = (contentW - badgeGap) / 2;
    const badgeH = 14.5;

    for (let i = 0; i < unlockedBadges.length; i += 2) {
      ensureSpace(badgeH + 3);
      const pair = unlockedBadges.slice(i, i + 2);
      pair.forEach((badge, colIdx) => {
        const bx = margin + colIdx * (badgeW + badgeGap);
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(212, 180, 117); // Archival gold hairline
        doc.roundedRect(bx, y, badgeW, badgeH, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(24, 24, 27);
        doc.text(badge.title, bx + 3.5, y + 5.6);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(180, 83, 9); // Warm amber seal rank
        doc.text(`${badge.tier} Seal`, bx + badgeW - 3.5, y + 5.6, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(87, 86, 79);
        doc.text(`${badge.category}  |  ${badge.progressLabel}`, bx + 3.5, y + 11);
      });
      y += badgeH + 3;
    }
    y += 4;
  }

  // --------------------------------------------------------------------------
  // 5. PARENT & TEACHER COACHING RECOMMENDATIONS
  // --------------------------------------------------------------------------
  ensureSpace(34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(24, 24, 27);
  doc.text('Parent & Teacher Coaching Summary', margin, y);
  y += 5;

  const insights: string[] = [];
  if (progress.totalSolved === 0) {
    insights.push(
      `No assessment sessions have been logged yet. Have the student complete the 12-question Adaptive Diagnostic to establish a balanced baseline across all four ${classLabel} domains.`
    );
    insights.push(
      'Use the four Interactive Skill Labs (Ratio Mixer, Sequence Decoder, Force & Pressure, Longitude Atlas) before timed testing to build intuitive confidence.'
    );
  } else {
    const testedDomains = DOMAIN_ORDER.map((id) => ({
      id,
      name: DOMAIN_META[id].shortName,
      metrics: getDomainMetrics(progress, id),
    })).filter((d) => d.metrics.accuracy !== null);

    if (testedDomains.length > 0) {
      const sorted = [...testedDomains].sort(
        (a, b) => (b.metrics.accuracy ?? 0) - (a.metrics.accuracy ?? 0)
      );
      const strongest = sorted[0];
      const weakest = sorted[sorted.length - 1];

      insights.push(
        `Strongest Domain: ${strongest.name} (${strongest.metrics.accuracy}% accuracy across ${strongest.metrics.attempts} questions, averaging ${strongest.metrics.avgSeconds}s per question).`
      );
      if (weakest.id !== strongest.id || (weakest.metrics.accuracy ?? 0) < 75) {
        insights.push(
          `Primary Growth Focus: ${weakest.name} (${weakest.metrics.accuracy}% accuracy). Recommend revisiting the "${DOMAIN_META[weakest.id].labTitle}" Skill Lab, followed by an 8-question Guided Drill.`
        );
      }
    }

    const slowAccurateTopics = Object.values(progress.topicStats).filter((s) => {
      const acc = Math.round((s.correct / Math.max(1, s.attempts)) * 100);
      const avg = Math.round(s.totalSeconds / Math.max(1, s.attempts));
      const target = Math.round(s.targetSecondsTotal / Math.max(1, s.attempts));
      return classifyQuadrant(acc, avg, target) === 'Accurate · Build Speed';
    });

    if (slowAccurateTopics.length > 0) {
      insights.push(
        `Speed Coaching: Concepts are solid in ${slowAccurateTopics
          .slice(0, 3)
          .map((t) => t.topic)
          .join(', ')}, but solve time exceeds target pace. Practice the 90-Second Mental Sprint to sharpen calculation reflexes.`
      );
    } else if (progress.bestSprintScore === 0) {
      insights.push(
        'Mental Speed Baseline: Try the 90-Second Mental Math Sprint once a week to track rapid calculation fluency alongside conceptual accuracy.'
      );
    }

    if (progress.streakDays > 0) {
      insights.push(
        `Study Consistency: Currently on a ${progress.streakDays}-day consecutive learning streak (${Math.min(7, progress.streakDays)}/7 toward the Weekly Consistency Streak).`
      );
    }
  }

  doc.setFillColor(247, 246, 242); // warm archival paper
  doc.setDrawColor(214, 210, 199); // stone hairline
  const wrappedLines = insights.map((text) => doc.splitTextToSize(`-  ${text}`, contentW - 10));
  const totalTextLines = wrappedLines.reduce((sum, lines) => sum + lines.length, 0);
  const insightBoxH = Math.max(18, totalTextLines * 4.6 + insights.length * 2 + 6);

  ensureSpace(insightBoxH + 4);
  doc.roundedRect(margin, y, contentW, insightBoxH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(39, 39, 42);
  let insY = y + 6.5;
  wrappedLines.forEach((lines) => {
    doc.text(lines, margin + 5, insY);
    insY += lines.length * 4.6 + 2;
  });

  y += insightBoxH + 8;

  // --------------------------------------------------------------------------
  // 6. SYLLABUS TOPIC MASTERY TABLE
  // --------------------------------------------------------------------------
  ensureSpace(24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(24, 24, 27);
  doc.text(`${classLabel} Syllabus Topic Mastery Matrix`, margin, y);
  y += 5;

  const drawTableHeader = () => {
    doc.setFillColor(247, 246, 242);
    doc.setDrawColor(222, 218, 208);
    doc.rect(margin, y, contentW, 7.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(87, 86, 79);
    doc.text('Topic', margin + 3, y + 5);
    doc.text('Subject', margin + 68, y + 5);
    doc.text('Solved', margin + 105, y + 5, { align: 'right' });
    doc.text('Accuracy', margin + 124, y + 5, { align: 'right' });
    doc.text('Avg Pace', margin + 143, y + 5, { align: 'right' });
    doc.text('Diagnostic Status', margin + 148, y + 5);
    y += 7.5;
  };

  drawTableHeader();

  const rawCatalog = getAllTopicCatalog(classTrack);
  const catalog =
    classTrack === 'combined' && options.combinedGrades && options.combinedGrades.length > 0
      ? rawCatalog.filter((entry) => options.combinedGrades!.includes(entry.grade))
      : rawCatalog;
  catalog.forEach((entry, rowIdx) => {
    if (y + 7 > pageH - 18) {
      doc.addPage();
      y = 18;
      drawTableHeader();
    }

    const key = `${entry.domain}::${entry.topic}`;
    const stat = progress.topicStats[key];
    const acc =
      stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : null;
    const avgSec =
      stat && stat.attempts > 0 ? Math.round(stat.totalSeconds / stat.attempts) : null;
    const avgTarget =
      stat && stat.attempts > 0 ? Math.round(stat.targetSecondsTotal / stat.attempts) : 25;
    const quadrant =
      acc !== null && avgSec !== null ? classifyQuadrant(acc, avgSec, avgTarget) : 'Not attempted';

    if (rowIdx % 2 === 1) {
      doc.setFillColor(250, 249, 245);
      doc.rect(margin, y, contentW, 6.8, 'F');
    }
    doc.setDrawColor(239, 236, 229);
    doc.line(margin, y + 6.8, margin + contentW, y + 6.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(24, 24, 27);
    doc.text(entry.topic, margin + 3, y + 4.7);

    doc.setTextColor(87, 86, 79);
    doc.text(DOMAIN_META[entry.domain].shortName, margin + 68, y + 4.7);
    doc.text(String(stat?.attempts ?? 0), margin + 105, y + 4.7, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(24, 24, 27);
    doc.text(acc !== null ? `${acc}%` : '-', margin + 124, y + 4.7, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(87, 86, 79);
    doc.text(avgSec !== null ? `${avgSec}s` : '-', margin + 143, y + 4.7, { align: 'right' });

    if (quadrant === 'Mastered') {
      doc.setTextColor(19, 78, 74);
    } else if (quadrant === 'Accurate · Build Speed') {
      doc.setTextColor(180, 83, 9);
    } else if (quadrant === 'Not attempted') {
      doc.setTextColor(140, 138, 128);
    } else {
      doc.setTextColor(190, 18, 60);
    }
    doc.text(quadrant.replace('·', '-'), margin + 148, y + 4.7);

    y += 6.8;
  });

  // --------------------------------------------------------------------------
  // 7. RECENT SESSIONS LOG (IF AVAILABLE)
  // --------------------------------------------------------------------------
  if (progress.sessions.length > 0) {
    y += 8;
    ensureSpace(26);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(24, 24, 27);
    doc.text('Recent Assessment Sessions', margin, y);
    y += 5;

    progress.sessions.slice(0, 8).forEach((sess) => {
      ensureSpace(7.5);
      const dateStr = new Date(sess.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const label =
        sess.mode === 'diagnostic'
          ? 'Full 4-Subject Diagnostic'
          : sess.mode === 'sprint'
            ? '90-Second Mental Sprint'
            : `${sess.focusDomain ? DOMAIN_META[sess.focusDomain].shortName : 'Domain'} Drill`;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.3);
      doc.setTextColor(39, 39, 42);
      doc.text(`${dateStr}  -  ${label}`, margin + 2, y + 4);

      doc.setTextColor(87, 86, 79);
      doc.text(
        `${sess.correctCount}/${sess.totalQuestions} correct (${sess.accuracy}%) | ${sess.avgSeconds}s avg`,
        pageW - margin - 2,
        y + 4,
        { align: 'right' }
      );
      doc.setDrawColor(239, 236, 229);
      doc.line(margin, y + 6.2, margin + contentW, y + 6.2);
      y += 6.5;
    });
  }

  // --------------------------------------------------------------------------
  // 8. FOOTER WITH PAGE NUMBERS
  // --------------------------------------------------------------------------
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(222, 218, 208);
    doc.line(margin, pageH - 13, pageW - margin, pageH - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(107, 106, 98);
    doc.text('ScholarQuest - Classes 7–10 Quantitative & Aptitude Studio', margin, pageH - 8.5);
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 8.5, { align: 'right' });
  }

  const slugName = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `compass8-mastery-report-${slugName || 'student'}-${dateStamp}.pdf`;
  doc.save(filename);
  return filename;
}
