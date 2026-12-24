// Made-up orders for the DataTable examples.
const names = [
  "Anna Wijaya",
  "Budi Santoso",
  "Citra Dewi",
  "José Álvarez",
  "Dewi Lestari",
  "Eko Prasetyo",
  "Fajar Nugroho",
  "Gita Permata",
];
const statuses = ["paid", "open", "void"];

export const orders = Array.from({ length: 137 }, (_, i) => ({
  id: `INV-${1001 + i}`,
  customer: names[(i * 5) % names.length],
  amount: 40 + ((i * 7919) % 960),
  status: statuses[i % 3],
  shipped: i % 4 !== 0,
  date: `2026-${String((i % 9) + 1).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")}`,
}));
