export type UserRole = 'visitor' | 'customer' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  company?: string;
  phone?: string;
  role: UserRole;
  createdAt: string;
}

export type ProductDivisionId = 
  | 'labels-stickers'
  | 'race-numbers'
  | 'mtb-boards'
  | 'stamps'
  | 'trophies'
  | 'laser-cut';

export interface MaterialOption {
  id: string;
  name: string;
  description: string;
  rateMultiplier: number; // cost per mm² or base multiplier
  finishOptions?: string[];
  thickness?: string;
}

export interface ProductDimensionLimit {
  minWidthMm: number;
  maxWidthMm: number;
  minHeightMm: number;
  maxHeightMm: number;
  defaultWidthMm: number;
  defaultHeightMm: number;
  unit: 'mm' | 'in';
}

export interface VolumeDiscountTier {
  minQuantity: number;
  discountPercentage: number; // e.g. 10 for 10%
}

export interface ProductDivision {
  id: ProductDivisionId;
  name: string;
  tagline: string;
  description: string;
  iconName: string;
  accentColor: string;
  badge: string;
  dimensions: ProductDimensionLimit;
  allowedMaterials: MaterialOption[];
  volumeDiscounts: VolumeDiscountTier[];
  bleedMm: number; // typically 3mm
  safeZoneMm: number; // typically 3mm inside trim
  dpi: number; // 300 DPI
  supportsVariableDataCsv: boolean;
  xeroAccountCode: string;
  sampleGalleryImages: {
    title: string;
    description: string;
    url: string;
  }[];
  defaultTemplate: DesignerCanvas;
}

export interface DesignerElement {
  id: string;
  type: 'text' | 'image' | 'placeholder' | 'barcode' | 'shape';
  xMm: number; // relative to trim box top-left in mm
  yMm: number;
  widthMm: number;
  heightMm: number;
  rotationDeg: number;
  
  // Text specific
  text?: string;
  fontFamily?: string;
  fontSizePt?: number;
  fontWeight?: 'normal' | 'bold' | '600';
  textAlign?: 'left' | 'center' | 'right';
  textColor?: string;
  letterSpacing?: number;
  shrinkToFit?: boolean; // PRD requirement: per-placeholder fitting rules
  minFontSizePt?: number;
  maxFontSizePt?: number;

  // Variable Data CSV placeholder mapping
  csvColumnKey?: string; // e.g. "bib_number", "athlete_name", "category"

  // Image specific
  imageUrl?: string;
  imageFit?: 'contain' | 'cover';

  // Shape specific
  shapeType?: 'rectangle' | 'circle' | 'cutout-hole' | 'cut-line' | 'engrave-fill';
  fillColor?: string;
  strokeColor?: string;
  strokeWidthMm?: number;
}

export interface DesignerCanvas {
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  safeZoneMm: number;
  orientation: 'landscape' | 'portrait';
  elements: DesignerElement[];
  backgroundColor?: string;
  backgroundPattern?: 'none' | 'bib-grid' | 'wood-grain' | 'acrylic-frost';
}

export interface PriceCalculation {
  widthMm: number;
  heightMm: number;
  quantity: number;
  materialId: string;
  finishOption?: string;
  unitBasePrice: number;
  unitDiscountedPrice: number;
  discountPercentage: number;
  subtotal: number;
  taxVatRate: number; // 0.20 (20%)
  taxVatAmount: number;
  totalWithTax: number;
  xeroLineItem: {
    itemCode: string;
    description: string;
    quantity: number;
    unitAmount: number;
    accountCode: string;
    taxType: string;
    discountRate: number;
  };
}

export type OrderStage = 
  | 'QUOTE'
  | 'ORDER'
  | 'ARTWORK'
  | 'PROOF'
  | 'PRODUCTION'
  | 'COMPLETED';

export interface ProofApprovalLog {
  id: string;
  version: number;
  action: 'approved' | 'rejected' | 'requested_change';
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  notes?: string;
  timestamp: string;
}

export interface ChangeRequest {
  id: string;
  versionTarget: number;
  requestedBy: string;
  customerNotes: string;
  status: 'pending' | 'resolved';
  createdAt: string;
}

export interface ProofRecord {
  id: string;
  orderId: string;
  currentVersion: number;
  status: 'pending_approval' | 'approved' | 'revision_requested';
  approvalGateUnlocked: boolean; // Production files unlock ONLY once proof is approved!
  versions: {
    version: number;
    proofPreviewUrl: string;
    generatedAt: string;
    canvasSnapshot: DesignerCanvas;
    notes?: string;
  }[];
  history: ProofApprovalLog[];
  changeRequests: ChangeRequest[];
}

export interface CsvVariableDataRow {
  rowId: number;
  data: Record<string, string>;
  outputFileName?: string;
}

export interface OrderItem {
  id: string;
  divisionId: ProductDivisionId;
  productName: string;
  dimensions: {
    widthMm: number;
    heightMm: number;
    orientation: 'landscape' | 'portrait';
  };
  materialId: string;
  materialName: string;
  finishOption?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  
  // Customization & Artwork
  artworkType: 'designer_canvas' | 'uploaded_file';
  canvasData?: DesignerCanvas;
  uploadedFileUrl?: string;
  uploadedFileName?: string;

  // Variable data
  hasVariableDataCsv: boolean;
  csvDataRows?: CsvVariableDataRow[];
  csvFilename?: string;

  // Production files (locked until proof approval)
  productionFiles?: {
    printReadyPdfUrl?: string;
    printReadyPngUrl?: string;
    mergedCsvZipUrl?: string;
    outputDirectoryName: string; // OrderID_ProductType_Date_Output
    generatedAt?: string;
  };
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. ORD-2026-0842
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerCompany?: string;
  stage: OrderStage;
  items: OrderItem[];
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  currency: string;
  paymentStatus: 'paid' | 'pending' | 'quote_only';
  paymentMethod: string;
  proof: ProofRecord;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  isArchived?: boolean;
}

export interface AnalyticsSummary {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  completedJobsCount: number;
  activePipelineJobsCount: number;
  divisionThroughput: Record<ProductDivisionId, {
    count: number;
    revenue: number;
    name: string;
  }>;
  stageBreakdown: Record<OrderStage, number>;
}
