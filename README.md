# Digital Heroes — Web-to-Print Platform (Level 2)
### Multi-Division Custom Print Platform with Production Pipeline & Variable Data Engine

> **Edition:** 2026 V1.0  
> **Brief:** Full-Stack Selection Assignment — Six Print Divisions, One Owned Platform.  
> **Tech Stack:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, PDF-Lib (300 DPI Vector PDF), JSZip, Supabase / PostgreSQL.

---

## 🚀 Live Demo & Repository Quick Links

- **Local Development Server:** `http://localhost:3000`
- **Customer Portal:** `/dashboard`
- **Admin Production Console:** `/admin`
- **Dynamic Configuration & Designer:** `/configure/[division]` (e.g., `/configure/race-numbers`)
- **Instant Price Calculator Surface:** `/#calculator`
- **Live Print Work Gallery:** `/#gallery`

---

## 👥 Evaluator Test Credentials & Fast Role Switcher

The platform provides a **1-click Evaluator Switcher** in the top navigation bar and on the `/auth` page so that reviewers can switch between roles instantly without typing:

| Role | Email | Company / Title | Default Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Registered Customer** | `customer@digitalheroes.co.in` | Alex Mercer (Peak Athletic Club) | `Customer123!` | Configure products, in-browser design, variable data merge, review active proofs, approve proofs / request changes, 1-click reorder, Xero tax invoices |
| **Production Admin** | `admin@digitalheroes.co.in` | Sarah Jenkins (Head of Production) | `Admin123!` | Internal pipeline Kanban, advance order stages, download 300 DPI high-res PDFs and CSV batch ZIPs, unlock status indicators, production throughput reports |
| **Public Visitor** | N/A (Guest) | Public Visitor | N/A | Browse 6 divisions, inspect live work gallery, use instant price calculator, initiate custom order |

*Note: In accordance with Section 10 of the PRD, customers never see production files or other customers' data. The customer and admin views are strictly separated by role.*

---

## 🏭 The Six Print Divisions (§ 04)

1. **Labels & Stickers (`labels-stickers`):**
   - Waterproof white vinyl (100µm), ultra-clear transparent film, rainbow holographic foil, industrial silver poly.
   - Dynamic width & height (25mm to 500mm), contour cut bleeds (+3mm).
2. **Race & Event Numbers (`race-numbers`):**
   - DuPont™ Tyvek® 55gsm & 75gsm tear-proof, Polyart® synthetic.
   - **CSV Variable-Data Merge:** merges runner bib numbers, athlete names, categories, emergency contact numbers, and barcodes automatically per row.
3. **MTB Number Boards (`mtb-boards`):**
   - 0.8mm Flexible Polypropylene & 1.2mm Heavy-duty ABS.
   - Handlebar contour with pre-positioned zip-tie cutout indicators.
4. **Custom Rubber Stamps (`stamps`):**
   - Trodat® heavy self-inking bodies & heirloom beech wood handles.
   - Micro-engraved impression dies for signatures, corporate seals, and approval stamps.
5. **Trophies & Awards (`trophies`):**
   - 10mm bevel-cut crystal acrylic & solid American black walnut plaques.
   - Raster frosted laser engraving with recipient placeholders.
6. **Laser-Cut Work (`laser-cut`):**
   - Baltic birch plywood (3mm) & dual-tone signage acrylic.
   - Standard red vector cut lines (0.2mm kerf) vs deep raster engraving.

---

## 🎯 PRD Testing Checklist Verification

