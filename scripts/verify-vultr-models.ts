#!/usr/bin/env ts-node

/**
 * Verification Script: Vultr Models Consistency
 *
 * Checks that all Vultr models defined in vultr.ts are properly mapped in provider-map.ts
 */
import { vultrModels } from "../lib/models/data/vultr"
import { getProviderForModel } from "../lib/openproviders/provider-map"

console.log("🔍 Verifying Vultr Models Consistency\n")

let allValid = true
const results: {
  model: string
  status: "OK" | "MISSING" | "WRONG_PROVIDER"
  provider?: string
}[] = []

for (const model of vultrModels) {
  try {
    const provider = getProviderForModel(model.id as any)

    if (provider === "vultr") {
      results.push({ model: model.id, status: "OK", provider })
      console.log(`✅ ${model.id} → vultr`)
    } else {
      results.push({ model: model.id, status: "WRONG_PROVIDER", provider })
      console.log(`❌ ${model.id} → ${provider} (expected: vultr)`)
      allValid = false
    }
  } catch (error) {
    results.push({ model: model.id, status: "MISSING" })
    console.log(`❌ ${model.id} → NOT FOUND in provider-map`)
    allValid = false
  }
}

console.log("\n📊 Summary")
console.log(`Total Models: ${vultrModels.length}`)
console.log(`✅ Valid: ${results.filter((r) => r.status === "OK").length}`)
console.log(
  `❌ Missing: ${results.filter((r) => r.status === "MISSING").length}`
)
console.log(
  `❌ Wrong Provider: ${results.filter((r) => r.status === "WRONG_PROVIDER").length}`
)

if (allValid) {
  console.log("\n✅ All Vultr models are properly mapped!")
  process.exit(0)
} else {
  console.log("\n❌ Some Vultr models have mapping issues!")
  process.exit(1)
}
