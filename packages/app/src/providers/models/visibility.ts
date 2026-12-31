export const isFreeModel = (model: { provider: { id: string }; cost?: { input: number } }) =>
  (model.provider.id === "opencode" || model.provider.id === "larpcode") && (!model.cost || model.cost.input === 0)

// The newest release of each family per provider. A free model shares its family and release date with its paid twin,
// so the two are grouped apart. Models without a family are not interchangeable.
// A tie keeps the first model listed.
export function latestModels<T extends { id: string; provider: { id: string }; family?: string; release_date: string }>(
  models: T[],
) {
  return [...Map.groupBy(models, (x) => x.provider.id).values()].flatMap((provider) => {
    const families = Map.groupBy(provider, (x) =>
      JSON.stringify(x.family?.trim() ? ["family", x.family, isFreeModel(x)] : ["model", x.id, isFreeModel(x)]),
    )

    return [...families.values()].map((group) => {
      const first = group.reduce((best, x) => (x.release_date > best.release_date ? x : best))

      return { modelID: first.id, providerID: first.provider.id }
    })
  })
}
