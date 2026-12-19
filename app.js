/* Pathway — GST registration navigator (concept prototype)
   Rules are pure functions of the answers. Every rule carries the official
   text it rests on, verbatim, with a link. Nothing else is asserted. */

const STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Lakshadweep",
  "Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
  "Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu"
];

/* Section 22 explanation (iii) read with the GST Council/CBIC registration flyer:
   the ₹10 lakh limit applies in these four States. */
const SPECIAL_CATEGORY = ["Manipur","Mizoram","Nagaland","Tripura"];

/* Notification 10/2019, clause (iii): the ₹40 lakh goods exemption is not
   available to intra-State suppliers in these States/UTs. */
const GOODS_40_EXCLUDED_STATES = ["Arunachal Pradesh","Manipur","Meghalaya","Mizoram","Nagaland",
  "Puducherry","Sikkim","Telangana","Tripura","Uttarakhand"];

const SOURCES = {
  s22: { label:"CGST Act, 2017 — section 22", kind:"Act of Parliament",
    url:"https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter6/section22_v1.00.html" },
  s24: { label:"CGST Act, 2017 — section 24", kind:"Act of Parliament",
    url:"https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter6/section24_v1.00.html" },
  n34: { label:"Notification No. 34/2023–Central Tax, 31 July 2023", kind:"CBIC notification (GST Council site)",
    url:"https://www.gstcouncil.gov.in/sites/default/files/2024-05/gst-ct-34-2023.pdf" },
  n10: { label:"Notification No. 10/2019–Central Tax, 7 March 2019", kind:"CBIC notification (GST Council site)",
    url:"https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-10-central-tax-english-2019.pdf" },
  flyer: { label:"“Registration under GST Law” — DGTS, CBIC (GST Council flyer)", kind:"Official explainer",
    url:"https://gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Registration_under_GST_Law_new.pdf" }
};

const QUOTES = {
  s22_1: "Every supplier shall be liable to be registered under this Act in the State or Union territory, other than special category States, from where he makes a taxable supply of goods or services or both, if his aggregate turnover in a financial year exceeds twenty lakh rupees",
  s22_prov1: "Provided that where such person makes taxable supplies of goods or services or both from any of the special category States, he shall be liable to be registered if his aggregate turnover in a financial year exceeds ten lakh rupees",
  s24_open: "Notwithstanding anything contained in sub-section (1) of section 22, the following categories of persons shall be required to be registered under this Act,-",
  s24_i: "(i) persons making any inter-State taxable supply;",
  s24_ix: "(ix) persons who supply goods or services or both, other than supplies specified under sub-section (5) of section 9, through such electronic commerce operator who is required to collect tax at source under section 52;",
  n10: "Any person, who is engaged in exclusive supply of goods and whose aggregate turnover in the financial year does not exceed forty lakh rupees, except, - (a) persons required to take compulsory registration under section 24 of the said Act; (b) persons engaged in making supplies of the goods, the description of which is specified in column (3) of the Table below …; (iii) persons engaged in making intra-State supplies in the States of Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Puducherry, Sikkim, Telangana, Tripura, Uttarakhand; and (iv) persons exercising option under the provisions of sub-section (3) of section 25 …",
  n34: "hereby specifies the persons making supplies of goods through an electronic commerce operator who is required to collect tax at source under section 52 of the said Act and having an aggregate turnover in the preceding financial year and in the current financial year not exceeding the amount of aggregate turnover above which a supplier is liable to be registered in the State or Union territory in accordance with the provisions of sub-section (1) of section 22 of the said Act, as the category of persons exempted from obtaining registration under the said Act, subject to the following conditions, namely: —",
  n34_1: "(i) such persons shall not make any inter-State supply of goods;",
  n34_2: "(ii) such persons shall not make supply of goods through electronic commerce operator in more than one State or Union territory;",
  n34_3: "(iii) such persons shall be required to have a Permanent Account Number issued under the Income Tax Act, 1961 (43 of 1961);",
  n34_4: "(iv) such persons shall, before making any supply of goods through electronic commerce operator, declare on the common portal their Permanent Account Number …, address of their place of business and the State or Union territory in which such persons seek to make such supply, which shall be subjected to validation on the common portal;",
  n34_5: "(v) such persons have been granted an enrolment number on the common portal on successful validation of the Permanent Account Number declared as per clause (iv);",
  n34_7: "(vii) no supply of goods shall be made by such persons through electronic commerce operator unless such persons have been granted an enrolment number on the common portal;",
  flyer_30: "An application has to be submitted on line through the common portal (GSTN) within thirty days from the date when liability to register arose.",
  flyer_pan: "The registration in GST is PAN based and State specific."
};

