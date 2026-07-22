import { useState, useRef } from "react";

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const MOCK_ORDER = {
  orderNumber: "ORD-2024-18847",
  merchant: "متجر الرياض التقني",
  merchantEn: "Riyadh Tech Store",
  product: "Apple MacBook Air M3",
  productDetails: "13 بوصة، 8GB RAM، 256GB SSD، لون فضي",
  productDetailsEn: '13", 8GB RAM, 256GB SSD, Silver',
  image: "💻",
  amount: 4299,
  currency: "SAR",
  customer: {
    name: "محمد عبدالله الغامدي",
    nameEn: "Mohammed Al-Ghamdi",
    phone: "+966 50 123 4567",
    email: "m.alghamdi@email.com",
  },
  address: "حي النخيل، شارع الأمير سلطان، مبنى 14، الرياض 12345",
  addressEn: "Al-Nakheel District, Prince Sultan St, Bldg 14, Riyadh 12345",
  shipper: "أرامكس",
  shipperEn: "Aramex",
  trackingNumber: "ARX-9847261035",
  transactionRef: "ASD-TXN-20240318-99214",
  deliveryCode: "5831",
  expectedDate: "الثلاثاء، 19 مارس 2024",
  expectedDateEn: "Tuesday, March 19, 2024",
  fee: 42.99,
};

const STAGES = [
  { id: 0, key: "checkout",    label: "الدفع",           labelEn: "Checkout",           icon: "🛒" },
  { id: 1, key: "held",        label: "المبلغ محجوز",    labelEn: "Payment Held",       icon: "🔒" },
  { id: 2, key: "awaiting",    label: "انتظار الشحن",    labelEn: "Awaiting Shipment",  icon: "⏳" },
  { id: 3, key: "registered",  label: "تسجيل الشحنة",   labelEn: "Shipment Registered",icon: "📦" },
  { id: 4, key: "transit",     label: "قيد التوصيل",     labelEn: "In Transit",         icon: "🚚" },
  { id: 5, key: "arriving",    label: "بانتظار الاستلام",labelEn: "Awaiting Receipt",   icon: "📬" },
  { id: 6, key: "verification",label: "التحقق",          labelEn: "Verification",       icon: "✅" },
  { id: 7, key: "released",    label: "تم التحويل",      labelEn: "Payment Released",   icon: "💰" },
];

const SHIPMENT_STEPS = [
  { ar: "تم تجهيز الطلب",           en: "Order Prepared",         time: "08:00", date: "17 مارس" },
  { ar: "تم استلام الشحنة",         en: "Shipment Collected",     time: "10:30", date: "17 مارس" },
  { ar: "غادرت منشأة الفرز",        en: "Left Sorting Facility",  time: "14:15", date: "17 مارس" },
  { ar: "وصلت إلى مدينة الرياض",    en: "Arrived in Riyadh",      time: "07:45", date: "18 مارس" },
  { ar: "خرجت للتوصيل",             en: "Out for Delivery",       time: "09:20", date: "19 مارس" },
];

const SCENARIOS = [
  { id: "success",     label: "تسليم ناجح وتحويل المبلغ",        labelEn: "Successful Delivery & Release",       icon: "✅" },
  { id: "no_tracking", label: "التاجر لم يُرسل رقم الشحنة",      labelEn: "Merchant Didn't Provide Tracking",    icon: "⚠️" },
  { id: "delayed",     label: "شحنة متأخرة",                     labelEn: "Delayed Shipment",                    icon: "⏰" },
  { id: "wrong_code",  label: "رمز تسليم خاطئ",                  labelEn: "Incorrect Delivery Code",             icon: "❌" },
  { id: "refused",     label: "العميل رفض الاستلام",              labelEn: "Customer Refused Shipment",           icon: "🚫" },
  { id: "dispute",     label: "العميل فتح نزاعاً",               labelEn: "Customer Opened a Dispute",           icon: "⚖️" },
  { id: "cancelled",   label: "إلغاء الطلب واسترداد المبلغ",     labelEn: "Order Cancelled & Refunded",          icon: "↩️" },
  { id: "review",      label: "يتطلب مراجعة يدوية",              labelEn: "Manual Review Required",              icon: "🔍" },
];

