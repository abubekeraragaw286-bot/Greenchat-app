export const colors = {
  bg: "#0B0B0D",
  card: "#16161A",
  card2: "#1F1F25",
  green: "#00E640",
  greenDark: "#0A7A26",
  text: "#FFFFFF",
  muted: "#8E8E98",
  red: "#FF3B4E",
  bubbleIn: "#1F1F25",
  bubbleOut: "#00C838",
};

export const ringColors = ["#00E640", "#FF3B6B", "#3BA9FF", "#FFB020", "#B06BFF"];

export function ringFor(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return ringColors[Math.abs(h) % ringColors.length];
}

export function formatTime(ts) {
  if (!ts) return "";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
}
