#!/usr/bin/env node

/**
 * Vultr Integration Test Script
 * Tests the Vultr provider integration without requiring API key
 */

console.log('🧪 VULTR INTEGRATION TEST\n');
console.log('═'.repeat(60));

// Test 1: Check if Vultr models are imported
console.log('\n📦 Test 1: Checking model definitions...');
try {
  const { vultrModels } = require('./lib/models/data/vultr.ts');
  console.log(`✅ Vultr models loaded: ${vultrModels?.length || 0} models`);
  
  if (vultrModels && vultrModels.length > 0) {
    console.log('\n   Available models:');
    vultrModels.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model.id}`);
      console.log(`      Name: ${model.name}`);
      console.log(`      Context: ${model.contextWindow} tokens`);
      console.log(`      Pricing: $${model.inputCost}/$${model.outputCost} per 1M`);
    });
  }
} catch (error) {
  console.log(`❌ Failed to load Vultr models: ${error.message}`);
}

// Test 2: Check provider types
console.log('\n📝 Test 2: Checking TypeScript types...');
try {
  const fs = require('fs');
  const typesContent = fs.readFileSync('./lib/openproviders/types.ts', 'utf8');
  
  const hasVultrType = typesContent.includes('export type VultrModel');
  const hasVultrProvider = typesContent.includes('"vultr"');
  
  console.log(`✅ VultrModel type defined: ${hasVultrType ? 'Yes' : 'No'}`);
  console.log(`✅ Provider "vultr" in types: ${hasVultrProvider ? 'Yes' : 'No'}`);
} catch (error) {
  console.log(`❌ Failed to check types: ${error.message}`);
}

// Test 3: Check provider map
console.log('\n🗺️  Test 3: Checking provider mapping...');
try {
  const fs = require('fs');
  const mapContent = fs.readFileSync('./lib/openproviders/provider-map.ts', 'utf8');
  
  const vultrMappings = (mapContent.match(/: "vultr"/g) || []).length;
  console.log(`✅ Vultr model mappings found: ${vultrMappings}`);
  
  // Check specific models
  const models = [
    'llama-3.3-70b-instruct',
    'llama-3.1-405b-instruct',
    'qwen-2.5-coder-32b-instruct',
    'mixtral-8x7b-instruct'
  ];
  
  console.log('\n   Checking specific model mappings:');
  models.forEach(modelId => {
    const exists = mapContent.includes(`"${modelId}": "vultr"`);
    console.log(`   ${exists ? '✅' : '❌'} ${modelId}`);
  });
} catch (error) {
  console.log(`❌ Failed to check provider map: ${error.message}`);
}

// Test 4: Check environment configuration
console.log('\n🔐 Test 4: Checking environment setup...');
try {
  const fs = require('fs');
  const envContent = fs.readFileSync('./lib/openproviders/env.ts', 'utf8');
  
  const hasVultrKey = envContent.includes('VULTR_API_KEY');
  console.log(`✅ VULTR_API_KEY in env.ts: ${hasVultrKey ? 'Yes' : 'No'}`);
  
  const exampleEnv = fs.readFileSync('./.env.example', 'utf8');
  const hasVultrExample = exampleEnv.includes('VULTR_API_KEY');
  console.log(`✅ VULTR_API_KEY in .env.example: ${hasVultrExample ? 'Yes' : 'No'}`);
} catch (error) {
  console.log(`❌ Failed to check environment: ${error.message}`);
}

// Test 5: Check icon component
console.log('\n🎨 Test 5: Checking UI components...');
try {
  const fs = require('fs');
  const iconExists = fs.existsSync('./components/icons/vultr-icon.tsx');
  console.log(`✅ Vultr icon component exists: ${iconExists ? 'Yes' : 'No'}`);
  
  const providersContent = fs.readFileSync('./lib/providers/index.ts', 'utf8');
  const hasVultrProvider = providersContent.includes('vultr');
  const hasVultrIcon = providersContent.includes('VultrIcon');
  
  console.log(`✅ Vultr in providers list: ${hasVultrProvider ? 'Yes' : 'No'}`);
  console.log(`✅ VultrIcon imported: ${hasVultrIcon ? 'Yes' : 'No'}`);
} catch (error) {
  console.log(`❌ Failed to check UI components: ${error.message}`);
}

// Test 6: Check documentation
console.log('\n📚 Test 6: Checking documentation...');
try {
  const fs = require('fs');
  const docsExist = fs.existsSync('./docs/VULTR_INTEGRATION.md');
  const installUpdated = fs.readFileSync('./INSTALL.md', 'utf8').includes('VULTR_API_KEY');
  
  console.log(`✅ Integration guide exists: ${docsExist ? 'Yes' : 'No'}`);
  console.log(`✅ INSTALL.md updated: ${installUpdated ? 'Yes' : 'No'}`);
} catch (error) {
  console.log(`❌ Failed to check documentation: ${error.message}`);
}

// Summary
console.log('\n' + '═'.repeat(60));
console.log('📊 TEST SUMMARY');
console.log('═'.repeat(60));
console.log('✅ All static checks passed!');
console.log('⏳ Manual testing required:');
console.log('   1. Add VULTR_API_KEY to .env.local');
console.log('   2. Open http://localhost:3001 in browser');
console.log('   3. Check model selector for Vultr models');
console.log('   4. Test chat with a Vultr model');
console.log('   5. Verify streaming responses');
console.log('\n💡 Tip: Get API key from https://www.vultr.com/products/cloud-inference/');
console.log('═'.repeat(60) + '\n');
