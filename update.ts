const hashDir =
async (dir: string) => {
    const res = new Map<string, string>

    for await (const file of Deno.readDir(dir)) {
        const data = await Deno.readFile(dir+file.name)
        const hashBuffer = await crypto.subtle.digest("sha-256", data)
        const hash = new Uint8Array(hashBuffer).toHex()

        Deno.rename(dir+file.name, dir+hash.slice(0, 7))

        res.set(hash, file.name)
    }

    const readme = await Deno.readTextFile("./README.md")

    const newReadme = readme.replace(/(?<=## list\n```\n)[^]*?(?=\n```)/, x => {
        const list = x
            .split("\n\n")
            .filter(x => x)
            .map(x => x.split(/(?<!\n.*)\n/))
        const newList = [
            ...res.entries().map(([k, v]) => [k, "- "+v]),
            ...list,
        ]
        return Object.entries(Object.fromEntries(newList))
            .map(x => x.join("\n"))
            .toSorted().join("\n\n")
    })

    await Deno.writeTextFile("./README.md", newReadme)
}

await hashDir("./file/")
