
'use client';

import React, { useState } from 'react';
import FileUploader from '@/components/FileUploader';
import ResearchTable from '@/components/ResearchTable';
import { parseFile, Product } from '@/lib/csv-parser';
import { Search, Info, Settings, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Home() {
  const [data, setData] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string>("");

  // Settings for Target Cost
  const [targetMultiplier, setTargetMultiplier] = useState<number>(1.4);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setFileName(file.name);
    try {
      const results = await parseFile(file);
      setData(results);
    } catch (error) {
      console.error("Parse Error:", error);
      alert("ファイルの読み込みに失敗しました。形式を確認してください。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData([]);
    setFileName("");
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Search className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900">
                Antigravity Research
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className="p-2 text-gray-500 hover:text-blue-600 transition-colors rounded-full hover:bg-gray-100"
                title="設定"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Settings Bar (Conditionally rendered) */}
      <div className={cn(
        "bg-white border-b overflow-hidden transition-all duration-300 ease-in-out",
        isSettingsOpen ? "max-h-24 py-4" : "max-h-0"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6">
          <div className="flex items-center gap-2">
            <label htmlFor="multiplier" className="text-sm font-medium text-gray-700">目標原価係数:</label>
            <input
              id="multiplier"
              type="number"
              step="0.1"
              min="1.0"
              value={targetMultiplier}
              onChange={(e) => setTargetMultiplier(parseFloat(e.target.value))}
              className="w-20 px-2 py-1 border rounded text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <span className="text-xs text-gray-500">(価格 ÷ 係数 = 目標仕入れ値)</span>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {data.length === 0 ? (
          /* Empty State / Upload */
          <div className="max-w-2xl mx-auto mt-20">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
                Amazonリサーチを加速させる
              </h2>
              <p className="text-lg text-gray-600">
                SellerSpriteのCSV、またはExcelファイルをドロップしてください。<br />
                自動で解析し、北米リサーチリンクや利益計算を表示します。
              </p>
            </div>

            <FileUploader onFileSelect={handleFileSelect} isLoading={isLoading} />

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-sm text-gray-500">
              <div className="bg-white p-4 rounded shadow-sm border">
                <span className="block font-bold text-gray-700 mb-1">🔒 完全プライベート</span>
                データはブラウザ内でのみ処理されます。サーバーへの送信はありません。
              </div>
              <div className="bg-white p-4 rounded shadow-sm border">
                <span className="block font-bold text-gray-700 mb-1">⚡ 高速解析</span>
                数千件のデータも一瞬で表示。ソートやフィルタもサクサク動作。
              </div>
              <div className="bg-white p-4 rounded shadow-sm border">
                <span className="block font-bold text-gray-700 mb-1">🇺🇸 北米特化</span>
                US Google画像検索、eBay検索リンクを自動生成。並行輸入リサーチに最適。
              </div>
            </div>
          </div>
        ) : (
          /* Dashboard */
          <>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Download className="w-6 h-6 text-blue-600" />
                  {fileName}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  全 {data.length.toLocaleString()} 商品 | 目標係数: {targetMultiplier}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  ファイルを変更
                </button>
              </div>
            </div>

            <ResearchTable data={data} costMultiplier={targetMultiplier} />
          </>
        )}

      </div>
    </main>
  );
}
