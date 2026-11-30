import { Order, OrderStage, User, AnalyticsSummary, ProductDivisionId, UserRole } from '@/types';
import { PRODUCT_DIVISIONS } from './products';

// Default Demo Users
export const DEMO_USERS: Record<string, User> = {
  customer: {
    id: 'usr-customer-01',
    email: 'customer@digitalheroes.co.in',
    name: 'Alex Mercer',
    company: 'Peak Athletic Club',
    phone: '+44 7700 900123',
    role: 'customer',
    createdAt: '2026-01-15T09:00:00Z',
  },
  admin: {
    id: 'usr-admin-01',
    email: 'admin@digitalheroes.co.in',
    name: 'Sarah Jenkins',
    company: 'Digital Heroes HQ',
    phone: '+44 7700 900999',
    role: 'admin',
    createdAt: '2026-01-01T08:00:00Z',
  },
};

// In-memory / persistent seed orders
let ordersStore: Order[] = [
  {
    id: 'ord-2026-0842',
    orderNumber: 'ORD-2026-0842',
    customerId: 'usr-customer-01',
    customerName: 'Alex Mercer',
    customerEmail: 'customer@digitalheroes.co.in',
    customerCompany: 'Peak Athletic Club',
    stage: 'PROOF',
    subtotal: 185.00,
    taxTotal: 37.00,
    grandTotal: 222.00,
    currency: 'GBP',
    paymentStatus: 'paid',
    paymentMethod: 'Stripe Card (Simulated)',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    notes: 'Urgent weekend ultra-marathon event. Variable athlete names and wave start times.',
    proof: {
      id: 'prf-842',
      orderId: 'ord-2026-0842',
      currentVersion: 1,
      status: 'pending_approval',
      approvalGateUnlocked: false, // LOCKED until customer signs off!
      versions: [
        {
          version: 1,
          proofPreviewUrl: '/proofs/ORD-2026-0842_v1_proof.png',
          generatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
          canvasSnapshot: PRODUCT_DIVISIONS['race-numbers'].defaultTemplate,
          notes: 'Initial automated proof generated with bleed and trim guidelines.',
        },
      ],
      history: [
        {
          id: 'log-1',
          version: 1,
          action: 'requested_change',
          actorName: 'System Engine',
          actorEmail: 'production@digitalheroes.co.in',
          actorRole: 'admin',
          notes: 'Proof v1 generated and queued for customer review.',
          timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        },
      ],
      changeRequests: [],
    },
    items: [
      {
        id: 'itm-842-1',
        divisionId: 'race-numbers',
        productName: 'Race & Event Numbers',
        dimensions: {
          widthMm: 210,
          heightMm: 148,
          orientation: 'landscape',
        },
        materialId: 'dupont-tyvek-55g',
        materialName: 'DuPont™ Tyvek® 55gsm',
        finishOption: 'Standard Corner Holes (4x)',
        quantity: 250,
        unitPrice: 0.74,
        lineTotal: 185.00,
        artworkType: 'designer_canvas',
        canvasData: PRODUCT_DIVISIONS['race-numbers'].defaultTemplate,
        hasVariableDataCsv: true,
        csvFilename: 'marathon_runners_wave1.csv',
        csvDataRows: [
          { rowId: 1, data: { bib_number: '101', athlete_name: 'Marcus Vance', category: 'Male 40-49', emergency_contact: '+44 7911 123456' } },
          { rowId: 2, data: { bib_number: '102', athlete_name: 'Elena Rostova', category: 'Female Elite', emergency_contact: '+44 7911 234567' } },
          { rowId: 3, data: { bib_number: '103', athlete_name: 'David Chen', category: 'Male Open', emergency_contact: '+44 7911 345678' } },
        ],
        productionFiles: {
          outputDirectoryName: 'ORD-2026-0842_RaceNumbers_2026-11-28_Output',
          printReadyPdfUrl: '/api/production/file?orderId=ord-2026-0842&type=pdf',
          printReadyPngUrl: '/api/production/file?orderId=ord-2026-0842&type=png',
          mergedCsvZipUrl: '/api/production/file?orderId=ord-2026-0842&type=csv_zip',
          generatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        },
      },
    ],
  },
  {
    id: 'ord-2026-0799',
    orderNumber: 'ORD-2026-0799',
    customerId: 'usr-customer-01',
    customerName: 'Alex Mercer',
    customerEmail: 'customer@digitalheroes.co.in',
    customerCompany: 'Peak Athletic Club',
    stage: 'PRODUCTION',
    subtotal: 195.00,
    taxTotal: 39.00,
    grandTotal: 234.00,
    currency: 'GBP',
    paymentStatus: 'paid',
    paymentMethod: 'Stripe Card (Simulated)',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    proof: {
      id: 'prf-799',
      orderId: 'ord-2026-0799',
      currentVersion: 2,
      status: 'approved',
      approvalGateUnlocked: true, // UNLOCKED on production floor!
      versions: [
        {
          version: 1,
          proofPreviewUrl: '/proofs/ORD-2026-0799_v1_proof.png',
          generatedAt: new Date(Date.now() - 3600000 * 40).toISOString(),
          canvasSnapshot: PRODUCT_DIVISIONS['mtb-boards'].defaultTemplate,
          notes: 'Version 1 requested shift in sponsor logo.',
        },
        {
          version: 2,
          proofPreviewUrl: '/proofs/ORD-2026-0799_v2_proof.png',
          generatedAt: new Date(Date.now() - 3600000 * 20).toISOString(),
          canvasSnapshot: PRODUCT_DIVISIONS['mtb-boards'].defaultTemplate,
          notes: 'Version 2 approved by client.',
        },
      ],
      history: [
        {
          id: 'log-799-1',
          version: 1,
          action: 'requested_change',
          actorName: 'Alex Mercer',
          actorEmail: 'customer@digitalheroes.co.in',
          actorRole: 'customer',
          notes: 'Please shift sponsor header down 2mm.',
          timestamp: new Date(Date.now() - 3600000 * 30).toISOString(),
        },
        {
          id: 'log-799-2',
          version: 2,
          action: 'approved',
          actorName: 'Alex Mercer',
          actorEmail: 'customer@digitalheroes.co.in',
          actorRole: 'customer',
          notes: 'Signed off and approved for production.',
          timestamp: new Date(Date.now() - 3600000 * 18).toISOString(),
        },
      ],
      changeRequests: [],
    },
    items: [
      {
        id: 'itm-799-1',
        divisionId: 'mtb-boards',
        productName: 'MTB Number Boards',
        dimensions: {
          widthMm: 180,
          heightMm: 140,
          orientation: 'landscape',
        },
        materialId: 'polyplate-08mm',
        materialName: 'Flexible Polypropylene (0.8mm)',
        finishOption: 'Matte Armor Overlaminate',
        quantity: 100,
        unitPrice: 1.95,
        lineTotal: 195.00,
        artworkType: 'designer_canvas',
        canvasData: PRODUCT_DIVISIONS['mtb-boards'].defaultTemplate,
        hasVariableDataCsv: true,
        csvFilename: 'downhill_riders.csv',
        productionFiles: {
          outputDirectoryName: 'ORD-2026-0799_MTBBoards_2026-11-27_Output',
          printReadyPdfUrl: '/api/production/file?orderId=ord-2026-0799&type=pdf',
          printReadyPngUrl: '/api/production/file?orderId=ord-2026-0799&type=png',
          mergedCsvZipUrl: '/api/production/file?orderId=ord-2026-0799&type=csv_zip',
          generatedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
        },
      },
    ],
  },
  {
    id: 'ord-2026-0750',
    orderNumber: 'ORD-2026-0750',
    customerId: 'usr-customer-01',
    customerName: 'Alex Mercer',
    customerEmail: 'customer@digitalheroes.co.in',
    customerCompany: 'Peak Athletic Club',
    stage: 'COMPLETED',
    subtotal: 145.00,
    taxTotal: 29.00,
    grandTotal: 174.00,
    currency: 'GBP',
    paymentStatus: 'paid',
    paymentMethod: 'Stripe Card (Simulated)',
    createdAt: new Date(Date.now() - 3600000 * 120).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    proof: {
      id: 'prf-750',
      orderId: 'ord-2026-0750',
      currentVersion: 1,
      status: 'approved',
      approvalGateUnlocked: true,
      versions: [
        {
          version: 1,
          proofPreviewUrl: '/proofs/ORD-2026-0750_v1_proof.png',
          generatedAt: new Date(Date.now() - 3600000 * 115).toISOString(),
          canvasSnapshot: PRODUCT_DIVISIONS['stamps'].defaultTemplate,
        },
      ],
      history: [
        {
          id: 'log-750-1',
          version: 1,
          action: 'approved',
          actorName: 'Alex Mercer',
          actorEmail: 'customer@digitalheroes.co.in',
          actorRole: 'customer',
          notes: 'Stamp approved immediately.',
          timestamp: new Date(Date.now() - 3600000 * 110).toISOString(),
        },
      ],
      changeRequests: [],
    },
    items: [
      {
        id: 'itm-750-1',
        divisionId: 'stamps',
        productName: 'Custom Rubber Stamps',
        dimensions: {
          widthMm: 60,
          heightMm: 40,
          orientation: 'landscape',
        },
        materialId: 'self-inking-black',
        materialName: 'Trodat® Heavy Self-Inking (Black Ink)',
        quantity: 10,
        unitPrice: 14.50,
        lineTotal: 145.00,
        artworkType: 'designer_canvas',
        canvasData: PRODUCT_DIVISIONS['stamps'].defaultTemplate,
        hasVariableDataCsv: false,
        productionFiles: {
          outputDirectoryName: 'ORD-2026-0750_Stamps_2026-11-24_Output',
          printReadyPdfUrl: '/api/production/file?orderId=ord-2026-0750&type=pdf',
          printReadyPngUrl: '/api/production/file?orderId=ord-2026-0750&type=png',
          generatedAt: new Date(Date.now() - 3600000 * 105).toISOString(),
        },
      },
    ],
  },
  {
    id: 'ord-2026-0680',
    orderNumber: 'ORD-2026-0680',
    customerId: 'usr-customer-02',
    customerName: 'Claire Redfield',
    customerEmail: 'claire@biohazard.org',
    customerCompany: 'TerraSave Org',
    stage: 'ARTWORK',
    subtotal: 120.00,
    taxTotal: 24.00,
    grandTotal: 144.00,
    currency: 'GBP',
    paymentStatus: 'paid',
    paymentMethod: 'Stripe Card',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    proof: {
      id: 'prf-680',
      orderId: 'ord-2026-0680',
      currentVersion: 1,
      status: 'pending_approval',
      approvalGateUnlocked: false,
      versions: [],
      history: [],
      changeRequests: [],
    },
    items: [
      {
        id: 'itm-680-1',
        divisionId: 'labels-stickers',
        productName: 'Labels & Stickers',
        dimensions: { widthMm: 80, heightMm: 80, orientation: 'landscape' },
        materialId: 'holographic-vinyl',
        materialName: 'Rainbow Holographic Foil',
        quantity: 500,
        unitPrice: 0.24,
        lineTotal: 120.00,
        artworkType: 'uploaded_file',
        uploadedFileName: 'terrasave_emblem_vector.svg',
        hasVariableDataCsv: false,
      },
    ],
  },
  {
    id: 'ord-2026-0640',
    orderNumber: 'ORD-2026-0640',
    customerId: 'usr-customer-03',
    customerName: 'Gordon Freeman',
    customerEmail: 'gordon@blackmesa.gov',
    customerCompany: 'Black Mesa Research',
    stage: 'QUOTE',
    subtotal: 440.00,
    taxTotal: 88.00,
    grandTotal: 528.00,
    currency: 'GBP',
    paymentStatus: 'quote_only',
    paymentMethod: 'Purchase Order',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    proof: {
      id: 'prf-640',
      orderId: 'ord-2026-0640',
      currentVersion: 1,
      status: 'pending_approval',
      approvalGateUnlocked: false,
      versions: [],
      history: [],
      changeRequests: [],
    },
    items: [
      {
        id: 'itm-640-1',
        divisionId: 'trophies',
        productName: 'Trophies & Awards',
        dimensions: { widthMm: 150, heightMm: 200, orientation: 'portrait' },
        materialId: 'acrylic-10mm-beveled',
        materialName: 'Cast Optic Acrylic (10mm Beveled)',
        quantity: 20,
        unitPrice: 22.00,
        lineTotal: 440.00,
        artworkType: 'designer_canvas',
        canvasData: PRODUCT_DIVISIONS['trophies'].defaultTemplate,
        hasVariableDataCsv: true,
      },
    ],
  },
];

