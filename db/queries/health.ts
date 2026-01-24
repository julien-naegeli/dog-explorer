/**
 * Health-related queries for Supabase
 */

import { supabase } from '../client';

/**
 * Get all health risks for a breed
 */
export async function getHealthRisksByBreedId(breedId: number) {
  const { data, error } = await supabase
    .from('health_risks')
    .select('*')
    .eq('breed_id', breedId);

  if (error) {
    throw new Error(`Failed to fetch health risks: ${error.message}`);
  }

  return data || [];
}

/**
 * Get all health tests for a breed
 */
export async function getHealthTestsByBreedId(breedId: number) {
  const { data, error } = await supabase
    .from('health_tests')
    .select('*')
    .eq('breed_id', breedId);

  if (error) {
    throw new Error(`Failed to fetch health tests: ${error.message}`);
  }

  return data || [];
}

/**
 * Get breeds with a specific health condition
 */
export async function getBreedsByHealthCondition(condition: string) {
  const { data, error } = await supabase
    .from('health_risks')
    .select('breed_id, breeds(id, name, slug, size, images)')
    .ilike('condition', `%${condition}%`);

  if (error) {
    throw new Error(`Failed to search health conditions: ${error.message}`);
  }

  return data?.map(item => item.breeds).filter(Boolean) || [];
}

/**
 * Add a health risk to a breed
 */
export async function addHealthRisk(breedId: number, condition: string, sources?: string[], severity?: string) {
  const { data, error } = await supabase
    .from('health_risks')
    .insert({
      breed_id: breedId,
      condition,
      sources: sources || [],
      severity,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add health risk: ${error.message}`);
  }

  return data;
}

/**
 * Add a health test to a breed
 */
export async function addHealthTest(breedId: number, testName: string, sources?: string[], required?: boolean) {
  const { data, error } = await supabase
    .from('health_tests')
    .insert({
      breed_id: breedId,
      test_name: testName,
      sources: sources || [],
      required,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to add health test: ${error.message}`);
  }

  return data;
}
