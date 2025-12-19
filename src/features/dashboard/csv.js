import Papa from "papaparse";
import { z } from "zod";

const REQUIRED_HEADERS = ["date", "person", "miles run"];

function normalizeHeader(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function isValidIsoDate(dateStr) {
  // Strict YYYY-MM-DD to avoid locale ambiguity.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dateStr;
}

const RowSchema = z.object({
  date: z.string().trim().refine(isValidIsoDate, {
    message: "date must be in YYYY-MM-DD format",
  }),
  person: z.string().trim().min(1, "person is required"),
  miles: z
    .number({ invalid_type_error: "miles run must be a number" })
    .finite("miles run must be a finite number")
    .min(0, "miles run must be >= 0"),
});

export async function parseRunsCsvFile(file) {
  const text = await file.text();

  const parsed = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: normalizeHeader,
  });

  const errors = [];

  if (parsed.errors?.length) {
    for (const e of parsed.errors) {
      errors.push({
        row: typeof e.row === "number" ? e.row + 1 : null,
        message: e.message || "CSV parse error",
      });
    }
  }

  const fields = (parsed.meta?.fields ?? []).map(normalizeHeader);
  const missing = REQUIRED_HEADERS.filter((h) => !fields.includes(h));
  if (missing.length) {
    errors.push({
      row: null,
      message: `Missing required header(s): ${missing.join(
        ", ",
      )}. Expected: ${REQUIRED_HEADERS.join(", ")}`,
    });
  }

  const runs = [];
  if (!missing.length) {
    const rows = parsed.data ?? [];
    for (let i = 0; i < rows.length; i++) {
      const raw = rows[i] ?? {};
      const date = String(raw["date"] ?? "").trim();
      const person = String(raw["person"] ?? "").trim();

      const milesRaw = raw["miles run"];
      const miles =
        typeof milesRaw === "number"
          ? milesRaw
          : Number(String(milesRaw ?? "").trim());

      const result = RowSchema.safeParse({ date, person, miles });
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            row: i + 2, // header row is 1
            message: issue.message,
          });
        }
        continue;
      }

      runs.push({
        date: result.data.date,
        person: result.data.person,
        miles: result.data.miles,
      });
    }
  }

  return {
    runs,
    errors,
    meta: {
      rowCount: Array.isArray(parsed.data) ? parsed.data.length : 0,
      validRowCount: runs.length,
    },
  };
}