export const DataStore = {
  getOrders(customerId?: string, options?: { search?: string; stage?: OrderStage; division?: ProductDivisionId; customerEmail?: string }): Order[] {
    let list = [...ordersStore];

    if (customerId) {
      list = list.filter(o => o.customerId === customerId);
    }

    if (options?.customerEmail) {
      list = list.filter(o => o.customerEmail.toLowerCase() === options.customerEmail?.toLowerCase());
    }

    if (options?.stage) {
      list = list.filter(o => o.stage === options.stage);
    }

    if (options?.division) {
      list = list.filter(o => o.items.some(i => i.divisionId === options.division));
    }

    if (options?.search) {
      const q = options.search.toLowerCase();
      list = list.filter(o => 
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        (o.customerCompany && o.customerCompany.toLowerCase().includes(q))
      );
    }

    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getOrderById(id: string): Order | undefined {
    return ordersStore.find(o => o.id === id || o.orderNumber === id);
  },

  createOrder(orderData: Partial<Order>): Order {
    const nextSeq = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `ORD-2026-${nextSeq}`;
    const id = `ord-${orderNumber.toLowerCase()}`;
    const now = new Date().toISOString();

    const divisionId = orderData.items?.[0]?.divisionId || 'labels-stickers';
    const division = PRODUCT_DIVISIONS[divisionId];

    const newProof = {
      id: `prf-${nextSeq}`,
      orderId: id,
      currentVersion: 1,
      status: 'pending_approval' as const,
      approvalGateUnlocked: false,
      versions: [
        {
          version: 1,
          proofPreviewUrl: `/proofs/${orderNumber}_v1_proof.png`,
          generatedAt: now,
          canvasSnapshot: orderData.items?.[0]?.canvasData || division.defaultTemplate,
          notes: 'Automated initial proof generated with standard bleeds and crop marks.',
        },
      ],
      history: [
        {
          id: `log-${Date.now()}`,
          version: 1,
          action: 'requested_change' as const,
          actorName: 'System Engine',
          actorEmail: 'production@digitalheroes.co.in',
          actorRole: 'admin' as UserRole,
          notes: 'Proof v1 created and queued for customer review.',
          timestamp: now,
        },
      ],
      changeRequests: [],
    };

    const newOrder: Order = {
      id,
      orderNumber,
      customerId: orderData.customerId || 'usr-customer-01',
      customerName: orderData.customerName || 'Alex Mercer',
      customerEmail: orderData.customerEmail || 'customer@digitalheroes.co.in',
      customerCompany: orderData.customerCompany || 'Peak Athletic Club',
      stage: 'ORDER',
      subtotal: orderData.subtotal || 0,
      taxTotal: orderData.taxTotal || 0,
      grandTotal: orderData.grandTotal || 0,
      currency: orderData.currency || 'GBP',
      paymentStatus: 'paid',
      paymentMethod: orderData.paymentMethod || 'Stripe Card (Simulated)',
      createdAt: now,
      updatedAt: now,
      notes: orderData.notes,
      proof: newProof,
      items: (orderData.items || []).map((item, idx) => {
        const prodDir = `${orderNumber}_${division.name.replace(/[^a-zA-Z0-9]/g, '')}_${now.split('T')[0]}_Output`;
        return {
          ...item,
          id: `itm-${nextSeq}-${idx + 1}`,
          productionFiles: {
            outputDirectoryName: prodDir,
            printReadyPdfUrl: `/api/production/file?orderId=${id}&type=pdf`,
            printReadyPngUrl: `/api/production/file?orderId=${id}&type=png`,
            mergedCsvZipUrl: item.hasVariableDataCsv ? `/api/production/file?orderId=${id}&type=csv_zip` : undefined,
            generatedAt: now,
          },
        };
      }),
    };

    ordersStore.unshift(newOrder);
    return newOrder;
  },

  updateOrderStage(orderId: string, stage: OrderStage, notes?: string): Order | undefined {
    const order = ordersStore.find(o => o.id === orderId);
    if (!order) return undefined;

    order.stage = stage;
    order.updatedAt = new Date().toISOString();
    if (notes) {
      order.notes = order.notes ? `${order.notes}\n[${new Date().toLocaleDateString()}]: ${notes}` : notes;
    }
    return order;
  },

  approveProof(orderId: string, actor: { name: string; email: string; role: UserRole }, notes?: string): Order | undefined {
    const order = ordersStore.find(o => o.id === orderId);
    if (!order) return undefined;

    order.proof.status = 'approved';
    order.proof.approvalGateUnlocked = true; // UNLOCK production files!
    
    // Automatically advance stage from PROOF to PRODUCTION if currently in PROOF
    if (order.stage === 'PROOF' || order.stage === 'ORDER' || order.stage === 'ARTWORK') {
      order.stage = 'PRODUCTION';
    }

    const log = {
      id: `log-${Date.now()}`,
      version: order.proof.currentVersion,
      action: 'approved' as const,
      actorName: actor.name,
      actorEmail: actor.email,
      actorRole: actor.role,
      notes: notes || 'Customer approved final digital proof. Production files unlocked.',
      timestamp: new Date().toISOString(),
    };

    order.proof.history.push(log);
    order.updatedAt = new Date().toISOString();
    return order;
  },

  requestProofRevision(orderId: string, customerNotes: string, requestedBy: string): Order | undefined {
    const order = ordersStore.find(o => o.id === orderId);
    if (!order) return undefined;

    const nextVersion = order.proof.currentVersion + 1;
    order.proof.status = 'revision_requested';
    order.proof.approvalGateUnlocked = false; // Relocked
    order.proof.currentVersion = nextVersion;

    // Record change request
    order.proof.changeRequests.push({
      id: `cr-${Date.now()}`,
      versionTarget: nextVersion,
      requestedBy,
      customerNotes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    // Create new revision in proof versions
    const divisionId = order.items[0]?.divisionId || 'labels-stickers';
    order.proof.versions.push({
      version: nextVersion,
      proofPreviewUrl: `/proofs/${order.orderNumber}_v${nextVersion}_proof.png`,
      generatedAt: new Date().toISOString(),
      canvasSnapshot: order.items[0]?.canvasData || PRODUCT_DIVISIONS[divisionId].defaultTemplate,
      notes: `Revision v${nextVersion} created in response to change request: "${customerNotes}"`,
    });

    // Add log
    order.proof.history.push({
      id: `log-${Date.now()}`,
      version: nextVersion,
      action: 'requested_change',
      actorName: requestedBy,
      actorEmail: order.customerEmail,
      actorRole: 'customer',
      notes: customerNotes,
      timestamp: new Date().toISOString(),
    });

    order.updatedAt = new Date().toISOString();
    return order;
  },

  reorder(orderId: string): Order | undefined {
    const original = ordersStore.find(o => o.id === orderId);
    if (!original) return undefined;

    const nextSeq = Math.floor(1000 + Math.random() * 9000);
    const newOrderNumber = `ORD-2026-${nextSeq}`;
    const newId = `ord-${newOrderNumber.toLowerCase()}`;
    const now = new Date().toISOString();

    const clonedItems = original.items.map((item, idx) => {
      const prodDir = `${newOrderNumber}_${item.productName.replace(/[^a-zA-Z0-9]/g, '')}_${now.split('T')[0]}_Output`;
      return {
        ...item,
        id: `itm-${nextSeq}-${idx + 1}`,
        productionFiles: {
          outputDirectoryName: prodDir,
          printReadyPdfUrl: `/api/production/file?orderId=${newId}&type=pdf`,
          printReadyPngUrl: `/api/production/file?orderId=${newId}&type=png`,
          mergedCsvZipUrl: item.hasVariableDataCsv ? `/api/production/file?orderId=${newId}&type=csv_zip` : undefined,
          generatedAt: now,
        },
      };
    });

    const newOrder: Order = {
      ...original,
      id: newId,
      orderNumber: newOrderNumber,
      stage: 'ORDER',
      createdAt: now,
      updatedAt: now,
      items: clonedItems,
      notes: `Re-order placed in 1-click from past job ${original.orderNumber}. Saved artwork retained.`,
      proof: {
        id: `prf-${nextSeq}`,
        orderId: newId,
        currentVersion: 1,
        status: 'pending_approval',
        approvalGateUnlocked: false,
        versions: [
          {
            version: 1,
            proofPreviewUrl: `/proofs/${newOrderNumber}_v1_proof.png`,
            generatedAt: now,
            canvasSnapshot: original.items[0]?.canvasData || PRODUCT_DIVISIONS[original.items[0]?.divisionId || 'labels-stickers'].defaultTemplate,
            notes: `Fast re-order proof cloned from approved master of ${original.orderNumber}.`,
          },
        ],
        history: [
          {
            id: `log-${Date.now()}`,
            version: 1,
            action: 'requested_change',
            actorName: original.customerName,
            actorEmail: original.customerEmail,
            actorRole: 'customer',
            notes: `1-Click Reorder initiated from ${original.orderNumber}.`,
            timestamp: now,
          },
        ],
        changeRequests: [],
      },
    };

    ordersStore.unshift(newOrder);
    return newOrder;
  },

  getAnalytics(): AnalyticsSummary {
    const totalOrders = ordersStore.length;
    const totalRevenue = ordersStore.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.grandTotal : 0), 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const completedJobsCount = ordersStore.filter(o => o.stage === 'COMPLETED').length;
    const activePipelineJobsCount = ordersStore.filter(o => o.stage !== 'COMPLETED').length;

    const stageBreakdown: Record<OrderStage, number> = {
      QUOTE: 0,
      ORDER: 0,
      ARTWORK: 0,
      PROOF: 0,
      PRODUCTION: 0,
      COMPLETED: 0,
    };

    const divisionThroughput: Record<ProductDivisionId, { count: number; revenue: number; name: string }> = {
      'labels-stickers': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['labels-stickers'].name },
      'race-numbers': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['race-numbers'].name },
      'mtb-boards': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['mtb-boards'].name },
      'stamps': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['stamps'].name },
      'trophies': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['trophies'].name },
      'laser-cut': { count: 0, revenue: 0, name: PRODUCT_DIVISIONS['laser-cut'].name },
    };

    for (const ord of ordersStore) {
      if (stageBreakdown[ord.stage] !== undefined) {
        stageBreakdown[ord.stage]++;
      }
      for (const item of ord.items) {
        if (divisionThroughput[item.divisionId]) {
          divisionThroughput[item.divisionId].count += item.quantity;
          divisionThroughput[item.divisionId].revenue += item.lineTotal;
        }
      }
    }

    return {
      totalOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      averageOrderValue: Number(averageOrderValue.toFixed(2)),
      completedJobsCount,
      activePipelineJobsCount,
      divisionThroughput,
      stageBreakdown,
    };
  },
};
