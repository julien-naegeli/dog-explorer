#!/usr/bin/env tsx
/**
 * Orchestration script to rebuild the database with new schema
 * Runs migration, populates source tables, and combines data
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';

function runCommand(command: string, description: string) {
  console.log(`\n🔄 ${description}...`);
  try {
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ ${description} completed`);
  } catch (error) {
    console.error(`❌ ${description} failed:`, error);
    process.exit(1);
  }
}

function checkDependencies() {
  console.log('🔍 Checking dependencies...');
  
  // Check if database exists
  if (!existsSync('data/breeds.db')) {
    console.error('❌ Database file not found. Please run the initial setup first.');
    process.exit(1);
  }
  
  // Check if raw data exists
  const requiredFiles = [
    'data/raw/akc.jsonl',
    'data/raw/gooddog.jsonl',
    'data/raw/wagwalking.jsonl'
  ];
  
  for (const file of requiredFiles) {
    if (!existsSync(file)) {
      console.warn(`⚠️  Raw data file missing: ${file}`);
    }
  }
  
  console.log('✅ Dependencies checked');
}

async function main() {
  console.log('🚀 Starting database restructure...');
  console.log('This will create new tables with source-specific data and a combined breeds table');
  
  // Check prerequisites
  checkDependencies();
  
  // Step 1: Run migration to create new schema
  runCommand('tsx db/migrations/0004_restructure_source_tables.sql', 'Creating new database schema');
  
  // Step 2: Populate source tables from raw data
  runCommand('tsx scripts/populate-source-tables.ts', 'Populating source tables');
  
  // Step 3: Combine all source data into central breeds table
  runCommand('tsx scripts/combine-breed-data.ts', 'Combining breed data');
  
  console.log('\n🎉 Database restructure completed successfully!');
  console.log('\nNew structure:');
  console.log('📊 Source tables: akc_breeds, gooddog_breeds, wagwalking_breeds, etc.');
  console.log('🔗 Central table: new_breeds (canonical data)');
  console.log('🗺️  Mapping table: breed_mappings (links canonical to sources)');
  console.log('🏷️  Supporting tables: new_breed_aliases, new_health_risks, etc.');
  
  console.log('\nNext steps:');
  console.log('1. Review the new_breeds table for data quality');
  console.log('2. Check breeds marked with needs_review = true');
  console.log('3. Update your application to use the new schema');
  console.log('4. Drop old tables when satisfied with the new structure');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}