const DEFAULT_STATE = {
  business: "",
  supplyType: "goods",          // goods | goods_food | services | both
  turnover: 28,                 // ₹ lakh
  turnoverUnknown: false,
  homeState: "Maharashtra",
  customerStates: ["Maharashtra"],
  marketplace: "no",            // no | tcs | unsure
  premises: "home"              // yes | home | none
};

function clone(s){ return JSON.parse(JSON.stringify(s)); }
function inr(l){ return "₹" + (Math.round(l*100)/100).toLocaleString("en-IN") + " lakh"; }
function listStates(a){ return a.length <= 1 ? a.join("") : a.slice(0,-1).join(", ") + " and " + a[a.length-1]; }
function hasServices(s){ return s.supplyType === "services" || s.supplyType === "both"; }
function isGoodsOnly(s){ return s.supplyType === "goods"; }

/* ---------------- rule evaluation ---------------- */

function evaluate(s){
  const t = s.turnoverUnknown ? null : (isFinite(s.turnover) ? s.turnover : null);
  const threshold = SPECIAL_CATEGORY.includes(s.homeState) ? 10 : 20;
  const cust = Array.from(new Set(s.customerStates));
  const otherStates = cust.filter(x => x !== s.homeState);
  const interState = otherStates.length > 0;
  const rules = [];

  /* R1 — section 22(1): liability above the threshold */
  {
    let status, why;
    if (t === null) {
      status = "unknown";
      why = "Your turnover has not been given, so it cannot be compared with the " + inr(threshold) + " limit that applies in " + s.homeState + ".";
    } else if (t > threshold) {
      status = "applies";
      why = "Turnover of " + inr(t) + " is above the " + inr(threshold) + " limit for " + s.homeState + ", so the section 22 liability arises on turnover alone.";
    } else {
      status = "no";
      why = "Turnover of " + inr(t) + " is at or below the " + inr(threshold) + " limit for " + s.homeState + ", so turnover alone does not create a liability.";
    }
    rules.push({
      id: "r1", tag: "Threshold", title: "Registration because turnover crosses the limit",
      status, why,
      detail: "The Act sets the limit at ₹20 lakh, and ₹10 lakh in the special category States. The CBIC explainer states the ₹40 lakh figure for exclusive goods suppliers; that figure comes from an exemption, and is modelled separately below rather than as the section 22 limit. A section 22 liability is not the end of the question: an exemption further down can remove the requirement to register.",
      quote: QUOTES.s22_1 + " … " + QUOTES.s22_prov1,
      src: ["s22", "flyer"],
      change: t === null ? null : (t > threshold
        ? "If turnover falls to " + inr(threshold) + " or below, this requirement stops applying."
        : "If turnover rises above " + inr(threshold) + ", this requirement starts applying.")
    });
  }

  /* R3 — section 24(i): inter-State supply (evaluated before R2, which depends on it) */
  let r3status;
  {
    let status, why;
    if (cust.length === 0) {
      status = "unknown"; r3status = "unknown";
      why = "Which States your customers are in has not been answered.";
    } else if (interState) {
      status = "applies"; r3status = "applies";
      why = "You sell to customers in " + listStates(otherStates) + " as well as " + s.homeState + ", which is an inter-State taxable supply. Section 24 applies whatever the turnover.";
    } else {
      status = "no"; r3status = "no";
      why = "Every customer you named is in " + s.homeState + ", so there is no inter-State taxable supply on these answers.";
    }
    rules.push({
      id: "r3", tag: "Compulsory", title: "Registration because you sell across a State line",
      status, why,
      detail: "Section 24 overrides the turnover limit: an inter-State supplier must register even below it. A relaxation exists for some categories (for example suppliers of services, and handicraft goods); this prototype does not model those and does not assert them.",
      quote: QUOTES.s24_open + " " + QUOTES.s24_i,
      src: ["s24"],
      change: status === "applies"
        ? "If you stopped selling outside " + s.homeState + ", this requirement would fall away."
        : "If you started selling to customers in any other State, this requirement would start applying."
    });
  }

  /* R4 — section 24(ix): selling through an e-commerce operator that collects TCS */
  let r4status;
  {
    let status, why;
    if (s.marketplace === "no") {
      status = "no";
      why = "You do not sell through a marketplace, so this clause is not engaged.";
    } else if (s.marketplace === "unsure") {
      status = "unknown";
      why = "You sell through a marketplace but are not sure whether it is required to collect tax at source under section 52. The clause turns on that fact, so it stays open.";
    } else if (hasServices(s)) {
      status = "unknown";
      why = "The clause covers goods and services, but the separate relaxation for suppliers of services through an operator (Notification 65/2017–Central Tax) is not quoted in this prototype, so the services side is left unresolved rather than guessed.";
    } else {
      status = "applies";
      why = "You sell goods through a marketplace that collects tax at source, so section 24 requires registration regardless of turnover. Whether the exemption in Notification 34/2023 then applies is the next card.";
    }
    r4status = status;
    rules.push({
      id: "r4", tag: "Compulsory", title: "Registration because you sell through a marketplace that collects TCS",
      status, why,
      detail: "This is the clause that most marketplace sellers meet without knowing it. On its own it makes registration compulsory, before any turnover test.",
      quote: QUOTES.s24_open + " " + QUOTES.s24_ix,
      src: ["s24"],
      change: s.marketplace === "no"
        ? "If you started selling on a marketplace that collects tax at source, this requirement would start applying."
        : "If you stopped selling through the marketplace, this requirement would fall away."
    });
  }

  /* R2 — Notification 10/2019: goods-only exemption up to ₹40 lakh */
  {
    const conds = [];
    conds.push({ state: isGoodsOnly(s) ? "met" : (s.supplyType === "goods_food" ? "unmet" : "unmet"),
      text: isGoodsOnly(s) ? "You supply goods only" : (s.supplyType === "goods_food" ? "The goods you named (ice cream, pan masala or tobacco) are excluded by clause (b)" : "The exemption is only for exclusive supply of goods, and you also supply services") });
    conds.push({ state: t === null ? "unknown" : (t <= 40 ? "met" : "unmet"),
      text: t === null ? "Turnover is not known" : "Turnover of " + inr(t) + (t <= 40 ? " is within ₹40 lakh" : " is above ₹40 lakh") });
    const sec24state = (r3status === "applies" || r4status === "applies") ? "unmet"
      : (r3status === "unknown" || r4status === "unknown") ? "unknown" : "met";
    conds.push({ state: sec24state,
      text: sec24state === "met" ? "No section 24 case, so compulsory registration does not override the exemption"
        : (sec24state === "unmet"
          ? (r3status === "applies" ? "You make an inter-State supply, which clause (a) excludes" : "Section 24 applies because you sell through a marketplace, and clause (a) excludes those persons")
          : "Whether a section 24 case applies is not settled") });
    const stateExcluded = !interState && GOODS_40_EXCLUDED_STATES.includes(s.homeState);
    conds.push({ state: stateExcluded ? "unmet" : "met",
      text: stateExcluded ? "Intra-State suppliers in " + s.homeState + " are excluded by clause (iii)" : "Your State is not one of the States listed in clause (iii)" });

    let status, why;
    if (conds.some(c => c.state === "unmet")) {
      status = "no";
      why = "The ₹40 lakh goods exemption does not fit these answers: " + conds.filter(c => c.state === "unmet").map(c => c.text.toLowerCase()).join("; ") + ".";
    } else if (conds.some(c => c.state === "unknown")) {
      status = "unknown";
      why = "The exemption may fit, but " + conds.filter(c => c.state === "unknown").map(c => c.text.toLowerCase()).join("; ") + ", so it cannot be decided yet.";
    } else {
      status = "conditional";
      why = "On these answers the ₹40 lakh goods exemption fits: goods only, turnover within the limit, no inter-State supply, no section 24 case.";
    }
    rules.push({
      id: "r2", tag: "Exemption", title: "Goods-only exemption up to ₹40 lakh",
      status, why, conds,
      detail: "This is an exemption notified under section 23(2), not the section 22 threshold. The table in clause (b) lists ice cream and other edible ice (2105 00 00), pan masala (2106 90 20) and all goods of Chapter 24 (tobacco). Composition opt-in under section 25(3) is assumed not taken; this prototype does not ask.",
      quote: QUOTES.n10,
      src: ["n10", "flyer"],
      change: status === "conditional"
        ? "Any inter-State sale, any turnover above ₹40 lakh, or a switch to services would end this exemption."
        : "This exemption would apply if you sold goods only, stayed within ₹40 lakh and kept every sale inside " + s.homeState + "."
    });
  }

  /* R5 — Notification 34/2023: the marketplace goods exemption, with its conditions */
  {
    const conds = [];
    conds.push({ state: isGoodsOnly(s) ? "met" : (s.supplyType === "goods_food" ? "met" : "unmet"),
      text: isGoodsOnly(s) || s.supplyType === "goods_food" ? "You supply goods" : "The notification covers supplies of goods only" });
    conds.push({ state: s.marketplace === "no" ? "unmet" : (s.marketplace === "unsure" ? "unknown" : "met"),
      text: s.marketplace === "no" ? "You do not sell through an operator" : (s.marketplace === "unsure" ? "Whether the operator collects tax at source is not known" : "You sell through an operator that collects tax at source") });
    conds.push({ state: t === null ? "unknown" : (t <= threshold ? "met" : "unmet"),
      text: t === null ? "Turnover is not known, so the section 22 limit cannot be applied" : "Turnover of " + inr(t) + (t <= threshold ? " is within the " + inr(threshold) + " section 22 limit" : " is above the " + inr(threshold) + " section 22 limit") });
    conds.push({ state: r3status === "applies" ? "unmet" : (r3status === "unknown" ? "unknown" : "met"),
      text: r3status === "applies" ? "You make inter-State supplies, which condition (i) forbids" : (r3status === "unknown" ? "Whether you sell inter-State is not settled" : "No inter-State supply, so condition (i) holds") });
    conds.push({ state: cust.length === 0 ? "unknown" : (cust.length === 1 ? "met" : "unmet"),
      text: cust.length === 0 ? "Which States you supply through the operator is not known" : (cust.length === 1 ? "One State only, so condition (ii) holds" : "You supply through the operator in " + cust.length + " States, which condition (ii) forbids") });
    conds.push({ state: s.premises === "none" ? "unknown" : "met",
      text: s.premises === "none" ? "Condition (iv) needs the address of a place of business, and you have none yet" : "You have a place of business to declare, as condition (iv) requires" });
    conds.push({ state: "action", text: "Condition (iii) and (v): a PAN, declared and validated on the common portal, and an enrolment number granted" });
    conds.push({ state: "action", text: "Condition (vii): no supply through the operator until that enrolment number is granted" });

    let status, why;
    if (conds.some(c => c.state === "unmet")) {
      status = "no";
      why = "The marketplace exemption does not fit these answers: " + conds.filter(c => c.state === "unmet").map(c => c.text.toLowerCase()).join("; ") + ".";
    } else if (conds.some(c => c.state === "unknown")) {
      status = "unknown";
      why = "The exemption may fit, but " + conds.filter(c => c.state === "unknown").map(c => c.text.toLowerCase()).join("; ") + ".";
    } else {
      status = "conditional";
      why = "On these answers the marketplace exemption is available, but only once the PAN is declared and an enrolment number is granted on the common portal. It is not automatic.";
    }
    rules.push({
      id: "r5", tag: "Conditional exemption", title: "Marketplace exemption for goods suppliers, with conditions",
      status, why, conds,
      detail: "This is the trap in this area: it is never enough to say that selling inside one State means no registration. Every condition in the notification has to hold, and the exemption is lost the moment any of them fails.",
      quote: QUOTES.n34 + " " + QUOTES.n34_1 + " " + QUOTES.n34_2 + " " + QUOTES.n34_3 + " " + QUOTES.n34_4 + " " + QUOTES.n34_5 + " " + QUOTES.n34_7,
      src: ["n34"],
      change: status === "conditional"
        ? "One extra State, one inter-State sale, or a turnover above " + inr(threshold) + " ends this exemption."
        : "This exemption would apply if you sold goods only through one operator, in one State, within " + inr(threshold) + ", and enrolled on the common portal."
    });
  }

  /* order for display: compulsory rules first, then threshold, then exemptions */
  const order = ["r3","r4","r1","r2","r5"];
  rules.sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id));

  const byId = {}; rules.forEach(r => byId[r.id] = r);
  const unknownRules = rules.filter(r => r.status === "unknown");

  let verdict;
  if (byId.r5.status === "conditional") {
    verdict = { tone: "cond", kicker: "Your pathway",
      title: "You can supply without registering, if you enrol first",
      body: "Registration is compulsory under section 24 because you sell through a marketplace that collects tax at source. The exemption in Notification 34/2023 is available on these answers, but only after you declare your PAN and get an enrolment number on the common portal. It ends the moment you add a second State or sell inter-State." };
  } else if (byId.r2.status === "conditional") {
    verdict = { tone: "no", kicker: "Your pathway",
      title: "No registration on these answers",
      body: "Turnover alone does not require registration, no compulsory case applies, and the goods exemption up to ₹40 lakh fits. This is the case the exemption was written for." };
  } else if (byId.r3.status === "applies" || byId.r4.status === "applies" || byId.r1.status === "applies") {
    verdict = { tone: "apply", kicker: "Your pathway",
      title: "Registration is required",
      body: byId.r3.status === "applies"
        ? "The requirement comes from section 24: an inter-State taxable supply must be registered whatever the turnover."
        : (byId.r4.status === "applies"
          ? "The requirement comes from section 24: selling through a marketplace that collects tax at source makes registration compulsory."
          : "The requirement comes from section 22: turnover is above the limit that applies in " + s.homeState + ".") };
  } else if (unknownRules.length) {
    verdict = { tone: "unk", kicker: "Your pathway",
      title: "Cannot tell yet",
      body: "These answers do not settle it. Open: " + unknownRules.map(r => r.title.toLowerCase()).join("; ") + ". Answer the missing question above and the pathway re-derives." };
  } else {
    verdict = { tone: "no", kicker: "Your pathway",
      title: "No registration on these answers",
      body: "Turnover is within the limit and no compulsory case applies." };
  }

  if (verdict.tone !== "unk" && unknownRules.length) {
    verdict.body += " One question is still open: " + unknownRules.map(r => r.title.toLowerCase()).join("; ") + ". If it resolves the other way, this conclusion changes.";
  }

  return { verdict, rules, pack: buildPack(s, byId, { t, threshold, cust, interState, otherStates }) };
}

