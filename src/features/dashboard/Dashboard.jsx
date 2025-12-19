import { useMemo, useState } from "react";
import { AlertCircle, Download, FileUp } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { parseRunsCsvFile } from "./csv";
import {
  computeMetrics,
  groupByPerson,
  totalsByDate,
  totalsByPerson,
} from "./metrics";
import { MilesByPersonBarChart, OverallMilesByDateChart } from "./Charts";

function MetricCard({ label, value, helper }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
      </CardHeader>
      {helper ? <CardContent className="pt-0 text-sm text-muted-foreground">{helper}</CardContent> : null}
    </Card>
  );
}

function formatNumber(n, digits = 1) {
  if (typeof n !== "number" || Number.isNaN(n)) return "—";
  return n.toFixed(digits);
}

export function Dashboard() {
  const [runs, setRuns] = useState([]);
  const [errors, setErrors] = useState([]);
  const [meta, setMeta] = useState({ rowCount: 0, validRowCount: 0 });
  const [selectedPerson, setSelectedPerson] = useState("");
  const [isParsing, setIsParsing] = useState(false);

  const overallMetrics = useMemo(() => computeMetrics(runs), [runs]);
  const byPerson = useMemo(() => groupByPerson(runs), [runs]);
  const people = useMemo(() => [...byPerson.keys()].sort((a, b) => a.localeCompare(b)), [byPerson]);

  const overallSeries = useMemo(() => totalsByDate(runs), [runs]);
  const totalsPersonSeries = useMemo(() => totalsByPerson(runs), [runs]);

  const personRuns = useMemo(() => {
    if (!selectedPerson) return [];
    return byPerson.get(selectedPerson) ?? [];
  }, [byPerson, selectedPerson]);
  const personMetrics = useMemo(() => computeMetrics(personRuns), [personRuns]);
  const personSeries = useMemo(() => totalsByDate(personRuns), [personRuns]);

  async function onPickFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    try {
      const result = await parseRunsCsvFile(file);
      setRuns(result.runs);
      setErrors(result.errors);
      setMeta(result.meta);

      const nextPeople = [...new Set(result.runs.map((r) => r.person))].sort((a, b) =>
        a.localeCompare(b),
      );
      setSelectedPerson(nextPeople[0] ?? "");
    } finally {
      setIsParsing(false);
    }
  }

  const hasData = runs.length > 0;

  return (
    <div className="container py-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">CSV Runner Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a CSV with <span className="font-medium text-foreground">date</span>,{" "}
            <span className="font-medium text-foreground">person</span>,{" "}
            <span className="font-medium text-foreground">miles run</span>.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <a href="/sample.csv" className="inline-flex">
            <Button variant="outline" className="gap-2">
              <Download />
              Download sample CSV
            </Button>
          </a>
          <label className="inline-flex">
            <span className="sr-only">Upload CSV</span>
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={onPickFile}
              disabled={isParsing}
            />
          </label>
        </div>
      </header>

      {errors.length ? (
        <div className="mt-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <div>
              <AlertTitle>CSV validation errors</AlertTitle>
              <AlertDescription>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {errors.slice(0, 8).map((e, idx) => (
                    <li key={`${idx}-${e.message}`}>
                      {e.row ? <span className="font-medium">Row {e.row}:</span> : null}{" "}
                      {e.message}
                    </li>
                  ))}
                </ul>
                {errors.length > 8 ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Showing first 8 errors (total: {errors.length}).
                  </p>
                ) : null}
              </AlertDescription>
            </div>
          </Alert>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Rows parsed"
          value={String(meta.rowCount)}
          helper="Total data rows in CSV (excluding header)."
        />
        <MetricCard
          label="Valid runs"
          value={String(meta.validRowCount)}
          helper="Rows that passed validation."
        />
        <MetricCard label="Total miles" value={formatNumber(overallMetrics.total, 1)} />
        <MetricCard label="Average miles / run" value={formatNumber(overallMetrics.avg, 2)} />
      </div>

      {!hasData ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="h-5 w-5" />
              Upload to get started
            </CardTitle>
            <CardDescription>
              Use the sample CSV to see overall + per-person charts and summary metrics.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Tip: dates must be <span className="font-medium text-foreground">YYYY-MM-DD</span>.
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="overall" className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList>
              <TabsTrigger value="overall">Overall</TabsTrigger>
              <TabsTrigger value="person">Per person</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overall">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Total miles by date</CardTitle>
                  <CardDescription>Daily total across all runners.</CardDescription>
                </CardHeader>
                <CardContent>
                  <OverallMilesByDateChart data={overallSeries} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Total miles by person</CardTitle>
                  <CardDescription>Total miles summed across all dates.</CardDescription>
                </CardHeader>
                <CardContent>
                  <MilesByPersonBarChart data={totalsPersonSeries} />
                </CardContent>
              </Card>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <MetricCard label="Min miles / run" value={formatNumber(overallMetrics.min, 2)} />
              <MetricCard label="Max miles / run" value={formatNumber(overallMetrics.max, 2)} />
              <MetricCard label="Runs (count)" value={String(overallMetrics.count)} />
            </div>
          </TabsContent>

          <TabsContent value="person">
            <div className="flex flex-col gap-4">
              <Card>
                <CardHeader className="gap-2 sm:flex-row sm:items-end sm:justify-between sm:space-y-0">
                  <div>
                    <CardTitle>Person view</CardTitle>
                    <CardDescription>Select a person to see their trends and metrics.</CardDescription>
                  </div>
                  <div className="w-full sm:w-64">
                    <Select value={selectedPerson} onValueChange={setSelectedPerson}>
                      <SelectTrigger aria-label="Select person">
                        <SelectValue placeholder="Pick a person" />
                      </SelectTrigger>
                      <SelectContent>
                        {people.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedPerson ? (
                    <OverallMilesByDateChart data={personSeries} />
                  ) : (
                    <p className="text-sm text-muted-foreground">No person selected.</p>
                  )}
                </CardContent>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard label="Total miles" value={formatNumber(personMetrics.total, 1)} />
                <MetricCard label="Average miles / run" value={formatNumber(personMetrics.avg, 2)} />
                <MetricCard label="Min miles / run" value={formatNumber(personMetrics.min, 2)} />
                <MetricCard label="Max miles / run" value={formatNumber(personMetrics.max, 2)} />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}


