import { readFileSync, writeFileSync } from "node:fs";

const source = readFileSync(new URL("../site.html", import.meta.url), "utf8");
const body = source.match(/<body>([\s\S]*?)<\/body>/i)?.[1];
if (!body) throw new Error("site.html does not contain a body");
const markup = body.replace(/\s*<script src="script\.js"><\/script>\s*/i, "\n");
writeFileSync(new URL("../app/site-content.ts", import.meta.url), `// Generated from site.html. Edit site.html instead.\nexport const siteContent = ${JSON.stringify(markup)};\n`);