/* ---------------- document pack ---------------- */

function buildPack(s, byId, ctx){
  const eco = byId.r5.status === "conditional" || byId.r4.status === "applies";
  const checklist = [];
  if (eco) {
    checklist.push({ item:"PAN of the business or its proprietor", ref:"Notification 34/2023, clause (iii): a Permanent Account Number “shall be required”", src:"n34" });
    checklist.push({ item:"Address of your place of business", ref:"Notification 34/2023, clause (iv): the address is declared on the common portal", src:"n34" });
    checklist.push({ item:"The State or Union territory you will supply from", ref:"Notification 34/2023, clause (iv)", src:"n34" });
    checklist.push({ item:"Enrolment number from the common portal", ref:"Notification 34/2023, clauses (v) and (vii): no supply until it is granted", src:"n34" });
  }
  if (byId.r3.status === "applies" || byId.r1.status === "applies") {
    checklist.push({ item:"An online application on the common portal", ref:"CBIC explainer: “submitted on line through the common portal (GSTN) within thirty days from the date when liability to register arose”", src:"flyer" });
  }
  if (!checklist.length) {
    checklist.push({ item:"Nothing to gather on these answers", ref:"No requirement above applies", src:null });
  }

  const addressValue = s.premises === "yes" ? "Shop, office or godown address (not collected here)"
    : s.premises === "home" ? "Home address (not collected here)" : null;

  const draft = [
    { field:"Trade name", value: s.business ? s.business : null, gap: s.business ? null : "Not given in the intake" },
    { field:"PAN", value: null, gap:"Not collected in this prototype; required by Notification 34/2023 clause (iii) for the marketplace route" },
    { field:"Place of business", value: addressValue, gap: addressValue ? "The address itself is not collected here" : "No place of business on these answers" },
    { field:"State or Union territory of supply", value: s.homeState, gap: null },
    { field:"Nature of supply", value: s.supplyType === "services" ? "Services" : s.supplyType === "both" ? "Goods and services" : "Goods", gap: null },
    { field:"Aggregate turnover", value: ctx.t === null ? null : inr(ctx.t), gap: ctx.t === null ? "Turnover not known" : null },
    { field:"Marketplace", value: s.marketplace === "no" ? "None" : "Yes (operator name not collected)", gap: s.marketplace === "no" ? null : "The operator's name is not collected here" },
    { field:"Enrolment number", value: null, gap: eco ? "Granted only after the PAN is validated on the common portal" : null, hide: !eco }
  ].filter(r => !r.hide);

  const gaps = draft.filter(r => r.gap).map(r => r.field + ": " + r.gap);

  return { checklist, draft, gaps };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { evaluate, DEFAULT_STATE, STATES, SOURCES, QUOTES };
}

