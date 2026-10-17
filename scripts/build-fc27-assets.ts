/**
 * Dựng `public/fc27/ref.json` — dữ liệu tham chiếu cho trang FC27.
 *
 *   npm run build:fc27
 *
 * Save FC27 chỉ lưu nameid trỏ vào kho tên của bản cài game, và kho tên FC27 đã
 * đánh số lại. Chưa có dump Lua FC27, nên tạm tra tên qua dữ liệu FC26: với mỗi
 * playerId của roster FC26 giữ ngày sinh + nameid FC26 (trang so ngày sinh để
 * chắc là cùng người). Có dump FC27 thì thay asset này.
 *
 * Thêm `dcNames`: bảng tên bổ sung `bneD` (dcplayernames) trong file Squads của
 * bản cài FC27 — tên cầu thủ mới so với FC26. nameid FC27 = khoá + 46000 (đối
 * chiếu 357/357 với tên FC26). Mặc định lấy file Squads mới nhất trong thư mục
 * settings của game; truyền đường dẫn khác làm tham số đầu tiên.
 */

import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { findTable, openDatabases, readInt, readString } from "../lib/fc27/fifadb";

import { readCsv, num } from "./csv";
import { BASE_DIR } from "./fc26-base-tables";

const rows = readCsv(join(BASE_DIR, "players.csv"))
  .map((r) => [num(r.playerid), num(r.birthdate), num(r.firstnameid), num(r.lastnameid), num(r.commonnameid)])
  .filter((r) => r[0] > 0)
  .sort((a, b) => a[0] - b[0]);

// playerId mã hoá delta tăng dần, như `shippedIds` của world.json.
const players: number[] = [];
let prev = 0;
for (const [id, dob, fn, ln, cn] of rows) {
  players.push(id - prev, dob, fn, ln, cn);
  prev = id;
}

const world = JSON.parse(readFileSync("public/fc26/world.json", "utf8")) as { nationNames: Record<string, string> };

const DC_NAME_OFFSET = 46000;
const settings = join(homedir(), "AppData", "Local", "EA SPORTS FC 27", "settings");
const squadsPath = process.argv[2] ?? readdirSync(settings)
  .filter((f) => f.startsWith("Squads"))
  .map((f) => join(settings, f))
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
if (!squadsPath) throw new Error(`Không thấy file Squads trong ${settings} — truyền đường dẫn làm tham số.`);
const squads = new Uint8Array(readFileSync(squadsPath));
const dcTable = findTable(openDatabases(squads), "bneD");
const keyField = dcTable?.fields.get("FuiB");
const textField = dcTable?.fields.get("vIys");
if (!dcTable || !keyField || !textField) throw new Error(`${squadsPath}: không có bảng bneD (FuiB, vIys).`);
const dcNames: Record<number, string> = {};
for (let r = 0; r < dcTable.nValid; r += 1) {
  const text = readString(squads, dcTable, r, textField).trim();
  if (text) dcNames[readInt(squads, dcTable, r, keyField) + DC_NAME_OFFSET] = text;
}

mkdirSync("public/fc27", { recursive: true });
const out = { builtAt: new Date().toISOString().slice(0, 10), nations: world.nationNames, players, dcNames };
writeFileSync("public/fc27/ref.json", JSON.stringify(out));
console.log(`public/fc27/ref.json: ${rows.length} cầu thủ, ${Object.keys(world.nationNames).length} quốc gia, ${Object.keys(dcNames).length} tên bneD (${squadsPath})`);
