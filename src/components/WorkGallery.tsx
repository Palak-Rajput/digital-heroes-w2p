'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PRODUCT_DIVISIONS } from '@/lib/products';
import { ProductDivisionId } from '@/types';
import { Sparkles, Eye, ArrowRight, Tag, Layers, CheckCircle } from 'lucide-react';

interface GalleryItem {
  id: string;
  divisionId: ProductDivisionId;
  title: string;
  client: string;
  specs: string;
  material: string;
  image: string;
  tags: string[];
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    divisionId: 'race-numbers',
    title: 'Highland Ultra Marathon Bibs',
    client: 'Scottish Athletics',
    specs: '210 x 148 mm (A5) • CSV Variable Data Merged',
    material: 'DuPont™ Tyvek® 55gsm Waterproof Substrate',
    image: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800&auto=format&fit=crop&q=80',
    tags: ['Tyvek', 'Variable Data', 'Waterproof', 'Barcode'],
  },
  {
    id: 'gal-2',
    divisionId: 'labels-stickers',
    title: 'Precision Die-Cut Moto Vinyls',
    client: 'Apex Racing Team',
    specs: '75 x 75 mm • Custom Contour Bleed',
    material: 'White Vinyl (100µm) with Gloss UV Overlaminate',
    image: 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?w=800&auto=format&fit=crop&q=80',
    tags: ['Die-cut', 'UV Laminate', 'Outdoor Proof'],
  },
  {
    id: 'gal-3',
    divisionId: 'mtb-boards',
    title: 'Downhill World Series Handlebar Plate',
    client: 'RedRock MTB Series',
    specs: '180 x 140 mm • Pre-cut Zip Tie Slots',
    material: 'Flexible Polypropylene (0.8mm Impact Resistant)',
    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&auto=format&fit=crop&q=80',
    tags: ['Shatterproof', 'Mud Release', 'Cable Slot'],
  },
  {
    id: 'gal-4',
    divisionId: 'stamps',
    title: 'Architectural Studio Sign-off Die',
    client: 'Foster & Grey Architects',
    specs: '60 x 40 mm • Micro-engraved Impression Pad',
    material: 'Trodat® Heavy Self-Inking Body with Vulcanized Die',
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&auto=format&fit=crop&q=80',
    tags: ['Precision Die', 'Self-Inking', 'Archival Black'],
  },
  {
    id: 'gal-5',
    divisionId: 'trophies',
    title: 'Clean Energy Innovation Trophy',
    client: 'GreenTech Global Summit',
    specs: '150 x 200 mm • Beveled Crystal Edge',
    material: '10mm Cast Optic Acrylic with Raster Frosted Insignia',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=800&auto=format&fit=crop&q=80',
    tags: ['Diamond Cut', 'Raster Frosted', '10mm Acrylic'],
  },
  {
    id: 'gal-6',
    divisionId: 'laser-cut',
    title: 'Birch Vector Signage & Coasters',
    client: 'Nordic Roasters Co.',
    specs: '200 x 150 mm • 0.2mm Laser Cut Kerf',
    material: 'Baltic Birch Plywood (3mm B/BB Grade)',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80',
    tags: ['Laser Cut', 'Vector Kerf', 'Deep Engrave'],
  },
];

export default function WorkGallery() {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [activeModalItem, setActiveModalItem] = useState<GalleryItem | null>(null);

  const filteredItems = selectedFilter === 'all'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter(item => item.divisionId === selectedFilter);

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-industrial-800">
        <div>
          <span className="text-xs font-mono text-terracotta-400 uppercase tracking-wider">
            PRODUCTION ARCHIVE & REAL PROOFS
          </span>
          <h3 className="text-2xl font-bold text-white">Live Print Work Gallery</h3>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              selectedFilter === 'all'
                ? 'bg-industrial-700 text-white border border-industrial-600'
                : 'bg-industrial-900 text-slate-400 hover:text-white border border-industrial-800'
            }`}
          >
            All Work ({GALLERY_ITEMS.length})
          </button>
          {(Object.keys(PRODUCT_DIVISIONS) as ProductDivisionId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSelectedFilter(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                selectedFilter === id
                  ? 'bg-terracotta-500 text-white'
                  : 'bg-industrial-900 text-slate-400 hover:text-white border border-industrial-800'
              }`}
            >
              {PRODUCT_DIVISIONS[id].name}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const divInfo = PRODUCT_DIVISIONS[item.divisionId];
          return (
            <div
              key={item.id}
              className="bg-industrial-900 border border-industrial-800 rounded-2xl overflow-hidden hover:border-terracotta-500/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                {/* Photo with Overlay */}
                <div className="relative aspect-[16/10] overflow-hidden bg-industrial-950">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-industrial-950 via-transparent to-transparent opacity-80" />
                  
                  {/* Division Badge */}
                  <div className="absolute top-3 left-3 bg-industrial-950/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-mono text-terracotta-400 border border-industrial-800">
                    {divInfo.name}
                  </div>

                  <button
                    onClick={() => setActiveModalItem(item)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-industrial-900/80 backdrop-blur-md flex items-center justify-center text-slate-300 hover:text-white hover:bg-terracotta-500 transition shadow-lg"
                    title="Inspect Proof Specs"
                  >
                    <Eye className="w-4 h-4" />
                  </button>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="text-xs font-mono text-slate-300">{item.client}</div>
                    <div className="font-bold text-sm tracking-tight truncate">{item.title}</div>
                  </div>
                </div>

                {/* Technical Specs Breakdown */}
                <div className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-center space-x-2 text-slate-300 font-mono text-[11px]">
                    <Layers className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span className="truncate">{item.specs}</span>
                  </div>
                  <div className="text-slate-400 text-[11px] leading-relaxed line-clamp-2">
                    {item.material}
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-industrial-950 text-slate-400 border border-industrial-800"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action footer */}
              <div className="p-4 pt-0">
                <Link
                  href={`/configure/${item.divisionId}`}
                  className="w-full py-2 bg-industrial-850 hover:bg-industrial-800 text-slate-200 hover:text-white rounded-lg text-xs font-medium transition flex items-center justify-center space-x-1.5 border border-industrial-800"
                >
                  <span>Configure Similar Product</span>
                  <ArrowRight className="w-3 h-3 text-terracotta-400" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Lightbox for Detail View */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-industrial-900 border border-industrial-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-lg font-mono"
            >
              ✕
            </button>
            <div className="aspect-[16/10] rounded-xl overflow-hidden mb-4 bg-industrial-950">
              <img
                src={activeModalItem.image}
                alt={activeModalItem.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-xs font-mono text-terracotta-400 mb-1">
              {PRODUCT_DIVISIONS[activeModalItem.divisionId].name} • {activeModalItem.client}
            </div>
            <h3 className="text-xl font-bold text-white mb-2">{activeModalItem.title}</h3>
            <p className="text-sm text-slate-300 mb-4">{activeModalItem.specs}</p>
            <div className="p-3 bg-industrial-950 rounded-lg text-xs font-mono text-slate-400 mb-4">
              Material Specification: {activeModalItem.material}
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setActiveModalItem(null)}
                className="px-4 py-2 rounded-lg bg-industrial-800 text-slate-300 text-xs hover:bg-industrial-700"
              >
                Close
              </button>
              <Link
                href={`/configure/${activeModalItem.divisionId}`}
                className="px-4 py-2 rounded-lg bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-medium flex items-center space-x-1.5"
              >
                <span>Order this Format</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