/* ---------------- UI ---------------- */

const STATUS_LABEL = { applies:"Applies", no:"Does not apply", conditional:"Conditional", unknown:"Cannot tell yet" };
const STATUS_CLASS = { applies:"p-apply", no:"p-no", conditional:"p-cond", unknown:"p-unk" };

let state = clone(DEFAULT_STATE);
let prevStatus = null;      // {ruleId: status}
let lastChanges = [];
let sheetOpen = false;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

const SCENARIOS = [
  { label:"Sell on a marketplace", apply:(s) => { s.marketplace = "tcs"; } },
  { label:"Add a second State",    apply:(s) => { if (!s.customerStates.includes("Karnataka")) s.customerStates.push("Karnataka"); } },
  { label:"Cross ₹40 lakh",        apply:(s) => { s.turnover = 42; s.turnoverUnknown = false; } },
  { label:"Back to the example",   apply:(s) => { Object.assign(s, clone(DEFAULT_STATE)); } }
];

function renderScenarios(){
  $("scenarios").innerHTML = SCENARIOS.map((sc,i) =>
    '<button type="button" class="btn" data-scenario="' + i + '">' + esc(sc.label) + "</button>").join("");
}

function radioGroup(name, legend, hint, options, current){
  return '<div class="q"><label class="qlabel">' + esc(legend) + '</label>' +
    (hint ? '<p class="hint">' + esc(hint) + "</p>" : "") +
    '<div class="opts">' + options.map(o =>
      '<label class="opt' + (current === o.v ? " sel" : "") + '"><input type="radio" name="' + name + '" value="' + o.v + '"' +
      (current === o.v ? " checked" : "") + '><span>' + esc(o.t) + "</span></label>").join("") + "</div></div>";
}

