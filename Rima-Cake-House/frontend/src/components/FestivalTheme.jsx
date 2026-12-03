import { useEffect } from "react";

const fixedFestivals = [
  { name:"Valentine's Day", month:1, day:14, theme:"valentine" },
  { name:"International Mother Language Day", month:1, day:21, theme:"language" },
  { name:"Independence Day", month:2, day:26, theme:"independence" },
  { name:"Pohela Boishakh", month:3, day:14, theme:"boishakh" },
  { name:"Victory Day", month:11, day:16, theme:"victory" },
  { name:"Christmas", month:11, day:25, theme:"christmas" }
];
export function getFestivalWindow(now = new Date()) {
  const year = now.getFullYear();
  const options = fixedFestivals.map(item => {
    let date = new Date(year, item.month, item.day, 0, 0, 0);
    if (date < new Date(now.getFullYear(), now.getMonth(), now.getDate())) date = new Date(year + 1, item.month, item.day, 0, 0, 0);
    return { ...item, date };
  }).sort((a,b) => a.date - b.date);
  const next = options[0];
  const diff = Math.ceil((next.date - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return { ...next, daysLeft: diff };
}
export default function FestivalTheme() {
  useEffect(() => {
    const festival = getFestivalWindow();
    const root = document.documentElement;
    const active = festival.daysLeft <= 10 ? festival.theme : "default";
    root.dataset.festival = active;
    return () => { delete root.dataset.festival; };
  }, []);
  return null;
}
