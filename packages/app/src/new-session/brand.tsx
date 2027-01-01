import { Mark } from "@opencode/ui/logo"

export const AzureBrandMark = Mark

export function AzureHomeBrand() {
  return (
    <div data-slot="azure-home-brand">
      <AzureBrandMark />
      <span>Azure Code</span>
    </div>
  )
}