function renderForm(){
  const st = state;
  let h = "";

  h += '<div class="q"><label class="qlabel">What is the business called?</label>' +
    '<p class="hint">Used only for the draft at the end. It does not change any determination.</p>' +
    '<input type="text" id="business" placeholder="e.g. Ganesh Kirana Stores" value="' + esc(st.business) + '"></div>';

  h += radioGroup("supplyType", "What do you sell?", "Pick the closest. The last option covers a mixed business.", [
    { v:"goods",      t:"Physical goods (clothes, hardware, groceries, electronics…)" },
    { v:"goods_food", t:"Food products such as ice cream, pan masala or tobacco" },
    { v:"services",   t:"Services only (design, repairs, tuition, consulting…)" },
    { v:"both",       t:"Both goods and services" }
  ], st.supplyType);

  h += '<div class="q"><label class="qlabel">Roughly what is your yearly turnover?</label>' +
    '<p class="hint">All India, all your sales together, in ₹ lakh. An estimate is fine.</p>' +
    '<div class="row2"><input type="number" id="turnover" inputmode="decimal" min="0" step="0.5" value="' +
      (st.turnoverUnknown ? "" : st.turnover) + '"' + (st.turnoverUnknown ? " disabled" : "") + ' placeholder="in ₹ lakh">' +
    '<span style="font-size:13px;color:var(--ink-3);white-space:nowrap">₹ lakh</span></div>' +
    '<label class="inline-check"><input type="checkbox" id="turnoverUnknown"' + (st.turnoverUnknown ? " checked" : "") +
      '> I am not sure yet</label></div>';

  h += '<div class="q"><label class="qlabel">Where do you sell from?</label>' +
    '<p class="hint">The State or Union territory your business operates in.</p>' +
    '<select id="homeState">' + STATES.map(s => '<option value="' + esc(s) + '"' + (st.homeState === s ? " selected" : "") + '>' + esc(s) + "</option>").join("") + "</select></div>";

  h += '<div class="q"><label class="qlabel">Which States do your customers buy from?</label>' +
    '<p class="hint">Tick every State you have sold into this year, including your own.</p>' +
    '<div class="states" id="states">' + STATES.map(s =>
      '<label class="st' + (st.customerStates.includes(s) ? " sel" : "") + '"><input type="checkbox" value="' + esc(s) + '"' +
      (st.customerStates.includes(s) ? " checked" : "") + "><span>" + esc(s) + "</span></label>").join("") + "</div>" +
    '<div class="mini"><button type="button" class="btn" id="onlyHome" style="min-height:34px;padding:5px 11px;font-size:13px">Only ' + esc(st.homeState) + "</button></div></div>";

  h += radioGroup("marketplace", "Do you sell through a marketplace?", "Amazon, Flipkart, Meesho, ONDC, a quick-commerce app.", [
    { v:"no",     t:"No, I sell directly to customers" },
    { v:"tcs",    t:"Yes, and the platform collects tax at source (TCS) from my payouts" },
    { v:"unsure", t:"Yes, but I am not sure whether it collects tax at source" }
  ], st.marketplace);

  h += radioGroup("premises", "Do you have premises?", "Where the business actually operates from.", [
    { v:"yes",  t:"Yes, a shop, office or godown" },
    { v:"home", t:"Only my home address" },
    { v:"none", t:"No fixed place yet" }
  ], st.premises);

  $("form").innerHTML = h;
}

