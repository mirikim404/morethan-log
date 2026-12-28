export const COLOR_SET: Record<string, string> = {
  0: "rgb(186 230 253)",
  1: "rgb(254 205 211)",
  2: "rgb(245 208 254)",
  3: "rgb(221 214 254)",
  4: "rgb(191 219 254)",
  5: "rgb(204 251 241)",
  6: "rgb(187 247 208)",
  7: "rgb(254 249 195)",
  8: "rgb(186 230 253)",
  9: "rgb(254 202 202)",
  A: "rgb(231 229 228)",
  B: "rgb(226 232 240)",
  C: "rgb(252 231 243)",
  D: "rgb(233 213 255)",
  E: "rgb(199 210 254)",
  F: "rgb(209 250 229)",
}

// 카테고리별 배경색. 이모지를 뺀 이름으로 찾고, 여기에 없는 카테고리는 COLOR_SET에서 고른다.
export const CATEGORY_COLORS: Record<string, string> = {
  Language: "#b3cdff", // 🔤 파랑
  QA: "#aeeccb", // 🧪 민트
  Backend: "#ccd3de", // ⚙️ 쇠 회색
  Infra: "#c4ebfd", // ☁️ 하늘
  "Computer Science": "#d5c8fb", // 🤖 연보라
  Frontend: "#fbc8e6", // 💻 분홍
  Database: "#e3cfb8", // 🗄️ 갈색
  "Dev Tools": "#fdcb9e", // 🛠️ 주황
  Docs: "#cbe69a", // 📗 연두
  Portfolio: "#ffc5c5", // 💬 산호
  Daily: "#fde68a", // 😎 노랑
}
