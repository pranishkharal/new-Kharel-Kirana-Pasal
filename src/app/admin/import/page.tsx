'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  FileText,
  RefreshCw,
} from 'lucide-react';

export default function AdminImportExportPage() {
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  const sampleCsvTemplate = `product_name,nepali_name,sku,category,description,price,discount_price,unit,stock_quantity,low_stock_threshold,is_featured,is_active
"Mansuli Rice 25kg","मन्सुली चामल","RICE-MAN-25KG","Rice & Grains","दैनिक उपभोग्य चामल",1950,,bori,50,10,false,true
"Sona Masoori 1kg","सोना मसुरो","RICE-SONA-1KG","Rice & Grains","१ केजी प्याकेट",110,,kg,100,20,true,true
"Kalo Dal 1kg","कालो मासको दाल","DAL-KALO-1KG","Pulses & Lentils","शुद्ध मासको दाल",210,,kg,60,15,false,true`;

  const downloadSampleTemplate = () => {
    const blob = new Blob([sampleCsvTemplate], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'kirana-product-template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvText(content);
    };
    reader.readAsText(file);
  };

  const parseCsvToJson = (text: string) => {
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length < 2) return [];

    // Parse header
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      // Basic CSV regex to handle commas inside quotes
      const regex = /(?:,|\n|^)("(?:(?:"")*[^"]*)*"|[^",\n]*|(?:\n|$))/g;
      const matches: string[] = [];
      let match;
      while ((match = regex.exec(lines[i])) !== null) {
        let val = match[1];
        if (val === undefined) break;
        if (val.startsWith('"') && val.endsWith('"')) {
          val = val.substring(1, val.length - 1).replace(/""/g, '"');
        }
        matches.push(val);
        if (regex.lastIndex === match.index) {
          regex.lastIndex++;
        }
      }

      // Populate row object
      const rowObj: any = {};
      headers.forEach((header, idx) => {
        rowObj[header] = matches[idx] || '';
      });

      if (rowObj.product_name || rowObj.sku) {
        rows.push(rowObj);
      }
    }

    return rows;
  };

  const handleProcessImport = async () => {
    if (!csvText.trim()) {
      alert('Please upload or paste CSV data first.');
      return;
    }

    const rows = parseCsvToJson(csvText);
    if (rows.length === 0) {
      alert('No valid product rows found in CSV text.');
      return;
    }

    setImporting(true);
    setImportResult(null);

    try {
      const res = await fetch('/api/admin/csv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'CSV Import failed');
      }

      setImportResult(data.data);
    } catch (err: any) {
      alert('Error during import: ' + err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <div>
        <h1 className="text-2xl font-black text-stone-900">
          Bulk CSV Product Import & Catalog Export
        </h1>
        <p className="text-xs sm:text-sm text-stone-500">
          Import hundreds of grocery items seamlessly with full schema validation and row-level error reporting.
        </p>
      </div>

      {/* 2. Download Template & Export Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs space-y-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-700" />
              Download Sample CSV Template
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Pre-formatted with product_name, sku, category, unit, price, and stock_quantity fields.
            </p>
          </div>
          <button
            onClick={downloadSampleTemplate}
            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs py-2.5 rounded-xl border border-emerald-200 transition-colors"
          >
            Download kirana-product-template.csv
          </button>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs space-y-2 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-stone-900 text-sm flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-amber-600" />
              Export Live Store Catalog
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Download all existing products and current inventory balances as a spreadsheet.
            </p>
          </div>
          <a
            href="/api/admin/csv"
            className="w-full flex items-center justify-center bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs py-2.5 rounded-xl transition-colors"
          >
            Export All Products to CSV
          </a>
        </div>
      </div>

      {/* 3. CSV File Upload / Paste Area */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
        <h3 className="font-bold text-stone-900 text-base">
          Upload or Paste Product CSV Data
        </h3>

        <div className="border-2 border-dashed border-stone-300 rounded-2xl p-6 text-center space-y-2 bg-stone-50">
          <Upload className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="text-xs font-semibold text-stone-700">
            Select a CSV file from your computer:
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="text-xs text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 cursor-pointer"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-stone-700">
            Or Paste CSV Text Directly:
          </label>
          <textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder='product_name,sku,category,price,unit,stock_quantity...'
            className="w-full p-3 font-mono text-xs rounded-xl border border-stone-300 bg-stone-50 focus:border-emerald-600"
          />
        </div>

        <button
          onClick={handleProcessImport}
          disabled={importing || !csvText.trim()}
          className="w-full flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all disabled:opacity-50"
        >
          {importing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Validating and Importing Records...
            </>
          ) : (
            'Validate & Import Products to Database'
          )}
        </button>
      </div>

      {/* 4. Import Results Summary */}
      {importResult && (
        <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4 animate-in fade-in">
          <h3 className="font-bold text-stone-900 text-base">
            Import Summary Report
          </h3>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <span className="text-stone-500 text-xs font-semibold block">Total Processed</span>
              <span className="text-2xl font-black text-stone-900">{importResult.total}</span>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <span className="text-emerald-700 text-xs font-semibold block">Successfully Imported</span>
              <span className="text-2xl font-black text-emerald-800">{importResult.successCount}</span>
            </div>
            <div className="bg-red-50 p-4 rounded-2xl border border-red-200">
              <span className="text-red-700 text-xs font-semibold block">Failed / Invalid</span>
              <span className="text-2xl font-black text-red-800">{importResult.failedCount}</span>
            </div>
          </div>

          {importResult.errors && importResult.errors.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider">
                Row-Level Error Details:
              </h4>
              <div className="bg-red-50/70 p-4 rounded-2xl border border-red-200 space-y-1.5 text-xs text-red-900 max-h-48 overflow-y-auto">
                {importResult.errors.map((err: any, idx: number) => (
                  <p key={idx}>
                    <strong>Row {err.rowNumber}</strong> (SKU: {err.sku || 'N/A'}): {err.reason}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