function ruleCard(r, changed){
  const conds = r.conds ? '<ul class="conds">' + r.conds.map(c =>
      '<li><span class="dot ' + c.state + '">' + (c.state === "met" ? "✓" : c.state === "unmet" ? "✕" : c.state === "unknown" ? "?" : "!") + "</span><span>" + esc(c.text) + "</span></li>").join("") + "</ul>" : "";
  const src = r.src.map(k => '<a href="' + SOURCES[k].url + '" target="_blank" rel="noopener">' + esc(SOURCES[k].label) + "</a>").join(" · ");
  return '<div class="rule' + (changed ? " flash" : "") + '" id="rule-' + r.id + '">' +
    '<div class="head"><h3>' + esc(r.title) + '</h3><span class="pill ' + STATUS_CLASS[r.status] + '">' + STATUS_LABEL[r.status] + "</span></div>" +
    '<p class="why">' + esc(r.why) + "</p>" + conds +
    '<blockquote><span class="qmark">“</span>' + esc(r.quote) + '<span class="qmark">”</span></blockquote>' +
    '<div class="src"><span>Source:</span>' + src + "</div>" +
    (r.detail ? '<div class="was" style="margin-top:8px">' + esc(r.detail) + "</div>" : "") +
    (r.change ? '<div class="was"><b>What would change this:</b> ' + esc(r.change) + "</div>" : "") +
    (changed ? '<div class="was"><b>Changed just now</b> (was: ' + STATUS_LABEL[changed] + ")</div>" : "") +
    "</div>";
}

