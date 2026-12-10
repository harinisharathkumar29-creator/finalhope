import { scoreLostFoundPair } from '../utils/scoring';

/**
 * Finds and ranks matches across locally stored lost and found reports.
 */
export function findAllMatchPairs(reports = [], minScore = 25) {
  const lostList = reports.filter((r) => r.type === 'lost');
  const foundList = reports.filter((r) => r.type === 'found');
  const pairs = [];

  for (const lost of lostList) {
    for (const found of foundList) {
      const evaluation = scoreLostFoundPair(lost, found);
      if (evaluation.totalScore >= minScore) {
        pairs.push({
          ...evaluation,
          lostReport: lost,
          foundReport: found,
        });
      }
    }
  }

  return pairs.sort((a, b) => b.totalScore - a.totalScore);
}

export function findMatchesForReport(targetReport, allReports = [], minScore = 20) {
  if (!targetReport) return [];
  const oppositeType = targetReport.type === 'lost' ? 'found' : 'lost';
  const candidates = allReports.filter((r) => r.type === oppositeType && r.id !== targetReport.id);

  return candidates
    .map((candidate) => {
      const lost = targetReport.type === 'lost' ? targetReport : candidate;
      const found = targetReport.type === 'found' ? targetReport : candidate;
      const evaluation = scoreLostFoundPair(lost, found);
      return {
        ...evaluation,
        lostReport: lost,
        foundReport: found,
      };
    })
    .filter((m) => m.totalScore >= minScore)
    .sort((a, b) => b.totalScore - a.totalScore);
}
