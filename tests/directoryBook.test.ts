import assert from "node:assert/strict";
import test from "node:test";
import { ALUMNI_DIRECTORY } from "@/data/alumni";
import {
  buildDirectoryBookModel,
  filterDirectoryAlumni,
  getMemberInitial,
  sortAlumniAlphabetically,
} from "@/lib/directory/directoryBook";
import { filterAlumniRecords } from "@/lib/directory/search";
import { type AlumnusDossier } from "@/types/alumni";

const SAMPLE_RECORDS: AlumnusDossier[] = [
  {
    id: "m-2",
    fullName: "Vikram Rao",
    batchYear: 2002,
    branch: "CSE",
    industry: "Tech & AI",
    hyderabadZone: "HITEC City",
    headlineRole: "Staff Architect",
    bio: "Cloud systems architect in HITEC City.",
    isRepresentativeSlot: false,
  },
  {
    id: "m-1",
    fullName: "Ananya Deshmukh",
    batchYear: 1978,
    branch: "CIVIL",
    industry: "Infrastructure & Energy",
    hyderabadZone: "Begumpet",
    headlineRole: "Chief Structural Consultant",
    bio: "Veteran civil pioneer.",
    isRepresentativeSlot: false,
  },
  {
    id: "m-3",
    fullName: "ananya Deshmukh",
    batchYear: 1975,
    branch: "MECH",
    industry: "Infrastructure & Energy",
    hyderabadZone: "Secunderabad",
    headlineRole: "Plant Director",
    bio: "RECW pioneer.",
    isRepresentativeSlot: false,
  },
];

test("sortAlumniAlphabetically orders A-Z without mutating original array", () => {
  const snapshot = [...SAMPLE_RECORDS];
  const sorted = sortAlumniAlphabetically(SAMPLE_RECORDS);

  assert.deepEqual(SAMPLE_RECORDS, snapshot);
  assert.equal(sorted[0].id, "m-3");
  assert.equal(sorted[1].id, "m-1");
  assert.equal(sorted[2].id, "m-2");
});

test("filterAlumniRecords supports multi-token search, branch synonyms, and decades", () => {
  const sorted = sortAlumniAlphabetically(SAMPLE_RECORDS);

  const bySynonym = filterAlumniRecords(sorted, {
    query: "computer science '02",
  });
  assert.equal(bySynonym.length, 1);
  assert.equal(bySynonym[0].id, "m-2");

  const byDecade = filterDirectoryAlumni(sorted, {
    query: "",
    branch: "All",
    decade: "1960s–70s",
  });
  assert.deepEqual(
    byDecade.map((m) => m.id),
    ["m-3", "m-1"]
  );
});

test("buildDirectoryBookModel creates balanced pages, spreads, and letter index", () => {
  const sorted = sortAlumniAlphabetically(ALUMNI_DIRECTORY);
  const model = buildDirectoryBookModel(sorted, 6);

  assert.equal(model.pages.length, Math.ceil(sorted.length / 6));
  assert.equal(model.spreads.length, Math.ceil(model.pages.length / 2));

  const firstName = sorted[0].fullName;
  const firstLetter = getMemberInitial(firstName);
  assert.equal(model.letterToPage[firstLetter], 0);
  assert.ok(model.activeLetters.includes(firstLetter));
});