function renderPack(pack){
  let h = '<h3 style="margin-top:0">Gather these</h3><ul class="chk">';
  h += pack.checklist.map(c => '<li><span class="box"></span><span class="body">' + esc(c.item) +
    (c.ref ? '<span class="ref">' + esc(c.ref) + (c.src ? ' · <a href="' + SOURCES[c.src].url + '" target="_blank" rel="noopener" style="color:var(--accent)">source</a>' : "") + "</span>" : "") +
    "</span></li>").join("");
  h += "</ul>";

  h += '<h3>Draft of the application fields</h3><table class="draft"><thead><tr><th>Field</th><th>Draft</th><th>State</th></tr></thead><tbody>';
  h += pack.draft.map(r => "<tr><td class=\"f\">" + esc(r.field) + "</td><td>" +
    (r.value ? esc(r.value) : '<span style="color:var(--ink-3)">—</span>') +
    (r.gap ? '<div style="font-size:12px;color:var(--ink-3);margin-top:3px">' + esc(r.gap) + "</div>" : "") +
    '</td><td><span class="tag ' + (r.gap ? "gap" : "ok") + '">' + (r.gap ? "open" : "filled") + "</span></td></tr>").join("");
  h += "</tbody></table>";

  if (pack.gaps.length){
    h += '<div class="callout"><b>Called out, not filled in:</b> ' + pack.gaps.map(esc).join("; ") + ".</div>";
  }
  $("pack-body").innerHTML = h;
}

