
import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export interface Product {
    id: string; // ASIN or Index
    title: string;
    image: string;
    asin: string;
    price: number;
    sales: string;
    is_fba: boolean;
    fba_status: string;
    location: string;
    seller_count: number;
    jp_url: string;
    us_search_url: string;
    us_asin_url: string;
    ebay_search_url: string;
    keepa_url: string;
    lens_url: string;
    english_search_url: string;
}

const CLEAN_PRICE = (p: any): number => {
    if (!p) return 0;
    const s = String(p).replace(/[,"]/g, '').trim();
    const match = s.match(/\d+/);
    return match ? parseFloat(match[0]) : 0;
};

const CLEAN_INT = (n: any): number => {
    if (!n) return 0;
    const s = String(n).replace(/[,"]/g, '').trim();
    const match = s.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
}

export const parseFile = async (file: File): Promise<Product[]> => {
    return new Promise((resolve, reject) => {
        const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls');

        if (isExcel) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // Header 1 means array of arrays

                if (json.length === 0) {
                    resolve([]);
                    return;
                }

                // Convert array of arrays to array of objects with header row
                const headers = json[0] as string[];
                const rows = json.slice(1);
                const result = rows.map((row: any) => {
                    const obj: any = {};
                    headers.forEach((h, i) => {
                        obj[h] = row[i];
                    });
                    return obj;
                });

                resolve(processData(result));
            };
            reader.onerror = (err) => reject(err);
            reader.readAsArrayBuffer(file);
        } else {
            // CSV
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                encoding: "UTF-8", // Try UTF-8 first
                complete: (results) => {
                    // Check if it looks like garbage (encoding issue)
                    // Simple check: do we see known Japanese headers?
                    const firstRow = results.data[0] as any;
                    const keys = Object.keys(firstRow || {}).join('');
                    if (keys.includes('')) {
                        console.warn("Potential encoding issue detected.");
                    }
                    resolve(processData(results.data));
                },
                error: (error) => reject(error)
            });
        }
    });
};

const processData = (data: any[]): Product[] => {
    return data.map((row, index) => {
        // --- Helper to find value by multiple keys ---
        const getVal = (keys: string[]): string => {
            for (const k of keys) {
                if (row[k] !== undefined && row[k] !== null && row[k] !== "") {
                    return String(row[k]);
                }
            }
            return "";
        };

        // Title
        const title = getVal(['タイトル', '商品名', 'Title', 'Product Name']) || "No Title";

        // Image
        let image_url = getVal(['メイン画像', '画像', 'Image', 'Image URL']);
        if (image_url) {
            image_url = image_url.split(';')[0].split('|')[0];
        } else {
            image_url = "https://placehold.co/100x100?text=No+Image";
        }

        // ASIN
        const asin = getVal(['ASIN']);

        // Price
        const priceStr = getVal(['価格(￥)', '新品: 現在価格', 'Price']);
        const price = CLEAN_PRICE(priceStr);

        // Sales
        const sales = getVal(['月間販売数', '先月の購入', 'Monthly Sales', 'Sales']) || "-";

        // Seller Count
        const sellerCountStr = getVal(['セラー数', 'Sellers', 'Number of Sellers']);
        const seller_count = CLEAN_INT(sellerCountStr);

        // Location
        const location = getVal(['セラー所在地', 'Buy Box: 発送国', 'Location']) || "-";

        // FBA Status
        let is_fba = false;
        let fba_status = "Unknown";

        // Strategy 1: 'BuyBoxタイプ' (FBA/FBM)
        const buyBoxType = getVal(['BuyBoxタイプ']).trim().toUpperCase();
        if (buyBoxType === 'FBA') {
            is_fba = true;
            fba_status = "FBA";
        } else if (buyBoxType === 'FBM') {
            is_fba = false;
            fba_status = "FBM";
        } else if (buyBoxType) {
            fba_status = buyBoxType;
        } else {
            // Strategy 2: Boolean Yes/No
            const fbaBool = getVal(['Buy Box: FBAです', 'FBA']).toLowerCase();
            if (['yes', 'true', '1'].includes(fbaBool)) {
                is_fba = true;
                fba_status = "FBA";
            } else if (fbaBool) {
                fba_status = "FBM";
            }
        }

        // Links
        const jp_url = asin ? `https://www.amazon.co.jp/dp/${asin}` : "#";

        // US Search: Title search with gl=us
        const cleanTitle = title.substring(0, 100).replace(/[^\w\s\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf]/g, " ");
        const us_search_url = `https://www.google.com/search?q=${encodeURIComponent(cleanTitle)}&gl=us&hl=en&tbm=isch`;

        // English Search: Remove Japanese characters to extract Model No / Brand
        // Remove Hiragana, Katakana, Kanji, and full-width chars
        const englishTitle = title.replace(/[\u3000-\u303f\u3040-\u309f\u30a0-\u30ff\uff00-\uff9f\u4e00-\u9faf]/g, " ").replace(/\s+/g, " ").trim();
        const english_search_url = `https://www.google.com/search?q=${encodeURIComponent(englishTitle)}&gl=us&hl=en`;

        // Google Lens
        const lens_url = `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(image_url)}`;

        const us_asin_url = asin ? `https://www.amazon.com/dp/${asin}` : "#";
        const ebay_search_url = `https://www.ebay.com/sch/i.html?_nkw=${encodeURIComponent(cleanTitle)}`;
        const keepa_url = asin ? `https://keepa.com/#!product/5-${asin}` : "#";

        return {
            id: asin || `row-${index}`,
            title,
            image: image_url,
            asin,
            price,
            sales,
            is_fba,
            fba_status,
            location,
            seller_count,
            jp_url,
            us_search_url,
            us_asin_url,
            ebay_search_url,
            keepa_url,
            lens_url,
            english_search_url
        };
    });
};
