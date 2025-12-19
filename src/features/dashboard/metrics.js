export function computeMetrics(runs) {
  if (!runs.length) {
    return { avg: 0, min: 0, max: 0, total: 0, count: 0 };
  }

  let total = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const r of runs) {
    total += r.miles;
    min = Math.min(min, r.miles);
    max = Math.max(max, r.miles);
  }

  return {
    avg: total / runs.length,
    min,
    max,
    total,
    count: runs.length,
  };
}

export function groupByPerson(runs) {
  const map = new Map();
  for (const r of runs) {
    const key = r.person;
    const arr = map.get(key) ?? [];
    arr.push(r);
    map.set(key, arr);
  }
  return map;
}

export function totalsByDate(runs) {
  const byDate = new Map();
  for (const r of runs) {
    byDate.set(r.date, (byDate.get(r.date) ?? 0) + r.miles);
  }
  return [...byDate.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, miles]) => ({ date, miles }));
}

export function totalsByPerson(runs) {
  const byPerson = new Map();
  for (const r of runs) {
    byPerson.set(r.person, (byPerson.get(r.person) ?? 0) + r.miles);
  }
  return [...byPerson.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([person, miles]) => ({ person, miles }));
}


