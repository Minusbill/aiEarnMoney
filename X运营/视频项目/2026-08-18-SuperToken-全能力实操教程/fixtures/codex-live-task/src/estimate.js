export function estimateMinutes(tasks) {
  return tasks.filter((task) => task.status !== "done").length * 30;
}
