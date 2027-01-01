import { $ } from "bun"
import path from "node:path"
import { writeFile } from "node:fs/promises"

export async function buildUpdateCheck() {
  const csc = path.join(process.env.WINDIR ?? "C:/Windows", "Microsoft.NET/Framework64/v4.0.30319/csc.exe")
  const output = "/out:" + path.resolve("installer/dist/PrepareUpdate.exe")
  await $`${csc} /nologo /target:winexe /platform:x64 /optimize+ ${output} ${path.resolve("installer/pixel/PrepareUpdate.cs")}`
}

// Use the Windows .NET Framework compiler and WPF, with no external runtime downloads.
export async function buildWizard(version: string) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error("Invalid installer version")
  const framework = path.join(process.env.WINDIR ?? "C:/Windows", "Microsoft.NET/Framework64/v4.0.30319")
  const csc = path.join(framework, "csc.exe")
  const font = "packages/app/public/assets/silkscreen"
  const refs = ["PresentationCore", "PresentationFramework", "WindowsBase"].map(
    (name) => "/reference:" + path.join(framework, "WPF", name + ".dll"),
  )
  const resources = [
    "installer/dist/AzureCode-Inno.exe",
    "installer/pixel/Setup.xaml",
    font + "/Silkscreen-Regular.ttf",
    font + "/OFL.txt",
  ].map((file) => "/resource:" + path.resolve(file) + "," + path.basename(file))
  const info = path.resolve("installer/dist/Version.cs")
  await writeFile(
    info,
    `using System.Reflection;
[assembly: AssemblyVersion("${version}.0")]
[assembly: AssemblyFileVersion("${version}.0")]
[assembly: AssemblyInformationalVersion("${version}")]
`,
  )
  const flags = [
    "/nologo",
    "/target:winexe",
    "/platform:x64",
    "/optimize+",
    "/codepage:65001",
    "/reference:System.Xaml.dll",
    "/reference:System.Windows.Forms.dll",
    "/win32icon:" + path.resolve("packages/desktop/resources/icons/icon.ico"),
    "/out:" + path.resolve("installer/dist/AzureCode-Setup.exe"),
  ]
  await $`${csc} ${flags} ${refs} ${resources} ${path.resolve("installer/pixel/Setup.cs")} ${path.resolve("installer/pixel/WaterScene.cs")} ${info}`
}
