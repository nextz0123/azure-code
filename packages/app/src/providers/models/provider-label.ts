/** UI label only. The built-in LarpCode integration uses Kilo's external free gateway. */
export function providerDisplayName(provider: { id?: string; name: string }, larpcodeName: string) {
  return provider.id === "larpcode" ? larpcodeName : provider.name
}
