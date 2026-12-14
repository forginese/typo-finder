console.log("### 1-extract.js");

import fs from "fs";
import path from "path";

const config_path = path.join(process.cwd(), "config.json");
let config = {
	folders: {src: "src", base: "base", output: "output"},
	filenames: {
		final_json: "final.json",
		source_txt: "source.txt",
		definitions_json: "definitions.json",
		custom_definitions_json: "custom_definitions.json",
		corrections_txt: "corrections.txt",
		typos_txt: "typos.txt",
		extracted_msgs_txt: "messages.txt",
		custom_history_json: "history.json"
	},
	message_source: "custom_history", // options: default = "custom_history", ["discrub", "custom_history"]
	typos_case_handling: "insensitive", // options: default = "insensitive", ["insensitive", "sensitive", "lowercase", "uppercase"]
	definition_fetch_delay: 650,
	definition_hiccup_delay: 2000,
	definition_retryafter_fallback: 2000,
	definition_fetch_retries: 3,
	definition_source: "wiktionary", // options: default = "wiktionary", ["wiktionary", "datamuse"]
	definition_has_phonetic: true,
	wiktionary_disable_html_filter: true,
	wiktionary_disable_html_sanitization: false, // if wiktionary_disable_html_filter is true, this is hardcodedly disabled
	wiktionary_keep_anchors: false,
	datamuse_ipa: true,

	"1_dry_run": false,
	"2_dry_run": false,
	"3_dry_run": false,
	"4_dry_run": false,
	"5_dry_run": false
}
if (fs.existsSync(config_path)) config = {...config, ...JSON.parse(fs.readFileSync(config_path, "utf8"))};
config.message_source = config.message_source === "custom_history" ? config.message_source : "discrub";
config.typos_case_handling = ["sensitive", "insensitive", "lowercase", "uppercase"].includes(config.typos_case_handling) ? config.typos_case_handling : "insensitive";
config.definition_source = config.definition_source === "datamuse" ? config.definition_source : "wiktionary";
config.dry_run = config["1_dry_run"] === true;

const src_path = path.join(process.cwd(), `/${config.folders.src}/`);
const base_path = path.join(process.cwd(), `/${config.folders.base}/`);
const output_path = path.join(process.cwd(), `/${config.folders.output}/`);

if (!fs.existsSync(src_path)) {fs.mkdirSync(src_path);}
if (!fs.existsSync(base_path)) {fs.mkdirSync(base_path);}
if (!fs.existsSync(output_path)) {fs.mkdirSync(output_path);}

const messages_path = path.join(base_path, config.filenames.extracted_msgs_txt);

let all_messages = [];

if (config.message_source === "custom_history") {
	// read history.json
	const history_path = path.join(src_path, config.filenames.custom_history_json);
	if (!fs.existsSync(history_path)) {console.log(`could not find ${history_path}!`); process.exit(1);}

	const history = JSON.parse(fs.readFileSync(history_path, "utf8"));
	if (!history || typeof history !== "object" || Array.isArray(history)) {console.log(`invalid custom history format! expected an object keyed by msg_id.`); process.exit(1);}

	all_messages = Object.values(history).filter(msg => (typeof msg?.content === "string" && msg.content.length > 0)).map(msg => msg.content);
} else {
	// read all Discrub JSON files in src_folder (ignoring history.json)
	const files = fs.readdirSync(src_path).filter(file => file.endsWith(".json") && file !== config.filenames.custom_history_json);

	files.forEach(file => {
		const file_path = path.join(src_path, file);
		const data = JSON.parse(fs.readFileSync(file_path, "utf8"));
		const messages = Array.isArray(data) ? data : [];
		all_messages.push(...messages.filter(msg => (typeof msg?.content === "string" && msg.content.length > 0)).map(msg => msg.content));
	});
}

if (!config.dry_run) fs.writeFileSync(messages_path, all_messages.join("\n"));
console.log(`extracted ${all_messages.length} messages to ${messages_path}\n`);
console.log(`# you should be able to move on to running 2-cspell.js\n`);