| PRD Section | Requirement | Verification in Codebase |
| :--- | :--- | :--- |
| **§ 03 / 09** | **Signup & Login** | `/auth` page with customer registration, email login, and 1-click evaluator switcher. |
| **§ 04 / 05** | **Product Configuration & Live Pricing** | Parameter-driven sizing (width/height mm), material multipliers, live VAT calculation, and Xero line items in `src/lib/pricing.ts` and `src/components/InstantCalculator.tsx`. |
| **§ 05** | **Volume-Discount Calculation** | Automatic volume discount tiers (e.g. 50+ 8%, 100+ 18%, 250+ 28%, 500+ 38%, 1000+ 50%) applied automatically from defined quantity floors. |
| **§ 06** | **Designer — Print-Area Constraints** | In-browser canvas (`src/components/Designer.tsx`) enforcing printable boundaries (+3mm bleed, red trim line, green safe zone) with element coordinate clamping. |
| **§ 06 / 07** | **Per-Placeholder Fitting Rules** | Shrink-to-fit typography dynamically downscaling font size to ensure variable text never overflows bounding areas. |
| **§ 07** | **Print-File & CSV Merge Output** | Server-side 300 DPI vector PDF engine (`src/lib/pdf-engine.ts`) with bleed, crop marks, and multi-file CSV ZIP merging. Predictable naming: `OrderID_ProductType_Date_Output`. |
| **§ 08** | **Proof Versioning & Approval Gate** | Versioned proofs (`v1`, `v2`...), audit log with timestamp/actor, customer change request submission, and strict **Approval Gate** that locks production downloads until proof sign-off. |
| **§ 09 / 10** | **Reorder Flow** | 1-Click Reorder in Customer Portal (`/dashboard`) re-ordering saved master artwork into a new job without redesigning. |
| **§ 11** | **Admin Pipeline & File Download** | Internal Kanban pipeline (`QUOTE -> ORDER -> ARTWORK -> PROOF -> PRODUCTION -> COMPLETED`), unlocked/locked status badges, stage advancement modal, and production PDF/ZIP downloads (`/admin`). |
| **§ 11** | **Reports & Analytics** | Real-time calculation of gross revenue, active jobs, completed jobs, and division throughput. |
| **§ 12** | **Boutique-Industrial UI/UX** | Mobile-first dark slate palette (`#090d14`), warm terracotta accent (`#d2694b`), equal-weight hub tiles, live calculator, and real work gallery. |
| **§ 15** | **Documented Database Schema** | Comprehensive PostgreSQL / Supabase schema in `src/lib/schema.sql` with tables, enums, indexes, and RLS policies. |

---

## 🗄️ Database Architecture & Schema

The documented database schema is located at [`src/lib/schema.sql`](./src/lib/schema.sql).

### Key Entities:
1. `profiles`: User accounts with roles (`customer`, `admin`, `visitor`).
2. `orders`: High-level order details, stage enum, financial breakdown, Xero export references.
3. `order_items`: Parameter-driven product items (width, height, substrate, finish, canvas JSON, CSV variable rows).
4. `proof_records`: Approval gate tracking (`approval_gate_unlocked: boolean`).
5. `proof_versions`: Historical snapshots (`v1`, `v2`...) with preview URLs and designer canvas states.
6. `proof_approval_logs`: Immutable audit trail of approvals, rejections, actors, and notes.
7. `change_requests`: Customer notes requesting prepress alterations before sign-off.
8. `production_files`: High-res PDF, PNG, and ZIP artifacts with predictable directory naming.

---

## 💼 Xero-Ready Accounting Data Shape (§ 05)

Every order and item captures a clean accounting payload:
```json
{
  "itemCode": "RACE-NUMBERS-DUPONT-T",
  "description": "Race & Event Numbers - 210x148mm (DuPont™ Tyvek® 55gsm) [Standard Corner Holes (4x)]",
  "quantity": 250,
  "unitAmount": 0.74,
  "accountCode": "201-RACEBIBS",
  "taxType": "OUTPUT2",
  "discountRate": 25.0
}
```

---

## 📦 How to Run Locally

```bash
# 1. Install dependencies
pnpm install

# 2. Run Next.js development server
pnpm dev

# 3. Open in browser
# http://localhost:3000
```

To run a production build:
```bash
pnpm build
pnpm start
```

---

## ☁️ Deployment Instructions

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for full instructions on deploying to **new Vercel and Supabase accounts** as required by the PRD.
