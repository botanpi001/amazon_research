
'use client';

import React, { useState, useMemo } from 'react';
import { Product } from '@/lib/csv-parser';
import { ExternalLink, ArrowUpDown, ChevronDown, ChevronUp, MapPin, ShoppingCart, Camera, Languages } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResearchTableProps {
    data: Product[];
    costMultiplier: number; // e.g., 1.4
}

type SortField = 'price' | 'sales' | 'seller_count' | 'fba_status';
type SortOrder = 'asc' | 'desc';

export default function ResearchTable({ data, costMultiplier }: ResearchTableProps) {
    const [sortField, setSortField] = useState<SortField | null>(null);
    const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortOrder('desc');
        }
    };

    const sortedData = useMemo(() => {
        if (!sortField) return data;
        return [...data].sort((a, b) => {
            let valA: any = a[sortField];
            let valB: any = b[sortField];

            // Handle numeric conversion for sorting
            if (sortField === 'sales') {
                // Remove commas and convert
                valA = parseInt(String(valA).replace(/,/g, ''), 10) || 0;
                valB = parseInt(String(valB).replace(/,/g, ''), 10) || 0;
            }

            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
    }, [data, sortField, sortOrder]);

    const calculateTargetCost = (price: number) => {
        if (!price) return 0;
        // Simple logic: Price / Multiplier
        // Or: Price - (Price * 0.15) - (Price / Multiplier)...
        // User Guide said Profit > 0 when Price - (Cost * 1.4) > 0
        // So Cost < Price / 1.4
        return Math.floor(price / (costMultiplier || 1.4));
    };

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm bg-white">
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                    <tr>
                        <th className="px-4 py-3 w-24">Image</th>
                        <th className="px-4 py-3 w-1/3">Product Info</th>
                        <th className="px-4 py-3 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('price')}>
                            <div className="flex items-center gap-1">
                                Price / Cost
                                <ArrowUpDown className="w-3 h-3" />
                            </div>
                        </th>
                        <th className="px-4 py-3 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('sales')}>
                            <div className="flex items-center gap-1">
                                Sales
                                <ArrowUpDown className="w-3 h-3" />
                            </div>
                        </th>
                        <th className="px-4 py-3 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('seller_count')}>
                            <div className="flex items-center gap-1">
                                Sellers
                                <ArrowUpDown className="w-3 h-3" />
                            </div>
                        </th>
                        <th className="px-4 py-3 cursor-pointer hover:bg-gray-100" onClick={() => handleSort('fba_status')}>
                            <div className="flex items-center gap-1">
                                Seller
                                <ArrowUpDown className="w-3 h-3" />
                            </div>
                        </th>
                        <th className="px-4 py-3 text-center">Research</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedData.map((item) => (
                        <tr key={item.id} className="bg-white border-b hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3">
                                <div className="w-20 h-20 relative bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                                    <img src={item.image} alt="Product" className="max-w-full max-h-full object-contain" />
                                </div>
                            </td>
                            <td className="px-4 py-3">
                                <a href={item.jp_url} target="_blank" rel="noopener noreferrer" className="font-medium text-gray-900 hover:text-blue-600 line-clamp-2 mb-1 block">
                                    {item.title}
                                </a>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span className="font-mono bg-gray-100 px-1 rounded">ASIN: {item.asin}</span>
                                </div>
                            </td>
                            <td className="px-4 py-3">
                                <div className="font-bold text-gray-900 text-base">
                                    ¥{item.price.toLocaleString()}
                                </div>
                                <div className="text-xs text-green-600 font-medium">
                                    Target: ¥{calculateTargetCost(item.price).toLocaleString()}
                                </div>
                            </td>
                            <td className="px-4 py-3 font-medium">
                                {item.sales}
                            </td>
                            <td className="px-4 py-3 text-center font-medium">
                                {item.seller_count || "-"}
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-col gap-1">
                                    <span className={cn(
                                        "px-2 py-0.5 rounded text-xs font-semibold w-fit",
                                        item.is_fba ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                                    )}>
                                        {item.fba_status}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs text-gray-500 truncate max-w-[120px]" title={item.location}>
                                        <MapPin className="w-3 h-3 flex-shrink-0" />
                                        <span className="truncate">{item.location}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex flex-col gap-1.5 w-40">
                                    <div className="grid grid-cols-2 gap-1.5">
                                        <a href={item.lens_url} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded hover:bg-indigo-700 transition"
                                            title="Google Lens">
                                            <Camera className="w-3 h-3" /> Lens
                                        </a>
                                        <a href={item.english_search_url} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-orange-600 text-white text-xs font-medium rounded hover:bg-orange-700 transition"
                                            title="English Title Search">
                                            <Languages className="w-3 h-3" /> Eng
                                        </a>
                                    </div>

                                    <a href={item.us_search_url} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition">
                                        <ExternalLink className="w-3 h-3" /> US Image Search
                                    </a>

                                    <div className="grid grid-cols-2 gap-1.5">
                                        <a href={item.us_asin_url} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-1 px-2 py-1 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50">
                                            Amz US
                                        </a>
                                        <a href={item.ebay_search_url} target="_blank" rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-1 px-2 py-1 border border-gray-300 text-gray-700 text-xs rounded hover:bg-gray-50">
                                            eBay
                                        </a>
                                        <a href={item.keepa_url} target="_blank" rel="noopener noreferrer"
                                            className="col-span-2 flex items-center justify-center gap-1 px-2 py-1 border border-blue-200 text-blue-700 bg-blue-50 text-xs rounded hover:bg-blue-100">
                                            Keepa Check
                                        </a>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {sortedData.length === 0 && (
                        <tr>
                            <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                表示するデータがありません。CSVまたはXLSXファイルをアップロードしてください。
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