const AGENT_LOGS = {
  0: [
    { msg: "جاهز لاستقبال بيانات المعاملة",    msgEn: "Ready to receive transaction data",          status: "active",  time: "الآن" },
    { msg: "انتظار تأكيد العميل للدفع",         msgEn: "Awaiting customer payment confirmation",     status: "waiting", time: "الآن" },
  ],
  1: [
    { msg: "استلام بيانات الطلب من المتجر",                    msgEn: "Order data received from merchant",                  status: "done",   time: "15:42:10" },
    { msg: "التحقق من صحة المعاملة المالية",                   msgEn: "Payment transaction validated",                      status: "done",   time: "15:42:11" },
    { msg: "المبلغ محجوز بنجاح في حساب أمانات البنك",          msgEn: "Amount secured in bank escrow account",              status: "done",   time: "15:42:12" },
    { msg: "إشعار التاجر بتأكيد الدفع",                       msgEn: "Merchant notified of payment confirmation",          status: "done",   time: "15:42:13" },
    { msg: "بدء مراقبة نظام التاجر لتحديثات الشحن",           msgEn: "Monitoring merchant system for shipping updates",    status: "active", time: "مستمر"   },
  ],
  2: [
    { msg: "نظام التاجر متصل ومراقَب",          msgEn: "Merchant system connected and monitored",    status: "done",    time: "15:43:00" },
    { msg: "المبلغ: ٤,٢٩٩ ر.س — محجوز ومُؤمَّن",msgEn: "Amount: SAR 4,299 — Secured",               status: "done",    time: "15:43:01" },
    { msg: "بيانات التاجر مُحققة بنجاح",         msgEn: "Merchant data verified successfully",        status: "done",    time: "15:43:02" },
    { msg: "في انتظار رقم تتبع الشحنة...",       msgEn: "Awaiting tracking number from merchant...", status: "waiting", time: "مستمر"   },
  ],
  3: [
    { msg: "رقم التتبع ARX-9847261035 مستلَم",   msgEn: "Tracking number ARX-9847261035 received",   status: "done",   time: "16:15:22" },
    { msg: "ربط رقم التتبع بمعرّف المعاملة",     msgEn: "Tracking number linked to transaction ID",  status: "done",   time: "16:15:23" },
    { msg: "الاتصال بنظام أرامكس — ناجح",        msgEn: "Aramex system connection — established",    status: "done",   time: "16:15:25" },
    { msg: "بدء مراقبة حالة الشحنة في الوقت الفعلي", msgEn: "Real-time shipment monitoring started", status: "active", time: "مستمر"   },
  ],
  4: [
    { msg: "استقبال تحديثات الشحنة من أرامكس",   msgEn: "Receiving shipment updates from Aramex",    status: "active",  time: "مستمر" },
    { msg: "مطابقة بيانات الشحنة مع رقم الطلب",  msgEn: "Matching shipment data with order number",  status: "done",    time: "مستمر" },
    { msg: "لا يوجد نزاع مفتوح — الحالة سليمة",  msgEn: "No open dispute — Status clean",            status: "done",    time: "مستمر" },
    { msg: "المبلغ محجوز — في انتظار تأكيد التسليم", msgEn: "Amount held — Awaiting delivery confirmation", status: "waiting", time: "مستمر" },
  ],
  5: [
    { msg: "حالة الشحنة: خرجت للتوصيل",           msgEn: "Shipment status: Out for delivery",         status: "done",    time: "09:20:05" },
    { msg: "إنشاء رمز التسليم الآمن: ****",        msgEn: "Secure delivery code generated: ****",      status: "done",    time: "09:20:06" },
    { msg: "رمز التسليم أُرسل للعميل بأمان",       msgEn: "Delivery code sent securely to customer",  status: "done",    time: "09:20:07" },
    { msg: "تنبيه: المبلغ لا يزال محجوزاً — لم يُحرَّر", msgEn: "Alert: Amount still held — Not released", status: "alert", time: "09:20:08" },
    { msg: "في انتظار إدخال رمز التسليم...",       msgEn: "Awaiting delivery code entry...",           status: "waiting", time: "مستمر"   },
  ],
  6: [
    { msg: "رمز التسليم 5831 — تم التحقق ✓",                  msgEn: "Delivery code 5831 — Verified ✓",               status: "done",   time: "11:47:33" },
    { msg: "رقم الطلب ORD-2024-18847 — متطابق ✓",             msgEn: "Order number ORD-2024-18847 — Matched ✓",       status: "done",   time: "11:47:34" },
    { msg: "رقم التتبع ARX-9847261035 — متطابق ✓",            msgEn: "Tracking number — Matched ✓",                   status: "done",   time: "11:47:34" },
    { msg: "حالة الشحنة: مُسلَّمة — مؤكدة ✓",                 msgEn: "Shipment status: Delivered — Confirmed ✓",      status: "done",   time: "11:47:35" },
    { msg: "لا يوجد نزاع مفتوح ✓",                            msgEn: "No open dispute ✓",                             status: "done",   time: "11:47:35" },
    { msg: "جميع الشروط مستوفاة — إرسال طلب تحرير المبلغ",    msgEn: "All conditions met — Sending payment release request", status: "active", time: "11:47:36" },
  ],
  7: [
    { msg: "طلب تحرير المبلغ أُرسل لنظام البنك",  msgEn: "Payment release request sent to bank system",  status: "done", time: "11:47:37" },
    { msg: "نظام البنك حرَّر المبلغ للتاجر",       msgEn: "Bank system released amount to merchant",      status: "done", time: "11:47:38" },
    { msg: "إشعار التاجر بالتحويل الناجح",         msgEn: "Merchant notified of successful transfer",     status: "done", time: "11:47:39" },
    { msg: "إشعار العميل بإتمام العملية",           msgEn: "Customer notified of completed transaction",  status: "done", time: "11:47:40" },
    { msg: "المعاملة مكتملة — سجل مؤرشَف",         msgEn: "Transaction complete — Record archived",       status: "done", time: "11:47:41" },
  ],
};

