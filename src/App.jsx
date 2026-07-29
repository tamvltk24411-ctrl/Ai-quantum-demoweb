import React, { useState, useMemo } from "react";
import { Home, User, Database, Fingerprint, BarChart3, SlidersHorizontal, Check, AlertTriangle, Link2, Upload, TrendingUp, TrendingDown, ChevronDown, ArrowRight, UserSearch, Search, ListFilter, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ResponsiveContainer, BarChart as RBarChart, Bar as RBar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const C = {
  primary: "#1B5FAE",
  primaryDark: "#123F78",
  accent: "#3B82F6",
  accentSoft: "#EAF2FC",
  bg: "#F5F8FC",
  card: "#FFFFFF",
  border: "#E1E9F4",
  text: "#1A2B45",
  sub: "#64748B",
  success: "#1E9E6B",
  successSoft: "#E5F6EE",
  warning: "#D97706",
  warningSoft: "#FEF3E2",
  danger: "#DC3B33",
  dangerSoft: "#FCEAE9",
};

const FONT = (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
    .f-body{font-family:'Inter',sans-serif}
    .f-mono{font-family:'JetBrains Mono',monospace}
  `}</style>
);

const NAV = [
  { id: "overview", icon: Home, label: "Tổng quan" },
  { id: "manage", icon: ListFilter, label: "Quản lý hồ sơ" },
  { id: "profile", icon: User, label: "Hồ sơ tín dụng khách hàng" },
  { id: "data", icon: Database, label: "Dữ liệu & Minh chứng" },
  { id: "fingerprint", icon: Fingerprint, label: "Dấu vân tín dụng hành vi" },
  { id: "score", icon: BarChart3, label: "Điểm SmartCredit & Giải thích" },
  { id: "simulator", icon: SlidersHorizontal, label: "Mô phỏng What-if" },
];

const DEFAULT_CUSTOMER = { id: "SC001", name: "Freelancer A", score: 742, risk: "Trung bình" };

const FIRST_NAMES = ["Nguyễn Văn", "Trần Thị", "Lê Hoàng", "Phạm Minh", "Hoàng Thu", "Vũ Đức", "Đặng Gia", "Bùi Ngọc", "Đỗ Anh", "Ngô Bảo"];
const LAST_NAMES = ["An", "Bình", "Chi", "Dũng", "Giang", "Hà", "Khoa", "Linh", "Minh", "Nam", "Oanh", "Phúc", "Quân", "Trang", "Vy"];
const INDUSTRIES = ["Thiết kế", "Lập trình", "Marketing", "Dịch thuật", "Content", "Kế toán tự do", "Nhiếp ảnh"];
const REGIONS = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng"];
const STATUSES = ["Mới", "Đang xử lý", "Cần bổ sung", "Đã duyệt", "Từ chối"];

function riskFromScore(score) {
  if (score >= 750) return "Thấp";
  if (score >= 650) return "Trung bình";
  return "Cao";
}

const ALL_PROFILES = Array.from({ length: 42 }).map((_, i) => {
  const score = 560 + ((i * 37 + 13) % 300);
  const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 3) % LAST_NAMES.length]}`;
  const day = 1 + (i % 27);
  return {
    id: `SC${String(i + 1).padStart(3, "0")}`,
    name,
    score,
    risk: riskFromScore(score),
    status: STATUSES[i % STATUSES.length],
    industry: INDUSTRIES[i % INDUSTRIES.length],
    region: REGIONS[i % REGIONS.length],
    date: `${String(day).padStart(2, "0")}/07/2026`,
  };
});

const PAGE_SIZE = 8;

function Card({ children, style }) {
  return (
    <div className="rounded-xl p-5" style={{ background: C.card, border: `1px solid ${C.border}`, ...style }}>
      {children}
    </div>
  );
}

