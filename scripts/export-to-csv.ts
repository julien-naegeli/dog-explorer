/**
 * Export SQLite data to CSV for Supabase import
 * This avoids schema cache issues and is reliable
 */

import Database from 'better-sqlite3';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const dbPath = join(process.cwd(), 'data', 'breeds.db');
const exportDir = join(process.cwd(), 'data', 'export-csv');

// Ensure export directory exists
mkdirSync(exportDir, { recursive: true });

const sqlite = new Database(dbPath, { readonly: true });

const TABLES_TO_EXPORT = [
  'breeds',
  'breed_content',
  'breed_standards',
  'akc_breeds',
  'gooddog_breeds',
  'wagwalking_breeds',
  'kennelclubuk_breeds',
  'chewy_breeds',
  'dogell_breeds',
  'dogtime_breeds',
];

function exportTableToCSV(tableName: string) {
  console.log(`\n📄 Exporting ${tableName}...`);
  
  const rows = sqlite.prepare(`SELECT * FROM ${tableName}`).all() as any[];
  
  if (rows.length === 0) {
    console.log(`  ⏭️  Skipping (no data)`);
    return;
  }
  
  // Get column names from first row
  const columns = Object.keys(rows[0]);
  
  // Create CSV header
  const csvLines = [columns.join(',')];
  
  // Add data rows
  for (const row of rows) {
    const values = columns.map(col => {
      const val = row[col];
      
      // Handle NULL
      if (val === null || val === undefined) {
        return '';
      }
      
      // Handle JSON fields (convert to string and escape)
      if (typeof val === 'object') {
        return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
      }
      
      // Handle strings with commas or quotes
      const strVal = String(val);
      if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
        return `"${strVal.replace(/"/g, '""')}"`;
      }
      
      return strVal;
    });
    
    csvLines.push(values.join(','));
  }
  
  const csvContent = csvLines.join('\n');
  const csvPath = join(exportDir, `${tableName}.csv`);
  
  writeFileSync(csvPath, csvContent, 'utf-8');
  console.log(`  ✅ Exported ${rows.length} rows to ${tableName}.csv`);
}

function main() {
  console.log('🚀 Exporting SQLite data to CSV...\n');
  console.log(`📂 Export directory: ${exportDir}\n`);
  
  for (const table of TABLES_TO_EXPORT) {
    try {
      exportTableToCSV(table);
    } catch (error: any) {
      console.log(`  ❌ Error: ${error.message}`);
    }
  }
  
  sqlite.close();
  
  console.log('\n✅ Export complete!\n');
  console.log('📝 Next steps:\n');
  console.log('1. Go to: https://arnkwvyonfmjtiguoudh.supabase.co');
  console.log('2. Navigate to: Table Editor');
  console.log('3. Select a table (e.g., "breeds")');
  console.log('4. Click "Insert" > "Import data from CSV"');
  console.log('5. Upload the corresponding CSV file from data/export-csv/');
  console.log('6. Repeat for each table with data\n');
  console.log(`📁 CSV files location: ${exportDir}`);
}

main();