// ─── UTILITY ─────────────────────────────────────────────────────────────────
const fmt = (n) => n.toLocaleString("ar-SA");

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function StatusBadge({ status, ar, en, lang }) {
  const map = {
    held:         "bg-amber-50 text-amber-700 border-amber-200",
    awaiting:     "bg-blue-50 text-blue-700 border-blue-200",
    registered:   "bg-indigo-50 text-indigo-700 border-indigo-200",
    transit:      "bg-violet-50 text-violet-700 border-violet-200",
    arriving:     "bg-orange-50 text-orange-700 border-orange-200",
    verification: "bg-emerald-50 text-emerald-700 border-emerald-200",
    released:     "bg-emerald-50 text-emerald-800 border-emerald-300",
    review:       "bg-red-50 text-red-700 border-red-200",
    success:      "bg-emerald-50 text-emerald-800 border-emerald-300",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
        map[status] || "bg-gray-50 text-gray-700 border-gray-200"
      }`}
    >
      {lang === "ar" ? ar : en}
    </span>
  );
}

// ─── AGENT LOG ────────────────────────────────────────────────────────────────
function AgentLog({ logs, lang }) {
  const statusIcon  = { done: "✓", active: "◉", waiting: "…", alert: "!" };
  const statusColor = {
    done:    "text-emerald-600",
    active:  "text-violet-600 animate-pulse",
    waiting: "text-amber-500",
    alert:   "text-red-500 font-bold",
  };
  return (
    <div className="space-y-2">
      {logs.map((log, i) => (
        <div key={i} className="flex gap-2.5 items-start text-xs">
          <span className={`mt-0.5 font-mono text-sm leading-none ${statusColor[log.status]}`}>
            {statusIcon[log.status]}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-gray-700 leading-snug">{lang === "ar" ? log.msg : log.msgEn}</p>
          </div>
          <span className="text-gray-400 font-mono shrink-0">{log.time}</span>
        </div>
      ))}
    </div>
  );
}

// ─── AGENT ACTIVITY PANEL ─────────────────────────────────────────────────────
function AgentActivityPanel({ stage, lang, scenario }) {
  const logs = AGENT_LOGS[stage] || [];
  return (
    <div
      className="bg-white border border-gray-200 rounded-xl overflow-hidden h-full flex flex-col"
      style={{ direction: "ltr" }}
    >
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
          {lang === "ar" ? "نشاط وكيل الإنماء" : "Alinma Agent Activity"}
        </span>
      </div>

      {scenario === "dispute" && (
        <div className="mx-3 mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700 font-semibold">
            ⚖️ {lang === "ar" ? "نزاع مفتوح — المبلغ محجوز حتى الحل" : "Open dispute — Amount held until resolved"}
          </p>
        </div>
      )}
      {scenario === "no_tracking" && (
        <div className="mx-3 mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-xs text-amber-700 font-semibold">
            ⚠️ {lang === "ar" ? "تنبيه: لم يتم استلام رقم الشحنة بعد ٤٨ ساعة" : "Alert: No tracking number after 48 hours"}
          </p>
        </div>
      )}

      <div className="p-4 flex-1 overflow-y-auto">
        <AgentLog logs={logs} lang={lang} />
      </div>

      <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-xs text-gray-500">
            {lang === "ar" ? "الوكيل يعمل — نظام آلي" : "Agent Active — Automated System"}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── PROGRESS TIMELINE ────────────────────────────────────────────────────────
function ProgressTimeline({ currentStage, lang }) {
  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block w-full overflow-x-auto pb-2">
        <div className="flex items-start min-w-max mx-auto px-4" style={{ direction: "ltr" }}>
          {STAGES.map((s, i) => {
            const done   = i < currentStage;
            const active = i === currentStage;
            return (
              <div key={s.id} className="flex items-start">
                <div className="flex flex-col items-center" style={{ width: 88 }}>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-500 ${
                      done
                        ? "bg-violet-700 border-violet-700 text-white"
                        : active
                        ? "bg-white border-violet-700 text-violet-700 shadow-md ring-4 ring-violet-100"
                        : "bg-white border-gray-200 text-gray-400"
                    }`}
                  >
                    {done ? "✓" : <span className="text-xs">{i + 1}</span>}
                  </div>
                  <p
                    className={`mt-2 text-center leading-tight text-xs font-medium ${
                      active ? "text-violet-700" : done ? "text-gray-700" : "text-gray-400"
                    }`}
                    style={{ width: 80, wordBreak: "keep-all" }}
                  >
                    {lang === "ar" ? s.label : s.labelEn}
                  </p>
                </div>
                {i < STAGES.length - 1 && (
                  <div
                    className={`mt-4 h-0.5 w-8 transition-all duration-500 ${
                      i < currentStage ? "bg-violet-700" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile */}
      <div className="lg:hidden w-full" style={{ direction: "ltr" }}>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1">
          {STAGES.map((s, i) => {
            const done   = i < currentStage;
            const active = i === currentStage;
            return (
              <div key={s.id} className="flex flex-col items-center shrink-0" style={{ width: 56 }}>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    done
                      ? "bg-violet-700 border-violet-700 text-white"
                      : active
                      ? "bg-white border-violet-700 text-violet-700 ring-2 ring-violet-100"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </div>
                <p
                  className={`mt-1 text-center text-[9px] font-medium leading-tight ${
                    active ? "text-violet-700" : done ? "text-gray-600" : "text-gray-400"
                  }`}
                >
                  {lang === "ar" ? s.label : s.labelEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ─── STAGE 0 — CHECKOUT ───────────────────────────────────────────────────────
function StageCheckout({ lang, onNext }) {
  const [selected, setSelected] = useState(null);
  const isRTL = lang === "ar";

  const methods = [
    {
      id: "mada",
      label: lang === "ar" ? "مدى" : "Mada",
      desc:  lang === "ar" ? "الدفع بالبطاقة المصرفية" : "Pay with debit card",
      icon:  "💳",
    },
    {
      id: "tabby",
      label: "Tabby",
      desc:  lang === "ar" ? "اشتري الآن وادفع لاحقاً" : "Buy now, pay later",
      icon:  "🔄",
    },
    {
      id:    "alinma",
      label: lang === "ar" ? "التسليم الآمن من الإنماء" : "Alinma Secure Delivery",
      desc:  lang === "ar"
        ? "ادفع بأمان. لن يُحوَّل المبلغ للتاجر إلا بعد استلام طلبك."
        : "Pay securely. Amount released to merchant only after delivery.",
      icon:  "🔒",
      badge: lang === "ar" ? "موصى به" : "Recommended",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Order summary */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {lang === "ar" ? "ملخص الطلب" : "Order Summary"}
          </h3>
        </div>
        <div className="p-5">
          <div className="flex gap-4 items-start">
            <div className="w-16 h-16 bg-gray-50 rounded-lg flex items-center justify-center text-3xl shrink-0 border border-gray-100">
              {MOCK_ORDER.image}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900">{MOCK_ORDER.product}</p>
              <p className="text-sm text-gray-500 mt-0.5">
                {lang === "ar" ? MOCK_ORDER.productDetails : MOCK_ORDER.productDetailsEn}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">
                  {lang === "ar" ? MOCK_ORDER.merchant : MOCK_ORDER.merchantEn}
                </span>
                <span className="text-lg font-bold text-gray-900">
                  {fmt(MOCK_ORDER.amount)} {lang === "ar" ? "ر.س" : "SAR"}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            {[
              [lang === "ar" ? "رقم الطلب"        : "Order No.",        MOCK_ORDER.orderNumber],
              [lang === "ar" ? "العميل"            : "Customer",         lang === "ar" ? MOCK_ORDER.customer.name    : MOCK_ORDER.customer.nameEn],
              [lang === "ar" ? "عنوان التوصيل"    : "Delivery Address", lang === "ar" ? MOCK_ORDER.address          : MOCK_ORDER.addressEn],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 text-sm">
                <span className="text-gray-400 shrink-0">{k}</span>
                <span className="text-gray-700 text-right font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment methods */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            {lang === "ar" ? "طريقة الدفع" : "Payment Method"}
          </h3>
        </div>
        <div className="p-4 space-y-3">
          {methods.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelected(m.id)}
              className={`w-full text-right p-4 rounded-xl border-2 transition-all duration-200 flex gap-3 items-start ${
                selected === m.id
                  ? "border-violet-600 bg-violet-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
              style={{ direction: isRTL ? "rtl" : "ltr" }}
            >
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 shrink-0 ${
                  selected === m.id ? "border-violet-600 bg-violet-600" : "border-gray-300"
                }`}
              >
                {selected === m.id && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-gray-900 text-sm">{m.label}</span>
                  {m.badge && (
                    <span className="text-[10px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-semibold">
                      {m.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{m.desc}</p>
                {m.id === "alinma" && selected === "alinma" && (
                  <div className="mt-3 p-3 bg-white border border-violet-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Alinma_bank_logo.svg/200px-Alinma_bank_logo.svg.png"
                        alt="Alinma"
                        className="h-5 object-contain"
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                      <div>
                        <p className="text-xs font-semibold text-violet-800">
                          {lang === "ar" ? "مدعوم من بنك الإنماء" : "Powered by Alinma Bank"}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          {lang === "ar" ? "خدمة الحجب الآمن للمدفوعات" : "Secure Payment Escrow Service"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => selected === "alinma" && onNext()}
        className={`w-full py-4 rounded-xl font-bold text-base transition-all duration-200 ${
          selected === "alinma"
            ? "bg-violet-700 hover:bg-violet-800 text-white shadow-lg shadow-violet-200 active:scale-95"
            : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
      >
        {lang === "ar" ? "تأكيد الدفع الآمن" : "Confirm Secure Payment"}
      </button>

      {selected && selected !== "alinma" && (
        <p className="text-center text-xs text-gray-400">
          {lang === "ar"
            ? "اختر التسليم الآمن من الإنماء للمتابعة في العرض التجريبي"
            : "Select Alinma Secure Delivery to continue the demo"}
        </p>
      )}
    </div>
  );
}

// ─── STAGE 1 — PAYMENT HELD ──────────────────────────────────────────────────
function StageHeld({ lang, onNext }) {
  return (
    <div className="space-y-5">
      <div className="text-center py-6">
        <div className="w-16 h-16 bg-violet-50 border-2 border-violet-200 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
          🔒
        </div>
        <StatusBadge status="held" ar="تم حجز المبلغ بأمان" en="Payment Secured" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "تم الدفع بنجاح" : "Payment Completed"}
        </h2>
        <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
          {lang === "ar"
            ? "تم سداد المبلغ وحجزه بأمان. لن يُحوَّل للتاجر إلا بعد تأكيد الاستلام."
            : "The amount has been paid and securely held. It will not be transferred to the merchant until delivery is confirmed."}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        {[
          [lang === "ar" ? "المبلغ المدفوع"    : "Amount Paid",       `${fmt(MOCK_ORDER.amount)} ${lang === "ar" ? "ر.س" : "SAR"}`, "font-bold text-violet-700"],
          [lang === "ar" ? "حالة الدفع"        : "Payment Status",    lang === "ar" ? "محجوز لدى بنك الإنماء" : "Held by Alinma Bank", "text-amber-600 font-semibold"],
          [lang === "ar" ? "رقم الطلب"         : "Order Number",      MOCK_ORDER.orderNumber],
          [lang === "ar" ? "التاجر"            : "Merchant",           lang === "ar" ? MOCK_ORDER.merchant : MOCK_ORDER.merchantEn],
          [lang === "ar" ? "مرجع المعاملة"     : "Transaction Ref.",  MOCK_ORDER.transactionRef],
          [lang === "ar" ? "التاريخ والوقت"    : "Date & Time",       "18 مارس 2024 — 15:42:12"],
        ].map(([k, v, extra]) => (
          <div key={k} className="flex justify-between gap-4 text-sm">
            <span className="text-gray-400 shrink-0">{k}</span>
            <span className={`text-right ${extra || "text-gray-800 font-medium"}`}>{v}</span>
          </div>
        ))}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
        <span className="text-lg shrink-0">ℹ️</span>
        <p className="text-sm text-amber-800">
          {lang === "ar"
            ? "ستتلقى إشعاراً عند شحن طلبك ورقم التتبع."
            : "You will receive a notification when your order is shipped with a tracking number."}
        </p>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
      >
        {lang === "ar" ? "تتبع حالة الطلب ←" : "Track Order Status →"}
      </button>
    </div>
  );
}

// ─── STAGE 2 — AWAITING TRACKING ─────────────────────────────────────────────
function StageAwaiting({ lang, onNext }) {
  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="w-14 h-14 bg-blue-50 border-2 border-blue-200 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
          ⏳
        </div>
        <StatusBadge status="awaiting" ar="بانتظار رقم الشحنة" en="Waiting for Shipment Details" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "في انتظار إرسال التاجر للشحنة" : "Waiting for Merchant to Ship"}
        </h2>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        {[
          [lang === "ar" ? "رقم الطلب"      : "Order No.",     MOCK_ORDER.orderNumber],
          [lang === "ar" ? "التاجر"         : "Merchant",      lang === "ar" ? MOCK_ORDER.merchant : MOCK_ORDER.merchantEn],
          [lang === "ar" ? "المبلغ المحجوز" : "Held Amount",   `${fmt(MOCK_ORDER.amount)} ${lang === "ar" ? "ر.س" : "SAR"}`],
          [lang === "ar" ? "شركة الشحن"    : "Shipping Co.",  lang === "ar" ? MOCK_ORDER.shipper : MOCK_ORDER.shipperEn],
          [lang === "ar" ? "رقم التتبع"    : "Tracking No.",  lang === "ar" ? "لم يُستلم بعد..." : "Not received yet..."],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 text-sm">
            <span className="text-gray-400 shrink-0">{k}</span>
            <span className="text-gray-800 font-medium text-right">{v}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
      >
        {lang === "ar" ? "محاكاة: استلام رقم الشحنة" : "Simulate: Tracking Number Received"}
      </button>
    </div>
  );
}

// ─── STAGE 3 — TRACKING REGISTERED ──────────────────────────────────────────
function StageRegistered({ lang, onNext }) {
  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="w-14 h-14 bg-indigo-50 border-2 border-indigo-200 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
          📦
        </div>
        <StatusBadge status="registered" ar="تم تسجيل الشحنة" en="Shipment Registered" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "تم استلام بيانات الشحنة" : "Shipment Details Received"}
        </h2>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">📦</span>
          <p className="font-semibold text-gray-800 text-sm">
            {lang === "ar" ? "تفاصيل الشحنة" : "Shipment Details"}
          </p>
        </div>
        {[
          [lang === "ar" ? "شركة الشحن"             : "Shipping Co.",      lang === "ar" ? MOCK_ORDER.shipper : MOCK_ORDER.shipperEn],
          [lang === "ar" ? "رقم التتبع"             : "Tracking No.",      MOCK_ORDER.trackingNumber],
          [lang === "ar" ? "تاريخ التوصيل المتوقع"  : "Expected Delivery", lang === "ar" ? MOCK_ORDER.expectedDate : MOCK_ORDER.expectedDateEn],
          [lang === "ar" ? "المدينة"                : "City",              lang === "ar" ? "الرياض" : "Riyadh"],
          [lang === "ar" ? "المصدر"                 : "Origin",            lang === "ar" ? "جدة — مستودع أرامكس" : "Jeddah — Aramex Warehouse"],
          [lang === "ar" ? "الحالة"                 : "Status",            lang === "ar" ? "الشحنة محضَّرة للتوصيل" : "Prepared for delivery"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 text-sm">
            <span className="text-gray-400 shrink-0">{k}</span>
            <span className="text-gray-800 font-medium text-right font-mono">{v}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
      >
        {lang === "ar" ? "تتبع الشحنة ←" : "Track Shipment →"}
      </button>
    </div>
  );
}

// ─── STAGE 4 — IN TRANSIT ────────────────────────────────────────────────────
function StageTransit({ lang, onNext }) {
  const [step, setStep] = useState(1);
  const atLast = step >= SHIPMENT_STEPS.length;

  return (
    <div className="space-y-5">
      <div className="text-center py-3">
        <StatusBadge status="transit" ar="الشحنة قيد التوصيل" en="Shipment in Transit" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "تتبع الشحنة" : "Shipment Tracking"}
        </h2>
        <p className="text-sm text-gray-500 font-mono mt-1">
          {MOCK_ORDER.trackingNumber} — {lang === "ar" ? MOCK_ORDER.shipper : MOCK_ORDER.shipperEn}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5" style={{ direction: "ltr" }}>
        <div className="space-y-0">
          {SHIPMENT_STEPS.map((s, i) => {
            const done   = i < step;
            const active = i === step - 1;
            const last   = i === SHIPMENT_STEPS.length - 1;
            return (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm shrink-0 transition-all ${
                      done && active
                        ? "bg-violet-700 border-violet-700 text-white"
                        : done
                        ? "bg-violet-100 border-violet-300 text-violet-600"
                        : "bg-white border-gray-200 text-gray-300"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </div>
                  {!last && (
                    <div className={`w-0.5 h-8 mt-1 ${i < step - 1 ? "bg-violet-200" : "bg-gray-100"}`} />
                  )}
                </div>
                <div className="pb-6 pt-1 flex-1">
                  <p className={`text-sm font-semibold ${done ? "text-gray-900" : "text-gray-300"}`}>
                    {lang === "ar" ? s.ar : s.en}
                  </p>
                  {done && (
                    <p className="text-xs text-gray-400 mt-0.5 font-mono">
                      {s.date} — {s.time}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!atLast ? (
        <button
          onClick={() => setStep((s) => Math.min(s + 1, SHIPMENT_STEPS.length))}
          className="w-full py-3.5 border-2 border-violet-600 text-violet-700 hover:bg-violet-50 rounded-xl font-semibold text-sm transition-all"
        >
          {lang === "ar" ? "⚡ محاكاة التحديث التالي" : "⚡ Simulate Next Update"}
        </button>
      ) : (
        <button
          onClick={onNext}
          className="w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
        >
          {lang === "ar"
            ? "الشحنة وصلت — عرض رمز التسليم ←"
            : "Shipment Arrived — View Delivery Code →"}
        </button>
      )}
    </div>
  );
}

// ─── STAGE 5 — DELIVERY CODE ─────────────────────────────────────────────────
function StageArriving({ lang, onNext }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="w-14 h-14 bg-orange-50 border-2 border-orange-200 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
          📬
        </div>
        <StatusBadge status="arriving" ar="بانتظار استلام العميل" en="Awaiting Customer Receipt" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "مندوب التوصيل في طريقه إليك" : "Delivery Driver En Route"}
        </h2>
      </div>

      <div className="bg-white border-2 border-violet-200 rounded-xl p-6 text-center">
        <p className="text-sm text-gray-500 mb-3">
          {lang === "ar" ? "رمز التسليم السري" : "Secure Delivery Code"}
        </p>
        <div className="relative inline-block">
          {!revealed ? (
            <button
              onClick={() => setRevealed(true)}
              className="text-4xl font-black tracking-[0.3em] text-violet-700 bg-violet-50 px-8 py-4 rounded-xl border-2 border-dashed border-violet-300 hover:bg-violet-100 transition-all"
            >
              ● ● ● ●
            </button>
          ) : (
            <div className="text-5xl font-black tracking-[0.3em] text-violet-700 bg-violet-50 px-8 py-4 rounded-xl border-2 border-violet-300">
              {MOCK_ORDER.deliveryCode}
            </div>
          )}
        </div>
        {!revealed && (
          <p className="text-xs text-gray-400 mt-2">
            {lang === "ar" ? "اضغط لعرض الرمز" : "Tap to reveal code"}
          </p>
        )}
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-xs text-amber-800 font-semibold">
            ⚠️{" "}
            {lang === "ar"
              ? "لا تشارك رمز الاستلام إلا بعد استلام طلبك."
              : "Do not share this code until you receive your order."}
          </p>
        </div>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <p className="text-xs text-gray-500 font-semibold mb-2 uppercase tracking-wider">
          {lang === "ar" ? "تذكير" : "Reminder"}
        </p>
        <p className="text-sm text-gray-700">
          {lang === "ar"
            ? "المبلغ لا يزال محجوزاً ولن يُحوَّل للتاجر حتى تُعطي الرمز للمندوب وتتم عملية التحقق بنجاح."
            : "The amount is still held and will not be transferred to the merchant until you share the code with the driver and verification is complete."}
        </p>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
      >
        {lang === "ar"
          ? "محاكاة التحقق من رمز التسليم ←"
          : "Simulate Delivery Code Verification →"}
      </button>
    </div>
  );
}

// ─── STAGE 6 — VERIFICATION ──────────────────────────────────────────────────
function StageVerification({ lang, onNext, scenario }) {
  const [code, setCode]               = useState("");
  const [status, setStatus]           = useState("idle");
  const [visibleChecks, setVisible]   = useState(0);

  const checks = [
    lang === "ar" ? "رمز التسليم صحيح"            : "Delivery code is correct",
    lang === "ar" ? "رقم الطلب متطابق"             : "Order number matched",
    lang === "ar" ? "رقم التتبع متطابق"            : "Tracking number matched",
    lang === "ar" ? "حالة الشحنة تؤكد التسليم"    : "Shipment status confirms delivery",
    lang === "ar" ? "لا يوجد نزاع مفتوح"          : "No open dispute",
    lang === "ar" ? "استلام العميل مؤكد"           : "Customer receipt confirmed",
  ];

  const handleVerify = () => {
    if (scenario === "wrong_code" || code !== MOCK_ORDER.deliveryCode) {
      setStatus("wrong");
      return;
    }
    setStatus("checking");
    let i = 0;
    const t = setInterval(() => {
      i++;
      setVisible(i);
      if (i >= checks.length) {
        clearInterval(t);
        setTimeout(() => setStatus("success"), 400);
      }
    }, 350);
  };

  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="w-14 h-14 bg-emerald-50 border-2 border-emerald-200 rounded-full flex items-center justify-center text-2xl mx-auto mb-3">
          ✅
        </div>
        <StatusBadge status="verification" ar="التحقق من الاستلام" en="Delivery Verification" lang={lang} />
        <h2 className="mt-3 text-xl font-bold text-gray-900">
          {lang === "ar" ? "أدخل رمز التسليم" : "Enter Delivery Code"}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {lang === "ar"
            ? "أعطِ المندوب الرمز ليدخله في نظامه"
            : "Provide the driver the code to enter in their system"}
        </p>
      </div>

      {status === "idle" || status === "wrong" ? (
        <>
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              {lang === "ar" ? "رمز التسليم (٤ أرقام)" : "Delivery Code (4 digits)"}
            </label>
            <input
              type="text"
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder={lang === "ar" ? "أدخل الرمز..." : "Enter code..."}
              className={`w-full text-center text-3xl font-black tracking-[0.4em] border-2 rounded-xl py-4 focus:outline-none transition-all ${
                status === "wrong"
                  ? "border-red-400 bg-red-50 text-red-600"
                  : "border-gray-200 focus:border-violet-500 text-gray-900"
              }`}
            />
            {status === "wrong" && (
              <p className="text-red-600 text-sm mt-2 font-semibold text-center">
                {lang === "ar" ? "❌ رمز غير صحيح. يرجى التحقق مجدداً." : "❌ Incorrect code. Please check again."}
              </p>
            )}
          </div>

          <button
            onClick={handleVerify}
            disabled={code.length < 4}
            className={`w-full py-4 rounded-xl font-bold transition-all active:scale-95 ${
              code.length === 4
                ? "bg-violet-700 hover:bg-violet-800 text-white"
                : "bg-gray-100 text-gray-400"
            }`}
          >
            {lang === "ar" ? "تحقق من الرمز" : "Verify Code"}
          </button>

          <p className="text-center text-xs text-gray-400">
            {lang === "ar"
              ? "للعرض التجريبي: الرمز الصحيح هو 5831"
              : "Demo: The correct code is 5831"}
          </p>
        </>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-sm font-semibold text-gray-600 mb-4">
            {lang === "ar" ? "الوكيل يتحقق من جميع الشروط..." : "Agent verifying all conditions..."}
          </p>
          <div className="space-y-3" style={{ direction: "ltr" }}>
            {checks.slice(0, visibleChecks).map((c, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs shrink-0">
                  ✓
                </div>
                <span className="text-gray-700">{c}</span>
              </div>
            ))}
            {visibleChecks < checks.length && (
              <div className="flex items-center gap-3 text-sm">
                <div className="w-5 h-5 bg-gray-100 border-2 border-gray-200 rounded-full animate-pulse shrink-0" />
                <span className="text-gray-400">{lang === "ar" ? "جارٍ التحقق..." : "Verifying..."}</span>
              </div>
            )}
          </div>

          {status === "success" && (
            <>
              <div className="mt-5 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                <p className="text-emerald-800 font-bold text-sm">
                  {lang === "ar"
                    ? "✅ تم تأكيد الاستلام — جاري تحرير المبلغ"
                    : "✅ Delivery Confirmed — Releasing Payment"}
                </p>
              </div>
              <button
                onClick={onNext}
                className="mt-4 w-full py-4 bg-violet-700 hover:bg-violet-800 text-white rounded-xl font-bold transition-all active:scale-95"
              >
                {lang === "ar" ? "عرض تفاصيل تحرير المبلغ ←" : "View Payment Release Details →"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── STAGE 7 — PAYMENT RELEASED ──────────────────────────────────────────────
function StageReleased({ lang }) {
  const net = MOCK_ORDER.amount - MOCK_ORDER.fee;
  return (
    <div className="space-y-5">
      <div className="text-center py-6">
        <div className="w-20 h-20 bg-emerald-50 border-2 border-emerald-200 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
          💰
        </div>
        <StatusBadge status="released" ar="تم تحويل المبلغ للمتجر" en="Payment Released" lang={lang} />
        <h2 className="mt-3 text-2xl font-black text-gray-900">
          {lang === "ar" ? "اكتملت العملية بنجاح" : "Transaction Complete"}
        </h2>
        <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
          {lang === "ar"
            ? "تم التحقق من التسليم بنجاح وتحويل المبلغ المحجوز للتاجر."
            : "The delivery was successfully verified, and the held amount has been transferred to the merchant."}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-100">
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
            {lang === "ar" ? "ملخص المعاملة النهائي" : "Final Transaction Summary"}
          </p>
        </div>
        <div className="p-5 space-y-3">
          {[
            [lang === "ar" ? "قيمة الطلب الأصلية"  : "Original Order Value", `${fmt(MOCK_ORDER.amount)} ${lang === "ar" ? "ر.س" : "SAR"}`, ""],
            [lang === "ar" ? "رسوم خدمة الإنماء"   : "Alinma Service Fee",   `- ${fmt(MOCK_ORDER.fee)} ${lang === "ar" ? "ر.س" : "SAR"}`,  "text-gray-500"],
            [lang === "ar" ? "صافي المبلغ للتاجر"  : "Net Amount to Merchant", `${fmt(net)} ${lang === "ar" ? "ر.س" : "SAR"}`,             "font-black text-emerald-700 text-lg"],
          ].map(([k, v, extra], idx) => (
            <div
              key={k}
              className={`flex justify-between gap-4 text-sm ${idx === 2 ? "pt-3 mt-1 border-t border-gray-200" : ""}`}
            >
              <span className="text-gray-400">{k}</span>
              <span className={extra || "text-gray-800 font-semibold"}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
        {[
          [lang === "ar" ? "رقم الطلب"            : "Order No.",             MOCK_ORDER.orderNumber],
          [lang === "ar" ? "مرجع المعاملة"        : "Transaction Ref.",      MOCK_ORDER.transactionRef],
          [lang === "ar" ? "وقت تأكيد التسليم"   : "Delivery Confirmed At", "19 مارس 2024 — 11:47:33"],
          [lang === "ar" ? "وقت تحرير المبلغ"    : "Payment Released At",   "19 مارس 2024 — 11:47:38"],
          [lang === "ar" ? "الحالة النهائية"      : "Final Status",          lang === "ar" ? "مكتملة ✓" : "Completed ✓"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 text-sm">
            <span className="text-gray-400 shrink-0">{k}</span>
            <span className="text-gray-800 font-medium text-right font-mono">{v}</span>
          </div>
        ))}
      </div>

      <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 text-center">
        <p className="text-sm text-violet-800 font-semibold">
          {lang === "ar" ? "شكراً لاستخدام التسليم الآمن من الإنماء" : "Thank you for using Alinma Secure Delivery"}
        </p>
        <p className="text-xs text-violet-600 mt-1">
          {lang === "ar" ? "بنك الإنماء — دائماً في خدمتك" : "Alinma Bank — Always at your service"}
        </p>
      </div>
    </div>
  );
}

// ─── SCENARIO PANEL (MODAL) ──────────────────────────────────────────────────
function ScenarioPanel({ selected, onSelect, lang, onClose }) {
  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">
            {lang === "ar" ? "سيناريوهات العرض" : "Demo Scenarios"}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>
        <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => { onSelect(s.id); onClose(); }}
              className={`w-full flex gap-3 items-center p-3 rounded-xl text-sm text-right transition-all ${
                selected === s.id
                  ? "bg-violet-50 border-2 border-violet-400"
                  : "border-2 border-gray-100 hover:border-gray-200"
              }`}
              style={{ direction: lang === "ar" ? "rtl" : "ltr" }}
            >
              <span className="text-lg shrink-0">{s.icon}</span>
              <span className="font-medium text-gray-800 flex-1">
                {lang === "ar" ? s.label : s.labelEn}
              </span>
              {selected === s.id && (
                <span className="text-violet-600 text-xs font-bold">
                  {lang === "ar" ? "نشط" : "Active"}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SPECIAL SCENARIO SCREENS ────────────────────────────────────────────────
function ScenarioScreen({ scenario, lang, onReset }) {
  const configs = {
    no_tracking: {
      icon: "⚠️", bg: "bg-amber-50", border: "border-amber-200",
      ar: "التاجر لم يُرسل رقم الشحنة", en: "Merchant Didn't Provide Tracking",
      bodyAr: "مرت ٤٨ ساعة دون استلام رقم التتبع. وكيل الإنماء أرسل تنبيهاً للتاجر. المبلغ لا يزال محجوزاً لحمايتك.",
      bodyEn: "48 hours passed without a tracking number. The Alinma Agent has alerted the merchant. Your amount remains securely held.",
      badge: "awaiting",
    },
    delayed: {
      icon: "⏰", bg: "bg-blue-50", border: "border-blue-200",
      ar: "شحنة متأخرة", en: "Delayed Shipment",
      bodyAr: "تأخر تسليم الشحنة عن الموعد المحدد. الوكيل يراقب الحالة بشكل مستمر. المبلغ محجوز حتى التسليم الفعلي.",
      bodyEn: "Shipment delivery has been delayed past the expected date. The agent is monitoring continuously. Amount is held until actual delivery.",
      badge: "transit",
    },
    refused: {
      icon: "🚫", bg: "bg-red-50", border: "border-red-200",
      ar: "العميل رفض الاستلام", en: "Customer Refused Shipment",
      bodyAr: "رفض العميل استلام الشحنة. تم إخطار التاجر لمعالجة الإرجاع. سيتم استرداد المبلغ عند تأكيد إعادة البضاعة للتاجر.",
      bodyEn: "Customer refused to receive the shipment. Merchant notified to process return. Refund will be issued upon merchant's confirmation of returned goods.",
      badge: "review",
    },
    dispute: {
      icon: "⚖️", bg: "bg-red-50", border: "border-red-200",
      ar: "العملية تحت المراجعة", en: "Under Review",
      bodyAr: "فتح العميل نزاعاً على الطلب. المبلغ محجوز لدى البنك ولن يُحرَّر حتى يتم حل النزاع. يرجى التواصل مع دعم الإنماء.",
      bodyEn: "Customer has opened a dispute on this order. The amount is held by the bank and will not be released until the dispute is resolved. Please contact Alinma support.",
      badge: "review",
    },
    cancelled: {
      icon: "↩️", bg: "bg-gray-50", border: "border-gray-200",
      ar: "تم إلغاء الطلب وسيتم استرداد المبلغ", en: "Order Cancelled & Refund Processing",
      bodyAr: "تم إلغاء الطلب بنجاح. سيتم إعادة المبلغ المحجوز لحسابك خلال ١–٣ أيام عمل.",
      bodyEn: "Order cancelled successfully. The held amount will be returned to your account within 1–3 business days.",
      badge: "review",
    },
    review: {
      icon: "🔍", bg: "bg-orange-50", border: "border-orange-200",
      ar: "يتطلب مراجعة يدوية", en: "Manual Review Required",
      bodyAr: "رصد الوكيل الآلي نشاطاً غير اعتيادي في هذه المعاملة. تم تحويلها لفريق المراجعة البشري. المبلغ محجوز حتى اكتمال المراجعة.",
      bodyEn: "The automated agent detected unusual activity in this transaction. It has been escalated to a human review team. Amount remains held pending review completion.",
      badge: "review",
    },
  };

  const c = configs[scenario];
  if (!c) return null;

  return (
    <div className="space-y-5">
      <div className={`${c.bg} border-2 ${c.border} rounded-2xl p-8 text-center`}>
        <div className="text-5xl mb-4">{c.icon}</div>
        <StatusBadge status={c.badge} ar={c.ar} en={c.en} lang={lang} />
        <p className="mt-4 text-sm text-gray-700 max-w-sm mx-auto leading-relaxed">
          {lang === "ar" ? c.bodyAr : c.bodyEn}
        </p>
      </div>
      <button
        onClick={onReset}
        className="w-full py-4 border-2 border-violet-600 text-violet-700 hover:bg-violet-50 rounded-xl font-bold transition-all"
      >
        {lang === "ar" ? "← العودة للسيناريو الرئيسي" : "← Back to Main Scenario"}
      </button>
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang]               = useState("ar");
  const [stage, setStage]             = useState(0);
  const [scenario, setScenario]       = useState("success");
  const [showScenarios, setShowScenarios] = useState(false);
  const mainRef = useRef(null);

  const isRTL = lang === "ar";
  const SPECIAL = ["no_tracking", "delayed", "refused", "dispute", "cancelled", "review"];
  const isSpecial = SPECIAL.includes(scenario);

  const nextStage = () => {
    setStage((s) => Math.min(s + 1, 7));
    setTimeout(() => mainRef.current?.scrollTo({ top: 0, behavior: "smooth" }), 100);
  };

  const resetDemo = () => { setStage(0); setScenario("success"); };

  const stageComponents = [
    <StageCheckout      key={0} lang={lang} onNext={nextStage} />,
    <StageHeld          key={1} lang={lang} onNext={nextStage} />,
    <StageAwaiting      key={2} lang={lang} onNext={nextStage} />,
    <StageRegistered    key={3} lang={lang} onNext={nextStage} />,
    <StageTransit       key={4} lang={lang} onNext={nextStage} />,
    <StageArriving      key={5} lang={lang} onNext={nextStage} />,
    <StageVerification  key={6} lang={lang} onNext={nextStage} scenario={scenario} />,
    <StageReleased      key={7} lang={lang} />,
  ];

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        direction: isRTL ? "rtl" : "ltr",
        fontFamily: "'IBM Plex Sans Arabic', 'Noto Sans Arabic', Arial, sans-serif",
      }}
    >
      {/* ── Navbar ── */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-sm"
              style={{ background: "linear-gradient(135deg, #3B1F6B, #5B3F9B)" }}
            >
              أ
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm leading-tight">
                {isRTL ? "التسليم الآمن" : "Secure Delivery"}
              </p>
              <p className="text-[10px] text-gray-400 leading-tight">
                {isRTL ? "بنك الإنماء" : "Alinma Bank"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowScenarios(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-all"
            >
              <span>🎭</span>
              <span className="hidden sm:inline">{isRTL ? "السيناريوهات" : "Scenarios"}</span>
            </button>

            <button
              onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
              className="px-3 py-1.5 text-xs font-bold border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all"
            >
              {lang === "ar" ? "EN" : "عربي"}
            </button>

            {stage > 0 && (
              <button
                onClick={resetDemo}
                className="px-3 py-1.5 text-xs font-semibold text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50 transition-all"
              >
                {isRTL ? "إعادة" : "Reset"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Progress timeline ── */}
      <div className="bg-white border-b border-gray-100 py-4 px-4">
        <div className="max-w-7xl mx-auto">
          <ProgressTimeline currentStage={stage} lang={lang} />
        </div>
      </div>

      {/* ── Transaction meta bar ── */}
      <div className="bg-gray-50 border-b border-gray-100 py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3 flex-wrap text-xs text-gray-400">
          <span className="font-mono">{MOCK_ORDER.orderNumber}</span>
          <span>·</span>
          <span>{isRTL ? MOCK_ORDER.merchant : MOCK_ORDER.merchantEn}</span>
          <span>·</span>
          <span className="font-semibold text-gray-600">
            {fmt(MOCK_ORDER.amount)} {isRTL ? "ر.س" : "SAR"}
          </span>
        </div>
      </div>

      {/* ── Main content ── */}
      <main className="max-w-7xl mx-auto px-4 py-6" ref={mainRef}>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {isSpecial ? (
              <ScenarioScreen scenario={scenario} lang={lang} onReset={resetDemo} />
            ) : (
              <div key={stage} className="animate-fadeIn">
                {stageComponents[stage]}
              </div>
            )}
          </div>
          <div className="lg:col-span-1 min-h-80">
            <AgentActivityPanel stage={stage} lang={lang} scenario={scenario} />
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-200 bg-white py-4 px-4 mt-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
          <p className="text-xs text-gray-400">
            {isRTL ? "نموذج تجريبي — بيانات افتراضية فقط" : "Prototype — Mock data only"}
          </p>
          <p className="text-xs text-gray-300">Alinma Secure Delivery © 2024</p>
        </div>
      </footer>

      {/* ── Scenarios modal ── */}
      {showScenarios && (
        <ScenarioPanel
          selected={scenario}
          onSelect={setScenario}
          lang={lang}
          onClose={() => setShowScenarios(false)}
        />
      )}
    </div>
  );
}
