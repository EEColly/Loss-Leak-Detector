import { NextRequest, NextResponse } from 'next/server';
import { parseCSV } from '@/lib/parseCSV';
import { calcStats } from '@/lib/calcStats';
import { calcStrategyStats, calcHourlyStats } from '@/lib/analytics';
import { calcDisciplineScore } from '@/lib/disciplineScore';
import { generateCoachReport } from '@/lib/insightEngine';
import { ParseSummary } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const text = await file.text();
    const {
      trades,
      errors: parseErrors,
      broker,
      totalRows,
      parsedRows,
      skippedRows,
      hasTimestamps,
      sampleDates,
    } = parseCSV(text);

    const parseSummary: ParseSummary = {
      broker,
      totalRows,
      parsedRows,
      skippedRows,
      hasTimestamps,
      sampleDates,
    };

    if (trades.length === 0) {
      return NextResponse.json(
        {
          error: `No valid trades found. We detected a ${broker} format but could not parse any rows. Check that your CSV has the required columns.`,
          parseErrors,
          parseSummary,
        },
        { status: 422 }
      );
    }

    // Run all calculations
    const stats = calcStats(trades);
    const strategies = calcStrategyStats(trades);
    const hourly = calcHourlyStats(trades);
    const discipline = calcDisciplineScore(stats, trades, hourly);
    const report = generateCoachReport(trades, stats, strategies, hourly, discipline);
    const insights = [...report.hurting, ...report.doing_well];

    return NextResponse.json({
      trades,
      stats,
      insights,
      report,
      parseErrors,
      parseSummary,
    });
  } catch (err) {
    console.error('Analysis error:', err);
    return NextResponse.json({ error: 'Failed to analyze trades' }, { status: 500 });
  }
}