function renderSources(){
  $("sources-list").innerHTML = Object.keys(SOURCES).map(k => {
    const s = SOURCES[k];
    return "<li><b>" + esc(s.label) + "</b><br><span style=\"font-size:12.5px;color:var(--ink-3)\">" + esc(s.kind) +
      '</span><a class="u" href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.url) + "</a></li>";
  }).join("");
}

function diffRules(rules){
  const now = {}; rules.forEach(r => now[r.id] = r.status);
  const changes = [];
  if (prevStatus){
    rules.forEach(r => {
      if (prevStatus[r.id] && prevStatus[r.id] !== r.status){
        changes.push({ title: r.title, from: prevStatus[r.id], to: r.status, why: r.why });
      }
    });
  }
  prevStatus = now;
  return changes;
}

function renderSheet(){
  const el = $("sheet");
  if (!lastChanges.length){ el.hidden = true; return; }
  el.hidden = false;
  $("sheet-title").textContent = lastChanges.length === 1 ? "One determination changed" : lastChanges.length + " determinations changed";
  $("sheet-body").innerHTML = lastChanges.map(c =>
    '<div class="change"><div class="t">' + esc(c.title) + "</div>" +
    '<div class="d"><span class="fromto"><span class="a">' + STATUS_LABEL[c.from] + '</span> → <span class="b">' + STATUS_LABEL[c.to] + "</span></span> " + esc(c.why) + "</div></div>").join("");
}

function render(){
  const out = evaluate(state);
  const changes = diffRules(out.rules);
  lastChanges = changes;
  const changedIds = {}; changes.forEach(c => changedIds[out.rules.find(r => r.title === c.title).id] = c.from);

  $("verdict").innerHTML = '<div class="verdict v-' + out.verdict.tone + '">' +
    '<div class="k">' + esc(out.verdict.kicker) + "</div><h2>" + esc(out.verdict.title) + "</h2><p>" + esc(out.verdict.body) + "</p>" +
    '<p style="margin-top:9px;font-size:12.5px;color:var(--ink-3)">Change any answer above and this whole page re-derives. The strip at the bottom says what changed and why.</p></div>';

  $("rules").innerHTML = out.rules.map(r => ruleCard(r, changedIds[r.id])).join("");
  renderPack(out.pack);
  renderSheet();
  if (changes.length) sheetOpen = true;
}

function commit(fn){
  fn(state);
  renderForm();
  render();
}

function init(){
  renderScenarios();
  renderSources();
  renderForm();
  render();
  lastChanges = [];
  renderSheet();

  $("form").addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "supplyType" || t.name === "marketplace" || t.name === "premises"){
      state[t.name] = t.value;
    } else if (t.id === "homeState"){
      state.homeState = t.value;
      if (state.customerStates.length === 1) state.customerStates = [t.value];
    } else if (t.id === "turnoverUnknown"){
      state.turnoverUnknown = t.checked;
    } else if (t.id === "turnover"){
      const v = parseFloat(t.value);
      state.turnover = isNaN(v) ? 0 : v;
      state.turnoverUnknown = false;
    } else if (t.type === "checkbox" && t.closest("#states")){
      const v = t.value;
      if (t.checked){ if (!state.customerStates.includes(v)) state.customerStates.push(v); }
      else state.customerStates = state.customerStates.filter(x => x !== v);
    } else {
      return;
    }
    renderForm(); render();
  });

  $("form").addEventListener("input", (e) => {
    if (e.target.id === "business"){ state.business = e.target.value; render(); }
  });

  $("form").addEventListener("click", (e) => {
    if (e.target.id === "onlyHome"){
      e.preventDefault();
      state.customerStates = [state.homeState];
      renderForm(); render();
    }
  });

  $("scenarios").addEventListener("click", (e) => {
    const b = e.target.closest("[data-scenario]");
    if (!b) return;
    const sc = SCENARIOS[parseInt(b.dataset.scenario, 10)];
    commit((s) => sc.apply(s));
  });

  $("sheet-close").addEventListener("click", () => { $("sheet").hidden = true; });
}

if (typeof document !== "undefined") init();
