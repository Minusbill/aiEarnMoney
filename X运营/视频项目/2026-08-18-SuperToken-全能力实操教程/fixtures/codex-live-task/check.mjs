import { estimateMinutes } from "./src/estimate.js";

const tasks = [
  { title: "outline", status: "todo" },
  { title: "cover", status: "done" },
  { title: "captions", status: "todo" }
];
const expected = 60;
const actual = estimateMinutes(tasks);

if (actual !== expected) {
  console.error(`CHECK FAILED: expected ${expected} minutes, received ${actual}.`);
  process.exit(1);
}

console.log("CHECK PASSED: unfinished-task estimate is 60 minutes.");