function Bar({ label, value, max = 100, color = C.primary }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between f-body text-base mb-1" style={{ color: C.text }}>
        <span>{label}</span>
        <span className="f-mono font-semibold">{value}</span>
      </div>
      <div className="h-2.5 rounded-full" style={{ background: C.accentSoft }}>
        <div className="h-2.5 rounded-full" style={{ width: `${(value / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

function Pill({ children, tone = "info" }) {
  const map = {
    info: { bg: C.accentSoft, fg: C.primary },
    success: { bg: C.successSoft, fg: C.success },
    warning: { bg: C.warningSoft, fg: C.warning },
    danger: { bg: C.dangerSoft, fg: C.danger },
  }[tone];
  return (
    <span className="f-body text-sm font-semibold px-2.5 py-1 rounded-full" style={{ background: map.bg, color: map.fg, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function KpiCard({ label, value, delta, positive, color }) {
  return (
    <Card style={{ padding: "16px 18px" }}>
      <div className="f-body text-sm font-semibold" style={{ color: C.sub }}>{label}</div>
      <div className="flex items-end justify-between mt-1">
        <div className="f-mono text-3xl font-bold" style={{ color: color || C.text }}>{value}</div>
        <div className="flex items-center gap-1 f-mono text-sm font-semibold" style={{ color: positive ? C.success : C.danger }}>
          {positive ? <TrendingUp size={15} strokeWidth={2.5} /> : <TrendingDown size={15} strokeWidth={2.5} />}
          {delta}
        </div>
      </div>
    </Card>
  );
}

function Slicer({ label, value }) {
  return (
    <div className="flex items-center gap-2 f-body text-base px-3 py-2 rounded-lg" style={{ background: C.card, border: `1px solid ${C.border}`, color: C.text }}>
      <span style={{ color: C.sub }}>{label}:</span>
      <span className="font-semibold">{value}</span>
      <ChevronDown size={16} strokeWidth={2} style={{ color: C.sub }} />
    </div>
  );
}

function WidgetCard({ title, subtitle, children }) {
  return (
    <Card style={{ display: "flex", flexDirection: "column" }}>
      <div className="f-body text-base font-semibold" style={{ color: C.text }}>{title}</div>
      {subtitle && <div className="f-body text-sm mb-2" style={{ color: C.sub }}>{subtitle}</div>}
      <div style={{ marginTop: subtitle ? 4 : 10 }}>{children}</div>
    </Card>
  );
}

function StatusPill({ status }) {
  const tone = status === "Đã duyệt" ? "success" : status === "Từ chối" ? "danger" : status === "Cần bổ sung" ? "warning" : "info";
  return <Pill tone={tone}>{status}</Pill>;
}

function ManageScreen({ go }) {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("Tất cả");
  const [statusFilter, setStatusFilter] = useState("Tất cả");
  const [sortBy, setSortBy] = useState("score_desc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = ALL_PROFILES.filter((p) => {
      const matchSearch = search.trim() === "" ||
        p.name.toLowerCase().includes(search.trim().toLowerCase()) ||
        p.id.toLowerCase().includes(search.trim().toLowerCase());
      const matchRisk = riskFilter === "Tất cả" || p.risk === riskFilter;
      const matchStatus = statusFilter === "Tất cả" || p.status === statusFilter;
      return matchSearch && matchRisk && matchStatus;
    });
    if (sortBy === "score_desc") list = [...list].sort((a, b) => b.score - a.score);
    if (sortBy === "score_asc") list = [...list].sort((a, b) => a.score - b.score);
    if (sortBy === "name_asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [search, riskFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const updateFilter = (setter) => (v) => { setter(v); setPage(1); };

  const hasActiveFilters = search !== "" || riskFilter !== "Tất cả" || statusFilter !== "Tất cả";

  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-1" style={{ color: C.text }}>Quản lý hồ sơ</h2>
      <p className="f-body text-base mb-4" style={{ color: C.sub }}>Tìm kiếm, lọc và truy cập nhanh vào từng hồ sơ tín dụng trong danh mục</p>

      <Card style={{ marginBottom: 16 }}>
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2 px-3 rounded-lg" style={{ background: C.bg, border: `1px solid ${C.border}`, minWidth: 260, flex: "1 1 260px" }}>
            <Search size={16} strokeWidth={2} style={{ color: C.sub }} />
            <input
              value={search}
              onChange={(e) => updateFilter(setSearch)(e.target.value)}
              placeholder="Tìm theo tên hoặc mã hồ sơ..."
              className="f-body text-base w-full py-2 bg-transparent outline-none"
              style={{ color: C.text }}
            />
            {search && (
              <button onClick={() => updateFilter(setSearch)("")} aria-label="Xóa tìm kiếm">
                <X size={15} strokeWidth={2} style={{ color: C.sub }} />
              </button>
            )}
          </div>

          <select
            value={riskFilter}
            onChange={(e) => updateFilter(setRiskFilter)(e.target.value)}
            className="f-body text-base px-3 py-2 rounded-lg"
            style={{ background: C.bg, border: `1px solid ${C.border}`, color: C.text }}
          >
            {["Tất cả", "Thấp", "Trung bình", "Cao"].map((v) => <option key={v} value={v}>Rủi ro: {v}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => updateFilter(setStatusFilter)(e.target.value)}
            className="f-body text-base px-3 py-2 rounded-lg"
            style={{ background: C.bg, border: `1px solid ${C.border}`, color: C.text }}
          >
            {["Tất cả", ...STATUSES].map((v) => <option key={v} value={v}>Trạng thái: {v}</option>)}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="f-body text-base px-3 py-2 rounded-lg"
            style={{ background: C.bg, border: `1px solid ${C.border}`, color: C.text }}
          >
            <option value="score_desc">Sắp xếp: Điểm cao → thấp</option>
            <option value="score_asc">Sắp xếp: Điểm thấp → cao</option>
            <option value="name_asc">Sắp xếp: Tên A → Z</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={() => { updateFilter(setSearch)(""); updateFilter(setRiskFilter)("Tất cả"); updateFilter(setStatusFilter)("Tất cả"); }}
              className="f-body text-sm font-semibold px-3 py-2 rounded-lg"
              style={{ color: C.primary }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="f-body text-base font-semibold" style={{ color: C.text }}>
            Kết quả <span className="f-mono" style={{ color: C.sub }}>({filtered.length} hồ sơ)</span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-10 f-body text-base" style={{ color: C.sub }}>
            Không tìm thấy hồ sơ phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          <>
            <table className="w-full f-body text-base">
              <thead>
                <tr style={{ color: C.sub }}>
                  <th className="text-left font-medium pb-2">Mã hồ sơ</th>
                  <th className="text-left font-medium pb-2">Khách hàng</th>
                  <th className="text-left font-medium pb-2">Lĩnh vực</th>
                  <th className="text-left font-medium pb-2">Khu vực</th>
                  <th className="text-left font-medium pb-2">Điểm</th>
                  <th className="text-left font-medium pb-2">Rủi ro</th>
                  <th className="text-left font-medium pb-2">Trạng thái</th>
                  <th className="text-right font-medium pb-2">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr key={r.id} className="border-t" style={{ borderColor: C.border }}>
                    <td className="py-3 f-mono" style={{ color: C.primary }}>{r.id}</td>
                    <td className="py-3" style={{ color: C.text }}>{r.name}</td>
                    <td className="py-3" style={{ color: C.sub }}>{r.industry}</td>
                    <td className="py-3" style={{ color: C.sub }}>{r.region}</td>
                    <td className="py-3 f-mono font-semibold" style={{ color: C.text }}>{r.score}</td>
                    <td className="py-3"><Pill tone={r.risk === "Thấp" ? "success" : r.risk === "Cao" ? "danger" : "warning"}>{r.risk}</Pill></td>
                    <td className="py-3"><StatusPill status={r.status} /></td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => go("profile", r)}
                        className="inline-flex items-center gap-1.5 f-body text-sm font-semibold px-3 py-1.5 rounded-lg text-white"
                        style={{ background: C.primary }}
                      >
                        Xem hồ sơ <ArrowRight size={14} strokeWidth={2.5} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between mt-4">
              <div className="f-body text-sm" style={{ color: C.sub }}>
                Trang {currentPage}/{totalPages} · Hiển thị {pageRows.length} trong {filtered.length} hồ sơ
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 32, height: 32, background: C.bg, border: `1px solid ${C.border}`, opacity: currentPage === 1 ? 0.4 : 1, color: C.text }}
                >
                  <ChevronLeft size={16} strokeWidth={2} />
                </button>
                <span className="f-mono text-sm" style={{ color: C.text }}>{currentPage} / {totalPages}</span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 32, height: 32, background: C.bg, border: `1px solid ${C.border}`, opacity: currentPage === totalPages ? 0.4 : 1, color: C.text }}
                >
                  <ChevronRight size={16} strokeWidth={2} />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

function OverviewScreen({ go }) {
  const rows = [
    { id: "SC001", name: "Freelancer A", score: 742, risk: "Trung bình" },
    { id: "SC002", name: "Freelancer B", score: 681, risk: "Trung bình" },
    { id: "SC003", name: "Freelancer C", score: 815, risk: "Thấp" },
    { id: "SC004", name: "Freelancer D", score: 598, risk: "Cao" },
  ];
  const monthly = [
    { m: "T1", ho_so: 18 }, { m: "T2", ho_so: 22 }, { m: "T3", ho_so: 19 },
    { m: "T4", ho_so: 27 }, { m: "T5", ho_so: 24 }, { m: "T6", ho_so: 31 },
  ];
  const trendScore = [
    { m: "T1", diem: 705 }, { m: "T2", diem: 712 }, { m: "T3", diem: 718 },
    { m: "T4", diem: 726 }, { m: "T5", diem: 733 }, { m: "T6", diem: 742 },
  ];
  const riskDist = [
    { name: "Thấp", value: 46, color: C.success },
    { name: "Trung bình", value: 38, color: C.warning },
    { name: "Cao", value: 16, color: C.danger },
  ];
  const avgScore = Math.round(rows.reduce((sum, r) => sum + r.score, 0) / rows.length);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="f-body text-3xl font-bold mb-1" style={{ color: C.text }}>SmartCredit AI</h2>
          <p className="f-body text-base" style={{ color: C.sub }}>Hệ thống hỗ trợ thẩm định tín dụng Freelancer</p>
        </div>
        <div className="flex gap-2">
          <Slicer label="Kỳ báo cáo" value="6 tháng gần nhất" />
          <Slicer label="Khu vực" value="Tất cả" />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        <KpiCard label="Hồ sơ mới" value="24" delta="+12%" positive color={C.primary} />
        <KpiCard label="Đang xử lý" value="12" delta="+4%" positive={false} color={C.warning} />
        <KpiCard label="Cần bổ sung" value="5" delta="-8%" positive color={C.danger} />
        <KpiCard label="Điểm TB" value={avgScore} delta="+1.2%" positive color={C.success} />
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4 items-start">
        <WidgetCard title="Hồ sơ theo tháng" subtitle="Số lượng hồ sơ nộp mới">
          <div style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer>
              <RBarChart data={monthly} margin={{ left: -20, top: 4 }}>
                <CartesianGrid vertical={false} stroke={C.border} />
                <XAxis dataKey="m" tick={{ fontSize: 12, fill: C.sub }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: C.sub }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <RBar dataKey="ho_so" fill={C.primary} radius={[4, 4, 0, 0]} />
              </RBarChart>
            </ResponsiveContainer>
          </div>
        </WidgetCard>

        <WidgetCard title="Xu hướng điểm SmartCredit" subtitle="Điểm trung bình theo tháng">
          <div style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer>
              <LineChart data={trendScore} margin={{ left: -20, top: 4 }}>
                <CartesianGrid vertical={false} stroke={C.border} />
                <XAxis dataKey="m" tick={{ fontSize: 12, fill: C.sub }} axisLine={{ stroke: C.border }} tickLine={false} />
                <YAxis domain={[680, 760]} tick={{ fontSize: 12, fill: C.sub }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                <Line type="monotone" dataKey="diem" stroke={C.accent} strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </WidgetCard>

        <WidgetCard title="Phân bố mức rủi ro" subtitle="Tỷ lệ hồ sơ theo nhóm rủi ro">
          <div className="flex items-center gap-3">
            <div style={{ width: 120, height: 120 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={riskDist} dataKey="value" nameKey="name" innerRadius={32} outerRadius={54} paddingAngle={2}>
                    {riskDist.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 13, borderRadius: 8, border: `1px solid ${C.border}` }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-1.5">
              {riskDist.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 f-body text-sm" style={{ color: C.text }}>
                  <span style={{ width: 9, height: 9, borderRadius: 2, background: d.color, display: "inline-block" }} />
                  {d.name} <span className="f-mono font-semibold">{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </WidgetCard>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="f-body text-base font-semibold" style={{ color: C.text }}>Hồ sơ gần đây</div>
          <button
            onClick={() => go("manage")}
            className="inline-flex items-center gap-1.5 f-body text-sm font-semibold"
            style={{ color: C.primary }}
          >
            Xem tất cả hồ sơ <ArrowRight size={14} strokeWidth={2.5} />
          </button>
        </div>
        <table className="w-full f-body text-base">
          <thead>
            <tr style={{ color: C.sub }}>
              <th className="text-left font-medium pb-2">Mã hồ sơ</th>
              <th className="text-left font-medium pb-2">Khách hàng</th>
              <th className="text-left font-medium pb-2">Điểm tín dụng</th>
              <th className="text-left font-medium pb-2">Mức rủi ro</th>
              <th className="text-right font-medium pb-2">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t" style={{ borderColor: C.border }}>
                <td className="py-3 f-mono" style={{ color: C.primary }}>{r.id}</td>
                <td className="py-3" style={{ color: C.text }}>{r.name}</td>
                <td className="py-3 f-mono font-semibold" style={{ color: C.text }}>{r.score}</td>
                <td className="py-3"><Pill tone={r.risk === "Thấp" ? "success" : r.risk === "Cao" ? "danger" : "warning"}>{r.risk}</Pill></td>
                <td className="py-3 text-right">
                  <button
                    onClick={() => go("profile", r)}
                    className="inline-flex items-center gap-1.5 f-body text-sm font-semibold px-3 py-1.5 rounded-lg text-white"
                    style={{ background: C.primary }}
                  >
                    Xem hồ sơ tín dụng <ArrowRight size={14} strokeWidth={2.5} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function CustomerBanner({ customer }) {
  const initials = customer.name.split(" ").slice(-2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className="flex items-center justify-between mb-5 p-4 rounded-xl" style={{ background: C.accentSoft, border: `1px solid ${C.border}` }}>
      <div className="flex items-center gap-3">
        <div
          className="flex items-center justify-center rounded-full f-body text-base font-semibold"
          style={{ width: 44, height: 44, background: C.card, color: C.primary, border: `1px solid ${C.border}` }}
        >
          {initials}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="f-body text-lg font-bold" style={{ color: C.text }}>{customer.name}</span>
            <Pill tone="info">Khách hàng · {customer.id}</Pill>
          </div>
          <div className="f-body text-sm" style={{ color: C.sub }}>Freelancer · Hồ sơ đang được thẩm định</div>
        </div>
      </div>
      <div className="flex items-center gap-2 f-body text-sm" style={{ color: C.sub }}>
        <UserSearch size={16} strokeWidth={2} />
        Đang xem hồ sơ tín dụng của khách hàng
      </div>
    </div>
  );
}

function ProfileScreen({ customer }) {
  const [tab, setTab] = useState("personal");
  const tabs = [
    { id: "personal", label: "Thông tin cá nhân" },
    { id: "financial", label: "Dữ liệu tài chính" },
  ];
  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-4" style={{ color: C.text }}>Hồ sơ tín dụng khách hàng</h2>
      <CustomerBanner customer={customer} />
      <div className="flex gap-2 mb-5">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="f-body text-base font-medium px-4 py-2 rounded-lg"
            style={{ background: tab === t.id ? C.primary : C.accentSoft, color: tab === t.id ? "#fff" : C.primary }}>
            {t.label}
          </button>
        ))}
      </div>
      <Card>
        {tab === "personal" ? (
          <div className="grid grid-cols-2 gap-4 f-body text-base">
            {[["Họ và tên", customer.name], ["Nghề nghiệp", "Freelancer"], ["Lĩnh vực hoạt động", "Thiết kế"], ["Kinh nghiệm", "3.2 năm"], ["Khu vực hoạt động", "TP. Hồ Chí Minh"]].map(([l, v]) => (
              <div key={l}>
                <div style={{ color: C.sub }} className="mb-1 text-sm">{l}</div>
                <div className="rounded-lg px-3 py-2" style={{ background: C.bg, color: C.text, border: `1px solid ${C.border}` }}>{v}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 f-body text-base">
            {[["Thu nhập trung bình/tháng", "18.500.000 VNĐ"], ["Chi tiêu trung bình/tháng", "10.200.000 VNĐ"], ["Dư nợ hiện tại", "42.000.000 VNĐ"], ["Số nguồn thu nhập", "4"], ["Mức độ ổn định thu nhập", "Trung bình"]].map(([l, v]) => (
              <div key={l}>
                <div style={{ color: C.sub }} className="mb-1 text-sm">{l}</div>
                <div className="rounded-lg px-3 py-2 f-mono" style={{ background: C.bg, color: C.text, border: `1px solid ${C.border}` }}>{v}</div>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-3 mt-5">
          <button className="f-body text-base font-semibold px-4 py-2 rounded-lg" style={{ background: C.accentSoft, color: C.primary }}>Lưu hồ sơ</button>
          <button className="f-body text-base font-semibold px-4 py-2 rounded-lg text-white" style={{ background: C.primary }}>Tiếp tục</button>
        </div>
      </Card>
    </div>
  );
}

function DataScreen({ customer }) {
  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-4" style={{ color: C.text }}>Dữ liệu & Minh chứng</h2>
      <CustomerBanner customer={customer} />
      <Card style={{ marginBottom: 16 }}>
        <div className="f-body text-base font-semibold mb-3" style={{ color: C.text }}>Tải dữ liệu tài chính</div>
        <div className="rounded-xl border-2 border-dashed flex flex-col items-center justify-center py-8" style={{ borderColor: C.accent, background: C.accentSoft }}>
          <Upload size={24} strokeWidth={1.8} style={{ color: C.primary, marginBottom: 8 }} />
          <div className="f-body text-base mb-2" style={{ color: C.sub }}>Kéo và thả tệp vào đây, hoặc</div>
          <button className="f-body text-base font-semibold px-4 py-2 rounded-lg text-white" style={{ background: C.primary }}>Tải tệp lên</button>
          <div className="f-body text-sm mt-2" style={{ color: C.sub }}>Hỗ trợ: Excel (.xlsx) · CSV</div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4 f-body text-base">
          {["lich_su_thu_nhap.xlsx", "lich_su_thanh_toan.csv", "lich_su_vay.csv"].map((f) => (
            <div key={f} className="flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: C.successSoft, color: C.success }}><Check size={16} strokeWidth={2.5} /> {f}</div>
          ))}
        </div>
        <div className="flex gap-4 mt-3 f-body text-base" style={{ color: C.success }}>
          <span className="flex items-center gap-1"><Check size={16} strokeWidth={2.5} /> 12.458 bản ghi</span>
          <span className="flex items-center gap-1"><Check size={16} strokeWidth={2.5} /> Dữ liệu hợp lệ: 98,2%</span>
          <span className="flex items-center gap-1"><Check size={16} strokeWidth={2.5} /> Không phát hiện mã trùng</span>
        </div>
      </Card>
      <Card style={{ marginBottom: 16 }}>
        <div className="f-body text-base font-semibold mb-3" style={{ color: C.text }}>Hồ sơ minh chứng</div>
        <table className="w-full f-body text-base">
          <thead><tr style={{ color: C.sub }}><th className="text-left font-medium pb-2">Loại hồ sơ</th><th className="text-left font-medium pb-2">Tên tệp</th><th className="text-left font-medium pb-2">Trạng thái</th></tr></thead>
          <tbody>
            {[["Định danh", "giay_to.pdf", "success"], ["Thu nhập", "thu_nhap.xlsx", "success"], ["Sao kê", "sao_ke.pdf", "success"], ["Hợp đồng", "hop_dong.pdf", "warning"]].map((r) => (
              <tr key={r[1]} className="border-t" style={{ borderColor: C.border }}>
                <td className="py-2" style={{ color: C.text }}>{r[0]}</td>
                <td className="py-2 f-mono" style={{ color: C.sub }}>{r[1]}</td>
                <td className="py-2">
                  <Pill tone={r[2]}>
                    <span className="inline-flex items-center gap-1">
                      {r[2] === "success" ? <Check size={13} strokeWidth={2.5} /> : <AlertTriangle size={13} strokeWidth={2.5} />}
                      {r[2] === "success" ? "Đã xử lý" : "Cần kiểm tra"}
                    </span>
                  </Pill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card>
        <div className="f-body text-base font-semibold mb-3" style={{ color: C.text }}>Kiểm tra tính sẵn sàng</div>
        <Bar label="Thông tin định danh" value={100} color={C.success} />
        <Bar label="Thông tin thu nhập" value={90} color={C.success} />
        <Bar label="Lịch sử thanh toán" value={100} color={C.success} />
        <Bar label="Thông tin dư nợ" value={80} color={C.accent} />
        <Bar label="Hoạt động Freelancer" value={60} color={C.warning} />
        <button className="f-body text-base font-semibold px-4 py-2 rounded-lg text-white mt-3" style={{ background: C.primary }}>Bắt đầu phân tích SmartCredit AI →</button>
      </Card>
    </div>
  );
}

function FingerprintScreen({ customer }) {
  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-1" style={{ color: C.text }}>Dấu vân tín dụng hành vi</h2>
      <p className="f-body text-base mb-5" style={{ color: C.sub }}>Trực quan hóa hành vi tài chính từ dữ liệu thay thế (Alternative Data)</p>
      <CustomerBanner customer={customer} />
      <Card style={{ marginBottom: 16 }}>
        <Bar label="Kỷ luật thanh toán" value={92} color={C.success} />
        <Bar label="Ổn định trả nợ" value={84} color={C.success} />
        <Bar label="Quản lý dư nợ" value={68} color={C.warning} />
        <Bar label="Ổn định thu nhập" value={75} color={C.accent} />
        <Bar label="Xu hướng tài chính gần đây" value={88} color={C.success} />
      </Card>
      <Card style={{ background: C.accentSoft, border: "none" }}>
        <div className="f-body text-sm font-semibold mb-1" style={{ color: C.primary }}>NHẬN ĐỊNH CỦA AI</div>
        <div className="f-body text-base" style={{ color: C.text }}>"Hồ sơ có kỷ luật thanh toán tốt và lịch sử trả nợ ổn định. Tuy nhiên, áp lực dư nợ hiện tại là yếu tố rủi ro chính."</div>
      </Card>
    </div>
  );
}

function RingGauge({ value, max = 1000, size = 160, stroke = 16, color = C.primary, track = "#E8ECF3" }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${circ * pct} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="47%" textAnchor="middle" className="f-mono" style={{ fontSize: size * 0.24, fontWeight: 800, fill: C.text }}>{value}</text>
      <text x="50%" y="64%" textAnchor="middle" className="f-body" style={{ fontSize: size * 0.1, fill: C.sub }}>{`/ ${max}`}</text>
    </svg>
  );
}

function DecisionSuggestion({ score }) {
  const rec = score >= 750
    ? { label: "Đề xuất duyệt hồ sơ", tone: "success" }
    : score >= 650
    ? { label: "Cần xem xét thêm", tone: "warning" }
    : { label: "Đề xuất từ chối / bổ sung minh chứng", tone: "danger" };
  return (
    <div className="flex items-center gap-3 mt-4">
      <Pill tone={rec.tone}>{rec.label}</Pill>
      <span className="f-body text-sm" style={{ color: C.sub }}>Đề xuất mang tính tham khảo, quyết định cuối cùng thuộc về chuyên viên tín dụng.</span>
    </div>
  );
}

function ScoreScreen({ customer }) {
  const contrib = [
    ["Tỷ lệ thanh toán đúng hạn", 85], ["Ổn định trả nợ", 62], ["Quản lý dư nợ", -35], ["Ổn định thu nhập", 28], ["Thanh toán trễ gần đây", -22],
  ];
  const max = Math.max(...contrib.map((c) => Math.abs(c[1])));
  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-4" style={{ color: C.text }}>Điểm SmartCredit & Giải thích</h2>
      <CustomerBanner customer={customer} />
      <div className="grid grid-cols-2 gap-4 mb-4 items-stretch">
        <Card>
          <div className="f-body text-sm font-semibold mb-2" style={{ color: C.sub }}>ĐIỂM TÍN DỤNG SMARTCREDIT</div>
          <div className="flex justify-center"><RingGauge value={customer.score} max={1000} /></div>
          <div className="flex justify-center mt-1"><Pill tone="warning">Thấp – Trung bình</Pill></div>
          <div className="f-body text-sm mt-3 text-center" style={{ color: C.sub }}>Xác suất rủi ro dự kiến</div>
          <div className="f-mono text-2xl font-semibold text-center" style={{ color: C.danger }}>12,4%</div>
          <div className="flex justify-center"><DecisionSuggestion score={customer.score} /></div>
        </Card>
        <Card style={{ display: "flex", flexDirection: "column" }}>
          <div className="f-body text-sm font-semibold mb-2" style={{ color: C.sub }}>PHÂN TÍCH ĐÓNG GÓP (SHAP)</div>
          {contrib.map(([name, val]) => (
            <div key={name} className="flex items-center gap-2 mb-2">
              <div className="f-body text-sm w-44" style={{ color: C.text }}>{name}</div>
              <div className="relative flex-1 h-2.5 rounded" style={{ background: C.border }}>
                <div className="absolute h-2.5 rounded" style={{
                  width: `${(Math.abs(val) / max) * 50}%`,
                  left: val > 0 ? "50%" : `${50 - (Math.abs(val) / max) * 50}%`,
                  background: val > 0 ? C.success : C.danger,
                }} />
              </div>
              <div className="f-mono text-sm w-12 text-right" style={{ color: val > 0 ? C.success : C.danger }}>{val > 0 ? "+" : ""}{val}</div>
            </div>
          ))}
          <div className="rounded-lg p-3 f-body text-sm" style={{ marginTop: "auto", background: C.bg, color: C.sub }}>
            Yếu tố tác động mạnh nhất: <span className="font-semibold" style={{ color: C.success }}>Tỷ lệ thanh toán đúng hạn (+85)</span>
          </div>
        </Card>
      </div>
      <Card style={{ marginBottom: 16 }}>
        <div className="f-body text-base font-semibold mb-2" style={{ color: C.text }}>Tại sao có điểm số này?</div>
        <div className="grid grid-cols-2 gap-4 f-body text-base">
          <div className="rounded-lg p-3" style={{ background: C.successSoft }}>
            <div className="font-semibold mb-1" style={{ color: C.success }}>Yếu tố làm tăng mức độ tín nhiệm</div>
            <div style={{ color: C.text }}>Tỷ lệ thanh toán đúng hạn cao và lịch sử trả nợ ổn định.</div>
          </div>
          <div className="rounded-lg p-3" style={{ background: C.dangerSoft }}>
            <div className="font-semibold mb-1" style={{ color: C.danger }}>Yếu tố làm tăng rủi ro</div>
            <div style={{ color: C.text }}>Dư nợ hiện tại cao và có một số lần thanh toán trễ gần đây.</div>
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex items-center gap-2 f-body text-base font-semibold mb-2" style={{ color: C.text }}>
          <Link2 size={16} strokeWidth={2} style={{ color: C.primary }} /> Truy xuất minh chứng — Áp lực dư nợ hiện tại (-35 điểm)
        </div>
        <div className="flex gap-3 f-body text-sm flex-wrap">
          {["lich_su_thu_nhap.xlsx → Xu hướng thu nhập", "sao_ke_ngan_hang.pdf → Dư nợ hiện tại", "lich_su_thanh_toan.xlsx → Lịch sử trả nợ"].map((t) => (
            <div key={t} className="rounded-lg px-3 py-2 f-mono text-sm" style={{ background: C.bg, color: C.text, border: `1px solid ${C.border}` }}>{t}</div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SimulatorScreen({ customer }) {
  const [onTime, setOnTime] = useState(78);
  const [debt, setDebt] = useState(42);
  const [late, setLate] = useState(3);
  const [result, setResult] = useState(null);

  const runSimulation = () => {
    const base = customer.score;
    const score = Math.round(base + (onTime - 78) * 1.6 + (42 - debt) * 0.9 - (late - 3) * 8);
    const risk = Math.max(2, (12.4 - (score - base) * 0.15)).toFixed(1);
    setResult({ score, risk });
  };

  return (
    <div>
      <h2 className="f-body text-2xl font-bold mb-1" style={{ color: C.text }}>Mô phỏng kịch bản (What-if)</h2>
      <p className="f-body text-base mb-5" style={{ color: C.sub }}>Điều chỉnh giả định rồi chạy mô phỏng để xem điểm tín dụng thay đổi</p>
      <CustomerBanner customer={customer} />
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <div className="mb-5">
            <div className="flex justify-between f-body text-base mb-2" style={{ color: C.text }}>
              <span>Tỷ lệ thanh toán đúng hạn</span><span className="f-mono font-semibold">{onTime}%</span>
            </div>
            <input type="range" min={40} max={100} value={onTime} onChange={(e) => setOnTime(Number(e.target.value))} className="w-full" />
          </div>
          <div className="mb-5">
            <div className="flex justify-between f-body text-base mb-2" style={{ color: C.text }}>
              <span>Dư nợ hiện tại</span><span className="f-mono font-semibold">{debt} triệu</span>
            </div>
            <input type="range" min={0} max={80} value={debt} onChange={(e) => setDebt(Number(e.target.value))} className="w-full" />
          </div>
          <div className="mb-6">
            <div className="flex justify-between f-body text-base mb-2" style={{ color: C.text }}>
              <span>Số lần thanh toán trễ</span><span className="f-mono font-semibold">{late}</span>
            </div>
            <input type="range" min={0} max={10} value={late} onChange={(e) => setLate(Number(e.target.value))} className="w-full" />
          </div>
          <button onClick={runSimulation} className="w-full f-body text-base font-semibold px-4 py-2.5 rounded-lg text-white" style={{ background: C.primary }}>
            Chạy mô phỏng
          </button>
        </Card>
        <Card>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center">
              <div className="f-body text-sm mb-2" style={{ color: C.sub }}>ĐIỂM HIỆN TẠI</div>
              <RingGauge value={customer.score} max={1000} size={120} stroke={12} color={C.sub} />
            </div>
            <div className="flex flex-col items-center">
              <div className="f-body text-sm mb-2" style={{ color: C.sub }}>ĐIỂM MÔ PHỎNG</div>
              {result ? (
                <RingGauge value={result.score} max={1000} size={120} stroke={12} color={result.score >= customer.score ? C.success : C.danger} />
              ) : (
                <div className="flex items-center justify-center" style={{ width: 120, height: 120, borderRadius: "50%", border: `12px dashed ${C.border}` }}>
                  <span className="f-body text-sm" style={{ color: C.sub }}>Chưa chạy</span>
                </div>
              )}
            </div>
          </div>
          {result && (
            <>
              <div className="text-center mt-4 f-body text-base" style={{ color: C.sub }}>
                Xác suất rủi ro: 12,4% → <span className="f-mono font-semibold" style={{ color: result.score >= customer.score ? C.success : C.danger }}>{result.risk}%</span>
              </div>
              <div className="rounded-lg p-3 mt-4 f-body text-base" style={{ background: C.accentSoft, color: C.text }}>
                "Theo kịch bản mô phỏng, hồ sơ có xu hướng {result.score >= customer.score ? "cải thiện" : "suy giảm"} mức độ tín nhiệm."
              </div>
              <div className="flex justify-center"><DecisionSuggestion score={result.score} /></div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function SmartCreditDemoV2() {
  const [screen, setScreen] = useState("overview");
  const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);

  const go = (target, selectedCustomer) => {
    if (selectedCustomer) setCustomer(selectedCustomer);
    setScreen(target);
  };

  return (
    <div className="w-full min-h-[760px] rounded-2xl overflow-hidden flex" style={{ background: C.bg }}>
      {FONT}
      <aside className="w-64 shrink-0 p-4" style={{ background: C.primaryDark }}>
        <div className="f-body text-white font-bold text-xl px-2 mb-1">SmartCredit AI</div>
        <div className="f-body text-sm px-2 mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>Bảng điều khiển chuyên viên</div>
        {NAV.map((n) => {
          const Icon = n.icon;
          return (
            <button key={n.id} onClick={() => go(n.id)}
              className="w-full flex items-center gap-2.5 f-body text-base px-3 py-2.5 rounded-lg mb-1 text-left"
              style={{ background: screen === n.id ? "rgba(255,255,255,0.12)" : "transparent", color: screen === n.id ? "#fff" : "rgba(255,255,255,0.65)" }}>
              <Icon size={18} strokeWidth={2} /><span>{n.label}</span>
            </button>
          );
        })}
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex justify-end items-center gap-3 mb-5">
          <div className="text-right f-body">
            <div className="text-base font-semibold" style={{ color: C.text }}>Võ Lê Tuệ Tâm</div>
            <div className="text-sm" style={{ color: C.sub }}>Chuyên viên tín dụng</div>
          </div>
          <div
            className="flex items-center justify-center rounded-full f-body text-base font-semibold"
            style={{ width: 44, height: 44, background: C.accentSoft, color: C.primary, border: `1px solid ${C.border}` }}
          >
            TT
          </div>
        </div>
        {screen === "overview" && <OverviewScreen go={go} />}
        {screen === "manage" && <ManageScreen go={go} />}
        {screen === "profile" && <ProfileScreen customer={customer} />}
        {screen === "data" && <DataScreen customer={customer} />}
        {screen === "fingerprint" && <FingerprintScreen customer={customer} />}
        {screen === "score" && <ScoreScreen customer={customer} />}
        {screen === "simulator" && <SimulatorScreen customer={customer} />}
      </main>
    </div>
  );
}