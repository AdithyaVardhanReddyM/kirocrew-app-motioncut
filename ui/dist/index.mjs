import * as sdk from "@kirocrew/app-sdk";
import { useAppApi, useChatLauncher, useTheme } from "@kirocrew/app-sdk";
import { createElement, forwardRef, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
// src/art/BrandMark.tsx
/** The dissolving pixels (x, y, colour), copied from the icon source. */
var CELLS = [
	[
		103.9,
		95.4,
		"#ffffff"
	],
	[
		85.3,
		95.4,
		"#dcc8ff"
	],
	[
		48.3,
		95.4,
		"#b892ff"
	],
	[
		11.2,
		95.4,
		"#b892ff"
	],
	[
		103.9,
		113.9,
		"#ffffff"
	],
	[
		66.8,
		113.9,
		"#dcc8ff"
	],
	[
		103.9,
		132.5,
		"#ffffff"
	],
	[
		85.3,
		132.5,
		"#dcc8ff"
	],
	[
		48.3,
		132.5,
		"#b892ff"
	],
	[
		103.9,
		163,
		"#ffffff"
	],
	[
		66.8,
		163,
		"#dcc8ff"
	],
	[
		103.9,
		181.5,
		"#ffffff"
	],
	[
		85.3,
		181.5,
		"#dcc8ff"
	],
	[
		48.3,
		181.5,
		"#b892ff"
	],
	[
		11.2,
		181.5,
		"#b892ff"
	],
	[
		103.9,
		200.1,
		"#ffffff"
	],
	[
		66.8,
		200.1,
		"#dcc8ff"
	],
	[
		103.9,
		230.6,
		"#ffffff"
	],
	[
		85.3,
		230.6,
		"#dcc8ff"
	],
	[
		48.3,
		230.6,
		"#b892ff"
	],
	[
		103.9,
		249.1,
		"#ffffff"
	],
	[
		66.8,
		249.1,
		"#dcc8ff"
	],
	[
		103.9,
		267.7,
		"#ffffff"
	],
	[
		85.3,
		267.7,
		"#dcc8ff"
	],
	[
		48.3,
		267.7,
		"#b892ff"
	],
	[
		11.2,
		267.7,
		"#b892ff"
	],
	[
		103.9,
		298.2,
		"#ffffff"
	],
	[
		66.8,
		298.2,
		"#dcc8ff"
	],
	[
		103.9,
		316.7,
		"#ffffff"
	],
	[
		85.3,
		316.7,
		"#dcc8ff"
	],
	[
		48.3,
		316.7,
		"#b892ff"
	],
	[
		103.9,
		335.3,
		"#ffffff"
	],
	[
		66.8,
		335.3,
		"#dcc8ff"
	],
	[
		103.9,
		365.8,
		"#ffffff"
	],
	[
		85.3,
		365.8,
		"#dcc8ff"
	],
	[
		48.3,
		365.8,
		"#b892ff"
	],
	[
		11.2,
		365.8,
		"#b892ff"
	],
	[
		103.9,
		384.3,
		"#ffffff"
	],
	[
		66.8,
		384.3,
		"#dcc8ff"
	],
	[
		103.9,
		402.9,
		"#ffffff"
	],
	[
		85.3,
		402.9,
		"#dcc8ff"
	],
	[
		48.3,
		402.9,
		"#b892ff"
	]
];
/**
* The app icon's mark (assets/icon-source/icon.svg), drawn inline for the page's
* brand spot: the dissolving film strip, the playhead and the play shape. The
* icon's own colours are kept, like any logo.
*/
function BrandMark({ className = "brand" }) {
	const id = useId().replace(/:/g, "");
	const m = `mcm${id}`, t = `mct${id}`;
	const tri = /* @__PURE__ */ jsx("polygon", {
		points: "132,104 132,408 402,256.0",
		fill: "white",
		stroke: "white",
		strokeWidth: "26",
		strokeLinejoin: "round"
	});
	return /* @__PURE__ */ jsxs("svg", {
		className,
		viewBox: "0 0 512 512",
		role: "img",
		"aria-label": "Motioncut",
		children: [/* @__PURE__ */ jsxs("defs", { children: [
			/* @__PURE__ */ jsx("clipPath", {
				id: `r${id}`,
				children: /* @__PURE__ */ jsx("rect", {
					width: "512",
					height: "512",
					rx: "112"
				})
			}),
			/* @__PURE__ */ jsxs("mask", {
				id: m,
				maskUnits: "userSpaceOnUse",
				x: "0",
				y: "0",
				width: "512",
				height: "512",
				children: [
					/* @__PURE__ */ jsx("rect", {
						width: "512",
						height: "512",
						fill: "black"
					}),
					tri,
					/* @__PURE__ */ jsx("rect", {
						x: "270",
						y: "0",
						width: "512",
						height: "512",
						fill: "black"
					})
				]
			}),
			/* @__PURE__ */ jsxs("mask", {
				id: t,
				maskUnits: "userSpaceOnUse",
				x: "0",
				y: "0",
				width: "512",
				height: "512",
				children: [
					/* @__PURE__ */ jsx("rect", {
						width: "512",
						height: "512",
						fill: "black"
					}),
					tri,
					/* @__PURE__ */ jsx("rect", {
						x: "0",
						y: "0",
						width: "270",
						height: "512",
						fill: "black"
					})
				]
			})
		] }), /* @__PURE__ */ jsxs("g", {
			clipPath: `url(#r${id})`,
			children: [/* @__PURE__ */ jsx("rect", {
				width: "512",
				height: "512",
				fill: "#9046ff"
			}), /* @__PURE__ */ jsxs("g", {
				transform: "translate(264 270) scale(0.9) translate(-256 -256)",
				children: [
					/* @__PURE__ */ jsx("g", {
						mask: `url(#${m})`,
						children: [
							[
								92,
								93,
								178,
								"#ffffff"
							],
							[
								92,
								160.6,
								178,
								"#ffffff"
							],
							[
								214,
								160.6,
								56,
								"#dcc8ff"
							],
							[
								211,
								160.6,
								6,
								"#9046ff"
							],
							[
								92,
								228.2,
								178,
								"#ffffff"
							],
							[
								92,
								295.8,
								178,
								"#ffffff"
							],
							[
								188,
								295.8,
								82,
								"#ffffff"
							],
							[
								185,
								295.8,
								6,
								"#9046ff"
							],
							[
								92,
								363.4,
								178,
								"#ffffff"
							]
						].map(([x, y, w, f], i) => /* @__PURE__ */ jsx("rect", {
							x,
							y,
							width: w,
							height: "55.6",
							fill: f
						}, i))
					}),
					CELLS.map(([x, y, f], i) => /* @__PURE__ */ jsx("rect", {
						x,
						y,
						width: "13.7",
						height: "13.7",
						rx: "3.7",
						fill: f
					}, i)),
					/* @__PURE__ */ jsx("g", {
						transform: "translate(30 0)",
						children: /* @__PURE__ */ jsx("g", {
							mask: `url(#${t})`,
							children: /* @__PURE__ */ jsx("rect", {
								width: "512",
								height: "512",
								fill: "#2a0e6e"
							})
						})
					}),
					/* @__PURE__ */ jsx("line", {
						x1: "285.0",
						y1: "78",
						x2: "285.0",
						y2: "426",
						stroke: "#2a0e6e",
						strokeWidth: "7",
						strokeLinecap: "round"
					}),
					/* @__PURE__ */ jsx("path", {
						d: "M264.0 42 h42 a8 8 0 0 1 8 8 v11 a8 8 0 0 1 -3 6.2 l-21 17 a8 8 0 0 1 -10 0 l-21 -17 a8 8 0 0 1 -3 -6.2 v-11 a8 8 0 0 1 8 -8 z",
						fill: "#2a0e6e"
					})
				]
			})]
		})]
	});
}
// src/model/fake.ts
var FAKE_SETUP_BUSY = {
	ready: false,
	readyLine: "",
	rows: [
		{
			id: "engine",
			label: "Video engine",
			state: "ready",
			version: "0.9.81",
			size_mb: 60,
			message: "",
			progress: 0,
			optional: false,
			actions: []
		},
		{
			id: "ffmpeg",
			label: "FFmpeg",
			state: "installing",
			version: "9.1",
			size_mb: 78,
			message: "Downloading · 42 of 78 MB",
			progress: .54,
			optional: false,
			actions: ["cancel"]
		},
		{
			id: "browser",
			label: "Browser",
			state: "missing",
			version: "",
			size_mb: 96,
			message: "No Chrome found. Installs Chrome's headless shell for rendering.",
			progress: 0,
			optional: false,
			actions: ["install"]
		},
		{
			id: "node",
			label: "Node",
			state: "ready",
			version: "22.11",
			size_mb: 0,
			message: "Found Node 22.11 at /opt/homebrew/bin/node.",
			progress: 0,
			optional: false,
			actions: []
		},
		{
			id: "voice",
			label: "Voice and music",
			state: "optional",
			version: "",
			size_mb: 0,
			message: "Narration, music and sound effects. Add your ElevenLabs key in Settings.",
			progress: 0,
			optional: true,
			actions: []
		},
		{
			id: "local-voices",
			label: "Local voices",
			state: "optional",
			version: "",
			size_mb: 0,
			message: "Coming soon",
			progress: 0,
			optional: true,
			actions: []
		},
		{
			id: "captions",
			label: "Captions",
			state: "optional",
			version: "",
			size_mb: 0,
			message: "Coming soon",
			progress: 0,
			optional: true,
			actions: []
		}
	],
	test: {
		state: "idle",
		progress: 0,
		message: "",
		output: ""
	}
};
({ ...FAKE_SETUP_BUSY }), FAKE_SETUP_BUSY.rows.map((r) => r.optional ? r : {
	...r,
	state: "ready",
	progress: 0,
	actions: [],
	message: r.id === "node" ? r.message : ""
});
var FAKE_PROJECTS = [
	{
		id: "solar",
		title: "Why solar got cheap",
		length: 48,
		ratio: "16:9",
		style: "Data Story",
		lastRender: "Rendered 2 h ago · MP4 high",
		art: "bars"
	},
	{
		id: "q3",
		title: "Q3 in 60 seconds",
		length: 60,
		ratio: "9:16",
		style: "Data Story",
		lastRender: "Rendered yesterday · MP4 standard",
		art: "big"
	},
	{
		id: "sync",
		title: "How our sync works",
		length: 92,
		ratio: "16:9",
		style: "Product Walkthrough",
		lastRender: "Not rendered yet",
		art: "ui"
	},
	{
		id: "week",
		title: "Your first week",
		length: 130,
		ratio: "16:9",
		style: "Moodboard",
		lastRender: "Rendered Nov 18 · MP4 standard",
		art: "board"
	},
	{
		id: "rain",
		title: "The keyboard mistake",
		length: 24,
		ratio: "9:16",
		style: "Paper Trail",
		lastRender: "Draft · 3 open notes",
		art: "paper"
	}
];
/** The four built-in styles shipped in styles/ (spec 05). Only these are shown. */
var BUILTIN_STYLE_IDS = [
	"moodboard",
	"product-walkthrough",
	"data-story",
	"paper-trail"
];
/** The app's API root (the same as `API_BASE` in api.ts, which imports this file). */
var API = "/api/apps/motioncut";
var FAKE_STYLES = [
	{
		id: "moodboard",
		name: "Moodboard",
		builtIn: true,
		sample: `${API}/styles/moodboard/sample.mp4`,
		poster: `${API}/styles/moodboard/thumb.png`,
		art: "board"
	},
	{
		id: "product-walkthrough",
		name: "Product Walkthrough",
		builtIn: true,
		sample: `${API}/styles/product-walkthrough/sample.mp4`,
		poster: `${API}/styles/product-walkthrough/thumb.png`,
		art: "ui"
	},
	{
		id: "data-story",
		name: "Data Story",
		builtIn: true,
		sample: `${API}/styles/data-story/sample.mp4`,
		poster: `${API}/styles/data-story/thumb.png`,
		art: "bars"
	},
	{
		id: "paper-trail",
		name: "Paper Trail",
		builtIn: true,
		sample: `${API}/styles/paper-trail/sample.mp4`,
		poster: `${API}/styles/paper-trail/thumb.png`,
		art: "paper"
	}
];
// src/model/api.ts
var API_BASE = "/api/apps/motioncut";
var sameOrigin = { async raw(path, init) {
	const r = await fetch(path, {
		credentials: "same-origin",
		...init
	});
	if (!r.ok) {
		const body = await r.text().catch(() => r.statusText);
		throw Object.assign(/* @__PURE__ */ new Error(`HTTP ${r.status}`), {
			status: r.status,
			body
		});
	}
	return r;
} };
var transport = sameOrigin;
var fakeMode = false;
function setTransport(next) {
	transport = next ?? sameOrigin;
}
/** True only in the local harness, where sample data is the point and needs no notice. */
function isHarness() {
	return fakeMode;
}
var ApiError = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.status = status;
	}
};
function statusOf(err) {
	return err && typeof err === "object" && typeof err.status === "number" ? err.status : 0;
}
/** The backend's own `error` text when it sent the JSON contract, else the status. */
function messageOf(err) {
	const body = err?.body;
	if (typeof body === "string") try {
		const parsed = JSON.parse(body);
		if (parsed && typeof parsed.error === "string") return parsed.error;
	} catch {}
	const s = statusOf(err);
	return s ? `The app answered ${s}.` : "Kiro Crew could not be reached.";
}
async function call(path, init) {
	try {
		const res = await transport.raw(`${API_BASE}${path}`, init);
		if (res.status === 204) return void 0;
		return await res.json();
	} catch (err) {
		throw new ApiError(messageOf(err), statusOf(err));
	}
}
var missing = (err) => err instanceof ApiError && (err.status === 404 || err.status === 405);
async function withFallback(path, fake) {
	if (fakeMode) return {
		data: fake(),
		demo: true
	};
	try {
		return {
			data: await call(path),
			demo: false
		};
	} catch (err) {
		if (missing(err)) return {
			data: fake(),
			demo: true
		};
		throw err;
	}
}
function post(path, body) {
	return call(path, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: body === void 0 ? void 0 : JSON.stringify(body)
	});
}
/** A write that is a no-op in demo mode (the route is not there yet). */
async function act(demo, path, body) {
	if (demo || fakeMode) return void 0;
	return post(path, body);
}
var clone = (v) => JSON.parse(JSON.stringify(v));
var fakeSetup = FAKE_SETUP_BUSY;
var setup = {
	status: () => withFallback("/setup/status", () => clone(fakeSetup)),
	install: (demo, row) => act(demo, `/setup/${encodeURIComponent(row)}/install`),
	cancel: (demo, row) => act(demo, `/setup/${encodeURIComponent(row)}/cancel`),
	useSystemFfmpeg: (demo) => act(demo, "/setup/ffmpeg/use-system")
};
var fakeProjects = FAKE_PROJECTS;
var RATIOS$1 = [
	"16:9",
	"9:16",
	"1:1",
	"4:5"
];
var asRatio$1 = (r) => RATIOS$1.includes(r) ? r : "16:9";
var styleName$2 = (id) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
function renderLine(r) {
	if (!r) return "Not rendered yet";
	if (typeof r === "string") return r;
	return ["Rendered", [r.format?.toUpperCase(), r.quality].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
}
/** The project's own still (written by its first snapshot), else its style's thumbnail. */
function posterOf(c) {
	if (c.poster) return `${fileUrl(c.id, c.poster)}?v=${encodeURIComponent(c.updatedAt ?? "")}`;
	return c.style ? `${API_BASE}/styles/${encodeURIComponent(c.style)}/thumb.png` : void 0;
}
function fromCard(c) {
	return {
		id: c.id,
		title: c.title || c.id,
		length: c.duration ?? 0,
		ratio: asRatio$1(c.ratio),
		style: styleName$2(c.style ?? ""),
		lastRender: renderLine(c.lastRender),
		poster: posterOf(c),
		linked: !!c.chat?.slotKey,
		updatedAt: c.updatedAt
	};
}
var projects = {
	list: async () => {
		const a = await withFallback("/projects", () => clone(fakeProjects));
		return a.demo ? a : {
			demo: false,
			data: (a.data.projects ?? []).map(fromCard)
		};
	},
	/** Ties a project to a chat (the Video tab's "Show here"); `slotKey` is the chat's session key. */
	link: (id, slotKey) => send("PUT", `/projects/${encodeURIComponent(id)}/chat`, {
		slotKey,
		agent: ""
	}),
	/** Moves the project to Motioncut's deleted-projects folder, cleared after `days`. 409 while a job runs. */
	remove: (id) => send("DELETE", `/projects/${encodeURIComponent(id)}`)
};
var fakeRoute = null;
async function send(method, path, body) {
	if (fakeMode && fakeRoute) try {
		return structuredClone(fakeRoute(method, path, body));
	} catch (err) {
		throw new ApiError(err.message, 400);
	}
	return call(path, body === void 0 && method === "GET" ? void 0 : {
		method,
		headers: { "Content-Type": "application/json" },
		body: body === void 0 ? void 0 : JSON.stringify(body)
	});
}
var at = (id) => `/projects/${encodeURIComponent(id)}`;
/** URL of a project file, for the player and stills (read only, served by the app). */
var fileUrl = (id, rel) => `${API_BASE}${at(id)}/files/${rel.split("/").map(encodeURIComponent).join("/")}`;
var PLAYER_URL = `${API_BASE}/player/hyperframes-player.js`;
`${API_BASE}`;
/** Spec 03's routes. Each write answers with the new state, so the page re-reads less. */
var editor = {
	read: (id) => send("GET", at(id)),
	changed: (id) => send("GET", `${at(id)}/changed`),
	timeline: (id) => send("GET", `${at(id)}/timeline`),
	edit: (id, body) => send("POST", `${at(id)}/timeline`, body),
	undo: (id) => send("POST", `${at(id)}/undo`),
	variables: (id) => send("GET", `${at(id)}/variables`),
	setVariables: (id, values) => send("PUT", `${at(id)}/variables`, { values }),
	order: (id, order) => send("PUT", `${at(id)}/scenes/order`, { order }),
	text: (id, file, element, text) => send("PUT", `${at(id)}/text`, {
		file,
		id: element,
		text
	}),
	notes: (id) => send("GET", `${at(id)}/notes`),
	addNote: (id, body) => send("POST", `${at(id)}/notes`, body),
	removeNote: (id, note) => send("POST", `${at(id)}/notes/${encodeURIComponent(note)}/remove`),
	sendNotes: (id) => send("POST", `${at(id)}/notes/send`),
	render: (id, body) => send("POST", `${at(id)}/render`, body),
	renders: (id) => send("GET", `${at(id)}/renders`),
	reveal: (id, n) => send("POST", `${at(id)}/renders/${n}/reveal`),
	/** Render n's file as a download (an anchor `href`, not a fetch: renders can be hundreds of MB). PNG frames come zipped. */
	downloadUrl: (id, n) => `${API_BASE}${at(id)}/renders/${n}/download`,
	jobs: (id) => send("GET", `${at(id)}/jobs`).then((a) => Array.isArray(a) ? a : a.jobs ?? []),
	job: (id, job) => send("GET", `${at(id)}/jobs/${encodeURIComponent(job)}`),
	cancel: (id, job) => send("POST", `${at(id)}/jobs/${encodeURIComponent(job)}/cancel`),
	/** A scene's fields (its words, pictures and options) and their values in this video. */
	sceneFields: (id, scene) => send("GET", `${at(id)}/scenes/${encodeURIComponent(scene)}/fields`),
	setSceneFields: (id, scene, values) => send("PUT", `${at(id)}/scenes/${encodeURIComponent(scene)}/fields`, { values }),
	/** The Files panel: assets/, audio/, compositions/, renders/. */
	files: (id) => send("GET", `${at(id)}/files`),
	/** Adds files to assets/ (or a folder inside it). Answers what was saved, renamed if the name was taken. */
	addFiles: async (id, files, folder = "assets") => {
		if (fakeMode && fakeRoute) return send("POST", `${at(id)}/files`, {
			folder,
			names: files.map((f) => [f.name, f.size])
		});
		const form = new FormData();
		form.append("folder", folder);
		for (const f of files) form.append("file", f, f.name);
		return call(`${at(id)}/files`, {
			method: "POST",
			body: form
		});
	},
	removeFile: (id, path) => send("POST", `${at(id)}/files/remove`, { path }),
	/** The raw text of a project file (index.html, a scene), for scene lines and text edits. */
	source: async (id, rel) => {
		if (fakeMode) {
			const r = await fetch(fileUrl(id, rel));
			return r.ok ? r.text() : "";
		}
		return (await transport.raw(fileUrl(id, rel))).text();
	}
};
var voice = {
	read: () => send("GET", "/settings/voice"),
	save: (changes) => send("PUT", "/settings/voice", changes),
	voices: (provider) => send("GET", `/settings/voice/voices?provider=${provider}`),
	/** The key goes in once; no answer ever carries it back. */
	saveKey: (key) => send("POST", "/settings/elevenlabs/key", { key }),
	removeKey: () => send("DELETE", "/settings/elevenlabs/key"),
	testKey: () => send("POST", "/settings/elevenlabs/test")
};
var draftAt = (id) => `/styles/learn/${encodeURIComponent(id)}`;
/** The browser keeps the draft that was open, so coming back to Motioncut can reopen it. */
var OPEN_DRAFT = "motioncut.openDraft";
var openDraft = {
	get: () => {
		try {
			return localStorage.getItem(OPEN_DRAFT) ?? "";
		} catch {
			return "";
		}
	},
	set: (id) => {
		try {
			if (id) localStorage.setItem(OPEN_DRAFT, id);
			else localStorage.removeItem(OPEN_DRAFT);
		} catch {}
	}
};
var learn = {
	/** Upload the dropped file (multipart field `video`). */
	drop: async (file, signal) => {
		if (fakeMode && fakeRoute) {
			await new Promise((ok) => setTimeout(ok, 1200));
			if (signal?.aborted) throw new ApiError("The upload was cancelled.", 0);
			return send("POST", "/styles/learn", { name: file.name });
		}
		const form = new FormData();
		form.append("video", file, file.name);
		return call("/styles/learn", {
			method: "POST",
			body: form,
			signal
		});
	},
	/** The upload limit the backend enforces (`styles_user.MAX_VIDEO`). */
	maxVideo: 2 * 1024 ** 3,
	dropPath: (path) => send("POST", "/styles/learn", { path }),
	create: (from, title) => send("POST", "/styles/learn/new", {
		...from ? { from } : {},
		...title ? { title } : {}
	}),
	fonts: () => send("GET", "/styles/learn/fonts"),
	read: (id) => send("GET", draftAt(id)),
	tokens: (id, tokens) => send("PUT", `${draftAt(id)}/tokens`, { tokens }),
	analyze: (id) => send("POST", `${draftAt(id)}/analyze`),
	compare: (id) => send("POST", `${draftAt(id)}/compare`, {}),
	save: (id, name, keepVideo) => send("POST", `${draftAt(id)}/save`, {
		name,
		keepVideo
	}),
	/** Unsaved drafts, newest first (Home's Style drafts row). */
	drafts: () => send("GET", "/styles/learn/drafts").then((a) => a.drafts ?? []),
	/** Deletes the draft and its copied video. 409 while measuring or comparing. */
	discard: (id) => send("DELETE", draftAt(id)),
	deleteVideo: (id) => send("DELETE", `${draftAt(id)}/video`),
	deleteStyle: (id) => send("DELETE", `/styles/mine/${encodeURIComponent(id)}`),
	stillUrl: (id, name) => `${API_BASE}${draftAt(id)}/stills/${encodeURIComponent(name)}`,
	setChat: (id, slotKey, agent) => send("PUT", `${at(id)}/chat`, {
		slotKey,
		agent
	})
};
/** Built-ins are cut to the four shipped styles; learned styles all show. */
function shownStyles(list) {
	const order = BUILTIN_STYLE_IDS;
	return [...list.filter((s) => s.builtIn && order.includes(s.id)).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)), ...list.filter((s) => !s.builtIn)];
}
var styles = { list: async () => {
	if (fakeMode && fakeRoute) return {
		data: shownStyles(await send("GET", "/styles")),
		demo: true
	};
	const a = await withFallback("/styles", () => clone(FAKE_STYLES));
	return {
		...a,
		data: shownStyles(a.data)
	};
} };
// src/host.ts
/**
* Starting and opening chats.
*
* Specs 02 and 03 want a known chat key per project: `createChat({ slotKey, agent,
* title })`, then `openChat({ slotKey })`. `createChat` is not in every host's
* module, and a NAMED import of a missing export breaks the whole bundle at link
* time, so it is read off a namespace import. Without it the page falls back to
* an `openChat` launch on the agent (with NEW_CHAT), which starts the chat but
* returns no key.
*/
var AGENTS = {
	guided: "motioncut-director",
	quick: "motioncut-quick",
	style: "motioncut-stylist"
};
/**
* Extra options for every launch that opens a NEW chat on one of our agents.
* Kiro Crew only routes a launch to `/chat?new=1`, the intake that reads `agent`,
* when it carries `autoSend: false`, a `memoryMode` or `sessionFolder: false`;
* otherwise it opens plain `/chat` and the agent is dropped (the session runs the
* default agent). PPTX Maker launches its agents the same way.
*/
var NEW_CHAT = {
	memoryMode: "persistent",
	sessionFolder: false
};
var createChat = "createChat" in sdk && typeof sdk.createChat === "function" ? sdk.createChat : void 0;
function useStartChat() {
	const { openChat } = useChatLauncher();
	return useCallback(async (mode, title) => {
		const agent = AGENTS[mode];
		if (!createChat) {
			openChat({
				agent,
				...NEW_CHAT
			});
			return;
		}
		const made = await createChat({
			agent,
			title
		});
		const slotKey = made && (made.slotKey ?? made.key) || void 0;
		if (!slotKey) {
			openChat({
				agent,
				...NEW_CHAT
			});
			return;
		}
		openChat({ slotKey });
	}, [openChat]);
}
/**
* Open the project's own chat, or a new director chat when it has none yet. A new
* chat does not know the project, so its first message names it (title and id);
* the user then ties the chat to the project from its Video tab.
*/
function useOpenProjectChat(project) {
	const { openChat } = useChatLauncher();
	const id = project?.id;
	const title = project?.title;
	return useCallback((slotKey, message) => {
		if (slotKey) {
			openChat(message ? {
				slotKey,
				message
			} : { slotKey });
			return;
		}
		const text = `${id ? `Motioncut project “${title || id}” (id ${id}). ` : ""}${message ?? (id ? "Read it with project_read, then ask me what to change." : "")}`.trim();
		openChat(text ? {
			agent: AGENTS.guided,
			message: text,
			autoSend: false,
			...NEW_CHAT
		} : {
			agent: AGENTS.guided,
			...NEW_CHAT
		});
	}, [
		openChat,
		id,
		title
	]);
}
/**
* The stylist chat for a style draft (spec 06): reuse the draft's chat, or start
* one, store its key on the draft, and open it with the draft id in the first message.
*/
function useOpenDraftChat(setChat) {
	const { openChat } = useChatLauncher();
	return useCallback(async (draftId, slotKey, title) => {
		const agent = AGENTS.style;
		if (slotKey) {
			openChat({ slotKey });
			return;
		}
		const message = `Help me tune the style draft ${draftId}. Look at the measured video and the sample, then suggest changes.`;
		const made = createChat ? await createChat({
			agent,
			title
		}) : void 0;
		const key = made && (made.slotKey ?? made.key) || void 0;
		if (!key) {
			openChat({
				agent,
				message,
				autoSend: false,
				...NEW_CHAT
			});
			return;
		}
		await setChat(draftId, key, agent);
		openChat({
			slotKey: key,
			message,
			autoSend: false
		});
	}, [openChat, setChat]);
}
// src/parts/icons.tsx
/** The lab's 24-px stroke icons. Each is decorative; its button carries the name. */
var PATHS = {
	chat: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", { d: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.2c-.5.4-1.3 0-1.3-.6V17h0A1.5 1.5 0 0 1 4 15.5z" }), /* @__PURE__ */ jsx("path", { d: "M8.5 10.5h7M8.5 13.5h4" })] }),
	play: /* @__PURE__ */ jsx("path", {
		d: "M7 5l12 7-12 7z",
		fill: "currentColor"
	}),
	pause: /* @__PURE__ */ jsx("path", { d: "M8 5v14M16 5v14" }),
	back: /* @__PURE__ */ jsx("path", { d: "M15 6l-6 6 6 6" }),
	fwd: /* @__PURE__ */ jsx("path", { d: "M9 6l6 6-6 6" }),
	route: /* @__PURE__ */ jsx("path", { d: "M5 5h9a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8h9" }),
	bolt: /* @__PURE__ */ jsx("path", { d: "M13 3L5 13h6l-1 8 8-10h-6z" }),
	eye: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", { d: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" }), /* @__PURE__ */ jsx("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] }),
	plus: /* @__PURE__ */ jsx("path", { d: "M12 5v14M5 12h14" }),
	pin: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", { d: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" }), /* @__PURE__ */ jsx("circle", {
		cx: "12",
		cy: "9.5",
		r: "2.5"
	})] }),
	pen: /* @__PURE__ */ jsx("path", { d: "M4 20l4-1 11-11-3-3L5 16z" }),
	cut: /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("circle", {
			cx: "6",
			cy: "6",
			r: "3"
		}),
		/* @__PURE__ */ jsx("circle", {
			cx: "6",
			cy: "18",
			r: "3"
		}),
		/* @__PURE__ */ jsx("path", { d: "M8.5 7.5L20 19M8.5 16.5L20 5" })
	] }),
	down: /* @__PURE__ */ jsx("path", { d: "M12 4v11M7 10l5 5 5-5M5 20h14" }),
	send: /* @__PURE__ */ jsx("path", { d: "M4 12l16-8-6 16-2-7z" }),
	x: /* @__PURE__ */ jsx("path", { d: "M6 6l12 12M18 6L6 18" }),
	chev: /* @__PURE__ */ jsx("path", { d: "M6 9l6 6 6-6" }),
	wave: /* @__PURE__ */ jsx("path", { d: "M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" }),
	more: /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("circle", {
			cx: "5",
			cy: "12",
			r: "1"
		}),
		/* @__PURE__ */ jsx("circle", {
			cx: "12",
			cy: "12",
			r: "1"
		}),
		/* @__PURE__ */ jsx("circle", {
			cx: "19",
			cy: "12",
			r: "1"
		})
	] }),
	cursor: /* @__PURE__ */ jsx("path", { d: "M5 3l14 7.5-6 1.8-2.6 6.2z" }),
	comment: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", { d: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.2c-.5.4-1.3 0-1.3-.6V17h0A1.5 1.5 0 0 1 4 15.5z" }), /* @__PURE__ */ jsx("path", { d: "M12 7.5v6M9 10.5h6" })] }),
	folder: /* @__PURE__ */ jsx("path", { d: "M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" }),
	file: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("path", { d: "M6 3h8l4 4v14H6z" }), /* @__PURE__ */ jsx("path", { d: "M14 3v4h4" })] }),
	image: /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("rect", {
			x: "3.5",
			y: "4.5",
			width: "17",
			height: "15",
			rx: "1.5"
		}),
		/* @__PURE__ */ jsx("circle", {
			cx: "9",
			cy: "10",
			r: "1.8"
		}),
		/* @__PURE__ */ jsx("path", { d: "M4 18l5.5-5.5 4 4 2.5-2.5 4 4" })
	] }),
	film: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("rect", {
		x: "3.5",
		y: "5",
		width: "17",
		height: "14",
		rx: "1.5"
	}), /* @__PURE__ */ jsx("path", { d: "M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4" })] }),
	music: /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("path", { d: "M9 17.5V5.5l10-2v12" }),
		/* @__PURE__ */ jsx("circle", {
			cx: "6.5",
			cy: "17.5",
			r: "2.5"
		}),
		/* @__PURE__ */ jsx("circle", {
			cx: "16.5",
			cy: "15.5",
			r: "2.5"
		})
	] }),
	font: /* @__PURE__ */ jsx("path", { d: "M5 19l5.5-14h3L19 19M7.5 13.5h9" }),
	search: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("circle", {
		cx: "11",
		cy: "11",
		r: "6"
	}), /* @__PURE__ */ jsx("path", { d: "M20 20l-4.5-4.5" })] }),
	trash: /* @__PURE__ */ jsx("path", { d: "M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" }),
	minus: /* @__PURE__ */ jsx("path", { d: "M5 12h14" }),
	safe: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("rect", {
		x: "3",
		y: "5",
		width: "18",
		height: "14",
		rx: "1.5",
		strokeDasharray: "2.5 2"
	}), /* @__PURE__ */ jsx("rect", {
		x: "7",
		y: "8.5",
		width: "10",
		height: "7",
		rx: "1"
	})] })
};
function Icon({ name }) {
	return /* @__PURE__ */ jsx("svg", {
		className: "i",
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		focusable: "false",
		children: PATHS[name]
	});
}
// src/parts/Button.tsx
/** Button: primary (accent), secondary (bordered) or quiet (no border). An icon-only button needs `aria-label`. */
var Button = forwardRef(function Button({ kind = "secondary", icon, iconEnd, children, className = "", type = "button", ...rest }, ref) {
	const cls = [
		"btn",
		kind === "primary" ? "primary" : kind === "quiet" ? "ghost" : "",
		!children ? "icon" : "",
		className
	].filter(Boolean).join(" ");
	return /* @__PURE__ */ jsxs("button", {
		ref,
		type,
		className: cls,
		...rest,
		children: [
			icon && /* @__PURE__ */ jsx(Icon, { name: icon }),
			children,
			iconEnd && /* @__PURE__ */ jsx(Icon, { name: iconEnd })
		]
	});
});
// src/parts/Choice.tsx
/** Arrow keys move between options in a group (shared by Segmented and Tabs). */
function arrowKeys(options, value, onChange, box) {
	return (e) => {
		const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		const next = (Math.max(0, options.findIndex((o) => o.value === value)) + step + options.length) % options.length;
		onChange(options[next].value);
		(box?.querySelectorAll("button")[next])?.focus();
	};
}
/** A small segmented switch (ratio, format, quality, fps). One value at a time. */
function Segmented({ label, options, value, onChange }) {
	const box = useRef(null);
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		className: "seg-ui",
		role: "radiogroup",
		"aria-label": label,
		onKeyDown: arrowKeys(options, value, onChange, box.current),
		children: options.map((o) => /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "radio",
			"aria-checked": o.value === value,
			tabIndex: o.value === value ? 0 : -1,
			onClick: () => onChange(o.value),
			children: o.label
		}, o.value))
	});
}
/** Tabs with the D2 dotted pixel underline on the active one. */
function Tabs({ label, options, value, onChange }) {
	const box = useRef(null);
	return /* @__PURE__ */ jsx("div", {
		ref: box,
		className: "tabs",
		role: "tablist",
		"aria-label": label,
		onKeyDown: arrowKeys(options, value, onChange, box.current),
		children: options.map((o) => /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "tab",
			"aria-selected": o.value === value,
			tabIndex: o.value === value ? 0 : -1,
			onClick: () => onChange(o.value),
			children: o.label
		}, o.value))
	});
}
// src/parts/Fields.tsx
/** A label above a control. */
function Labelled({ label, id, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "grp",
		children: [/* @__PURE__ */ jsx("label", {
			className: "label",
			htmlFor: id,
			children: label
		}), children]
	});
}
var Field = forwardRef(function Field({ label, className = "", ...rest }, ref) {
	const id = useId();
	return /* @__PURE__ */ jsx(Labelled, {
		label,
		id,
		children: /* @__PURE__ */ jsx("input", {
			ref,
			id,
			className: `field ${className}`,
			...rest
		})
	});
});
forwardRef(function TextArea({ label, className = "", ...rest }, ref) {
	const id = useId();
	return /* @__PURE__ */ jsx(Labelled, {
		label,
		id,
		children: /* @__PURE__ */ jsx("textarea", {
			ref,
			id,
			className: `field ${className}`,
			...rest
		})
	});
});
/** A secret field: hidden by default, with a Show / Hide switch. */
var PasswordField = forwardRef(function PasswordField({ label, className = "", ...rest }, ref) {
	const id = useId();
	const [shown, setShown] = useState(false);
	return /* @__PURE__ */ jsx(Labelled, {
		label,
		id,
		children: /* @__PURE__ */ jsxs("div", {
			className: "pass",
			children: [/* @__PURE__ */ jsx("input", {
				ref,
				id,
				type: shown ? "text" : "password",
				autoComplete: "off",
				spellCheck: false,
				className: `field ${className}`,
				...rest
			}), /* @__PURE__ */ jsx(Button, {
				kind: "quiet",
				onClick: () => setShown((s) => !s),
				"aria-pressed": shown,
				children: shown ? "Hide" : "Show"
			})]
		})
	});
});
function Select({ label, value, options, onChange, hideLabel = false }) {
	const id = useId();
	const control = /* @__PURE__ */ jsxs("div", {
		className: "select-wrap",
		children: [/* @__PURE__ */ jsx("select", {
			id,
			className: "field",
			value,
			"aria-label": hideLabel ? label : void 0,
			onChange: (e) => onChange(e.target.value),
			children: options.map((o) => /* @__PURE__ */ jsx("option", {
				value: o.value,
				children: o.label
			}, o.value))
		}), /* @__PURE__ */ jsx(Icon, { name: "chev" })]
	});
	return hideLabel ? control : /* @__PURE__ */ jsx(Labelled, {
		label,
		id,
		children: control
	});
}
function Slider({ label, value, min, max, step = 1, onChange }) {
	const id = useId();
	return /* @__PURE__ */ jsx(Labelled, {
		label,
		id,
		children: /* @__PURE__ */ jsx("input", {
			id,
			type: "range",
			className: "slider",
			value,
			min,
			max,
			step,
			onChange: (e) => onChange(Number(e.target.value))
		})
	});
}
// src/theme/tokens.ts
/**
* Light or dark from whatever the host reports. The host writes
* `<html data-theme="{colorTheme}-{mode}" data-mode="{mode}">` (for example
* `kiro-dark`), and its `useTheme().mode` passes `data-theme` through as is,
* so `mode` is often `kiro-dark`, not `dark`. Plain `dark` and `light` still work.
*/
function modeOf(raw) {
	return /(^|-)dark$/.test((raw ?? "").trim().toLowerCase()) ? "dark" : "light";
}
/** Colour roles, per theme. D's host colours plus what D2 adds. */
var COLORS = {
	light: {
		page: "#FFFFFF",
		surface: "#FFFFFF",
		sunk: "#F7F7F8",
		ink: "#19161D",
		"ink-2": "#4A464F",
		"ink-3": "#5E5966",
		line: "#E4E4E7",
		"line-strong": "#D4D4D8",
		green: "#DDF2D9",
		yellow: "#FBF2C6",
		blue: "#DCEBF8",
		lilac: "#ECE3FF",
		"green-ink": "#00703A",
		"yellow-ink": "#7A6700",
		"blue-ink": "#1D4F78",
		"lilac-ink": "#6A2FD6",
		accent: "#8E48FF",
		"accent-hover": "#7A35E0",
		"accent-ink": "#FFFFFF",
		"track-ink": "#19161D",
		"px-deep": "#5A22CC",
		"px-mid": "#B592FF",
		"px-pale": "#E6DAFF",
		"px-faint": "#EEEBF3",
		"px-bg": "#F4F0FC",
		"hero-a": "#8E48FF",
		"hero-b": "#7432E6",
		hi: "rgba(255,255,255,.9)",
		hair: "rgba(25,22,29,.04)",
		"primary-drop": "rgba(60,20,140,.18)",
		"frame-shadow": "rgba(0,0,0,.10)",
		"ready-opacity": ".9"
	},
	dark: {
		page: "#19161D",
		surface: "#211D25",
		sunk: "#28242E",
		ink: "#F2F1F4",
		"ink-2": "#DCDADF",
		"ink-3": "#938F9B",
		line: "#352F3D",
		"line-strong": "#4A464F",
		green: "#1E3A2A",
		yellow: "#3F3820",
		blue: "#1D3247",
		lilac: "#33264D",
		"green-ink": "#A9E4BF",
		"yellow-ink": "#EEDC98",
		"blue-ink": "#B8D7F2",
		"lilac-ink": "#D6BFFF",
		accent: "#9F63FF",
		"accent-hover": "#8E48FF",
		"accent-ink": "#FFFFFF",
		"track-ink": "#F2F1F4",
		"px-deep": "#3B148F",
		"px-mid": "#7E52DB",
		"px-pale": "#C7B1FF",
		"px-faint": "#2C2733",
		"px-bg": "#2A2232",
		"hero-a": "#6F33DB",
		"hero-b": "#5524B5",
		hi: "rgba(255,255,255,.05)",
		hair: "rgba(0,0,0,.25)",
		"primary-drop": "rgba(0,0,0,.3)",
		"frame-shadow": "rgba(0,0,0,.35)",
		"ready-opacity": ".18"
	}
};
/** Sizes, type, radius and motion. Same in both themes. */
var SIZES = {
	"r-lg": "14px",
	"r-md": "10px",
	"r-sm": "8px",
	gap: "14px",
	pad: "16px",
	"t-display": "30px",
	"t-h1": "22px",
	"t-h2": "15px",
	"t-body": "14px",
	"t-small": "13px",
	"t-micro": "12px",
	"w-display": "800",
	"w-head": "700",
	"w-body": "400",
	dur: "150ms",
	font: "-apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, sans-serif",
	"font-display": "\"Urbanist\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, sans-serif",
	"font-mono": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
};
/** The dither pattern's numbers (CHOICES.md, "Pattern rules"). */
var PIXELS = {
	fpsIntervalMs: 33,
	hero: {
		pitch: 10,
		square: 7,
		quietW: 760,
		quietH: 190,
		paleMax: .72,
		deepMax: .55
	},
	prog: {
		pitch: 5,
		square: 3.5,
		edge: .07
	},
	build: {
		pitch: 3,
		square: 2.3,
		cycle: 12,
		fill: 8,
		still: .6
	},
	ready: {
		pitch: 6,
		square: 4
	},
	mark: {
		pitch: 4,
		square: 3
	},
	skel: {
		pitch: 6,
		square: 4
	}
};
function block(vars) {
	return Object.entries(vars).map(([k, v]) => `--${k}:${v};`).join("");
}
/** CSS custom properties for both themes, scoped to the app root. */
function tokenCss() {
	return `.mc{${block(SIZES)}--ring:color-mix(in srgb, var(--accent) 55%, transparent);}.mc[data-theme=light]{${block(COLORS.light)}}.mc[data-theme=dark]{${block(COLORS.dark)}}`;
}
// src/px/pixels.ts
/**
* The dither-pixel motif (D2 · Native+), ported from the design lab's engine.
*
* A 4×4 Bayer ordered dither on a square grid in host accent shades. Every cell
* is a square with a gap; a smooth field decides density and the Bayer matrix
* decides which cells turn on. At most ONE canvas animates at a time: the most
* visible registered canvas marked `anim`. Every other canvas draws one still
* frame. Under `prefers-reduced-motion: reduce` no loop runs at all, and a
* hidden tab pauses the loop.
*/
var BAYER = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
].map((v) => (v + .5) / 16);
var bay = (i, j) => BAYER[(j & 3) * 4 + (i & 3)];
var clamp$1 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
var smooth = (a, b, v) => {
	const x = clamp$1((v - a) / (b - a));
	return x * x * (3 - 2 * x);
};
function colors(el) {
	const cs = getComputedStyle(el);
	const g = (n) => cs.getPropertyValue(n).trim();
	return {
		deep: g("--px-deep"),
		mid: g("--px-mid"),
		pale: g("--px-pale"),
		faint: g("--px-faint"),
		bg: g("--px-bg"),
		a: g("--hero-a"),
		b: g("--hero-b"),
		accent: g("--accent"),
		onAccent: g("--accent-ink")
	};
}
var MODES = {
	hero(ctx, w, h, t, _e, C) {
		const { pitch: P, square: S, quietW, quietH, paleMax, deepMax } = PIXELS.hero;
		const g = ctx.createLinearGradient(0, 0, w, h);
		g.addColorStop(0, C.a);
		g.addColorStop(1, C.b);
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
		const cols = Math.ceil(w / P), rows = Math.ceil(h / P);
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			const x = i * P, y = j * P;
			const m = smooth(.28, 1, Math.max(x / quietW, y / quietH));
			if (smooth(.42, 1, (.5 + .5 * Math.sin(i * .075 - t * .22 + Math.sin(j * .11 + t * .12) * 1.4)) * (.6 + .4 * Math.sin(j * .09 + i * .02 + t * .07))) * paleMax * m > bay(i, j)) {
				ctx.fillStyle = C.pale;
				ctx.fillRect(x, y, S, S);
				continue;
			}
			if (smooth(.55, 1, .5 + .5 * Math.sin(i * .05 + j * .07 + t * .15 + 2)) * deepMax * m > bay(i + 1, j + 2)) {
				ctx.fillStyle = C.deep;
				ctx.fillRect(x, y, S, S);
			}
		}
	},
	prog(ctx, w, h, t, e, C, live) {
		const { pitch: P, square: S, edge } = PIXELS.prog;
		const p = e.p, cols = Math.floor(w / P), rows = Math.max(1, Math.floor((h + 1.5) / P));
		ctx.clearRect(0, 0, w, h);
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			const f = (i + .5) / cols;
			let d = (p - f) / edge + .5;
			if (live) d += .22 * Math.sin(i * .45 - t * 2.4 + j) * Math.exp(-(((f - p) / .06) ** 2));
			ctx.fillStyle = clamp$1(d) > bay(i, j) ? f < p - .08 ? C.accent : C.mid : C.faint;
			ctx.fillRect(i * P, j * P, S, S);
		}
	},
	build(ctx, w, h, t, _e, C, live) {
		const { pitch: P, square: S, cycle, fill, still } = PIXELS.build;
		const cols = Math.ceil(w / P), rows = Math.ceil(h / P);
		const ph = live ? t % cycle : still * fill / .85 - .15 * fill / .85;
		const p = Math.min(1, .15 + ph / fill * .85);
		const d = ph < fill ? 0 : ph < fill + 1 ? ph - fill : 1.01;
		ctx.clearRect(0, 0, w, h);
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			const b = bay(i, j);
			if (b < d) continue;
			ctx.fillStyle = C.bg;
			ctx.fillRect(i * P, j * P, P, P);
			const rf = 1 - (j + .5) / rows;
			const v = clamp$1((p * 1.15 - rf + .1 * Math.sin(i * .7 + t * 1.3)) * 3);
			if (d > 0 || v > b) {
				ctx.fillStyle = b < .5 ? C.pale : C.mid;
				ctx.fillRect(i * P, j * P, S, S);
			}
		}
	},
	ready(ctx, w, h, _t, _e, C) {
		const { pitch: P, square: S } = PIXELS.ready;
		const cols = Math.ceil(w / P), rows = Math.ceil(h / P);
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = C.pale;
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (smooth(.15, 1, i / cols) * .55 * (.7 + .3 * Math.sin(j * .9 + i * .13)) > bay(i, j)) ctx.fillRect(i * P, j * P, S, S);
	},
	mark(ctx, w, h, _t, _e, C) {
		const { pitch: P, square: S } = PIXELS.mark;
		const cols = Math.floor(w / P), rows = Math.floor(h / P);
		const ox = Math.floor((w - (cols * P - (P - S))) / 2), oy = Math.floor((h - (rows * P - (P - S))) / 2);
		const th = Math.max(3, rows - 4 | 1), tw = Math.round(th * .85), half = (th + 1) / 2;
		const rowW = (k) => Math.round((Math.min(k, th - 1 - k) + 1) * tw / half);
		const ty = Math.floor((rows - th) / 2), tx = Math.floor((cols - tw) / 2) + Math.round(tw / 6);
		ctx.clearRect(0, 0, w, h);
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			if ((i === 0 || i === cols - 1) && (j === 0 || j === rows - 1)) continue;
			const k = j - ty;
			ctx.fillStyle = k >= 0 && k < th && i >= tx && i < tx + rowW(k) ? C.onAccent : C.accent;
			ctx.fillRect(ox + i * P, oy + j * P, S, S);
		}
	},
	skel(ctx, w, h, _t, _e, C) {
		const { pitch: P, square: S } = PIXELS.skel;
		const cols = Math.ceil(w / P), rows = Math.ceil(h / P);
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = C.faint;
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (.12 + .45 * (1 - j / rows) * (i / cols) > bay(i, j)) ctx.fillRect(i * P, j * P, S, S);
	}
};
var entries = /* @__PURE__ */ new Set();
var live$1 = null;
var t = 0;
var last = 0;
var raf = 0;
var timer;
var listening = false;
var reduceQuery = () => typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
var reduce = () => !!reduceQuery()?.matches;
function draw(e, time, isLive) {
	const cv = e.cv;
	const w = cv.clientWidth, h = cv.clientHeight;
	if (!w || !h) return;
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
		cv.width = Math.round(w * dpr);
		cv.height = Math.round(h * dpr);
	}
	const ctx = cv.getContext("2d");
	if (!ctx) return;
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	MODES[e.mode](ctx, w, h, time, e, colors(cv), isLive);
}
function pickLive() {
	if (reduce()) return null;
	let best = null;
	let area = 0;
	for (const e of entries) {
		if (!e.anim) continue;
		const r = e.cv.getBoundingClientRect();
		const a = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
		if (a > area) {
			area = a;
			best = e;
		}
	}
	return best;
}
function loop(now) {
	raf = requestAnimationFrame(loop);
	if (!live$1 || document.hidden || now - last < PIXELS.fpsIntervalMs) return;
	t += Math.min(.1, (now - last) / 1e3);
	last = now;
	draw(live$1, t, true);
}
/** Re-pick the one live canvas and redraw every still. Cheap; call after layout or theme changes. */
function refresh() {
	live$1 = pickLive();
	for (const e of entries) draw(e, t, e === live$1);
	if (live$1 && !raf) {
		last = performance.now();
		raf = requestAnimationFrame(loop);
	}
	if (!live$1 && raf) {
		cancelAnimationFrame(raf);
		raf = 0;
	}
}
var later = () => {
	clearTimeout(timer);
	timer = setTimeout(refresh, 120);
};
function listen() {
	if (listening) return;
	listening = true;
	addEventListener("scroll", later, {
		passive: true,
		capture: true
	});
	addEventListener("resize", later);
	reduceQuery()?.addEventListener?.("change", refresh);
	document.addEventListener("visibilitychange", later);
}
function register(cv, mode, anim, p) {
	listen();
	const e = {
		cv,
		mode,
		anim,
		p
	};
	entries.add(e);
	later();
	draw(e, t, false);
	return () => {
		entries.delete(e);
		if (live$1 === e) live$1 = null;
		later();
	};
}
// src/parts/Px.tsx
/**
* One dither-pixel canvas. Decorative only (`aria-hidden`). `anim` marks it as a
* candidate for the single moving pattern; the engine decides which one moves.
*/
function Px({ mode, anim = false, p = 0, className = "", style }) {
	const ref = useRef(null);
	useEffect(() => {
		if (!ref.current) return;
		return register(ref.current, mode, anim, p);
	}, [
		mode,
		anim,
		p
	]);
	return /* @__PURE__ */ jsx("canvas", {
		ref,
		className: `px px-${mode} ${className}`,
		style,
		"aria-hidden": "true"
	});
}
// src/parts/Bits.tsx
/**
* Status line: one plain sentence, shown only when something needs attention.
* Renders nothing when there is nothing to say. No dot; tone comes from words.
*/
function StatusLine({ text, problem = false }) {
	if (!text) return null;
	return /* @__PURE__ */ jsx("p", {
		className: "status-line",
		role: "status",
		"data-tone": problem ? "problem" : void 0,
		children: text
	});
}
/**
* Progress: the D2 pixel strip (cells fill left to right). `anim` lets it be the
* screen's one moving pattern (setup rows); the render queue keeps it still.
*/
function Progress({ value, label, anim = false, style }) {
	const p = Math.max(0, Math.min(1, value));
	return /* @__PURE__ */ jsx("div", {
		role: "progressbar",
		"aria-label": label,
		"aria-valuemin": 0,
		"aria-valuemax": 100,
		"aria-valuenow": Math.round(p * 100),
		style: {
			gridColumn: "1 / -1",
			...style
		},
		children: /* @__PURE__ */ jsx(Px, {
			mode: "prog",
			p,
			anim
		})
	});
}
function Panel({ as: Tag = "div", className = "", children, ...rest }) {
	return /* @__PURE__ */ jsx(Tag, {
		className: `panel ${className}`,
		...rest,
		children
	});
}
/** Empty state: a still pixel mark, a title, one line, one action. */
function EmptyState({ title, text, action }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "panel empty",
		children: [
			/* @__PURE__ */ jsx(Px, { mode: "mark" }),
			/* @__PURE__ */ jsx("h3", {
				className: "h2",
				children: title
			}),
			/* @__PURE__ */ jsx("p", { children: text }),
			action
		]
	});
}
/** Card: poster frame, title and meta lines. A button when it opens something. */
function Card({ poster, title, meta, foot, onOpen }) {
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		className: "poster",
		children: poster
	}), /* @__PURE__ */ jsxs("div", {
		className: "meta",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "t trunc",
				children: title
			}),
			/* @__PURE__ */ jsx("div", {
				className: "m",
				children: meta
			}),
			foot && /* @__PURE__ */ jsx("div", {
				className: "r",
				children: foot
			})
		]
	})] });
	return onOpen ? /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "proj",
		onClick: onOpen,
		children: body
	}) : /* @__PURE__ */ jsx("article", {
		className: "proj",
		children: body
	});
}
/** A loading card: faint still pixels and three hairline bars. No shimmer. */
function SkeletonCard() {
	return /* @__PURE__ */ jsxs("article", {
		className: "proj skel",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ jsx("div", {
			className: "poster",
			children: /* @__PURE__ */ jsx(Px, { mode: "skel" })
		}), /* @__PURE__ */ jsxs("div", {
			className: "meta",
			children: [
				/* @__PURE__ */ jsx("i", {
					className: "sk",
					style: { width: "70%" }
				}),
				/* @__PURE__ */ jsx("i", {
					className: "sk",
					style: { width: "45%" }
				}),
				/* @__PURE__ */ jsx("i", {
					className: "sk",
					style: { width: "58%" }
				})
			]
		})]
	});
}
/** Modal dialog. Escape and the backdrop close it; focus moves in and back. */
function Dialog({ open, title, onClose, children, footer, theme, wide = false }) {
	const box = useRef(null);
	const close = useRef(onClose);
	close.current = onClose;
	useEffect(() => {
		if (!open) return;
		const before = document.activeElement;
		(box.current?.querySelector("input, select, textarea") ?? box.current?.querySelector("button"))?.focus();
		const onKey = (e) => e.key === "Escape" && close.current();
		addEventListener("keydown", onKey);
		return () => {
			removeEventListener("keydown", onKey);
			before?.focus?.();
		};
	}, [open]);
	if (!open) return null;
	return createPortal(/* @__PURE__ */ jsx("div", {
		className: "mc-layer",
		onMouseDown: (e) => e.target === e.currentTarget && close.current(),
		children: /* @__PURE__ */ jsx("div", {
			className: "mc",
			"data-theme": theme,
			children: /* @__PURE__ */ jsxs("div", {
				ref: box,
				className: wide ? "panel dialog wide" : "panel dialog",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": title,
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "h2",
						children: title
					}),
					children,
					/* @__PURE__ */ jsx("div", {
						className: "foot",
						children: footer ?? /* @__PURE__ */ jsx(Button, {
							onClick: onClose,
							children: "Close"
						})
					})
				]
			})
		})
	}), document.body);
}
/** A small menu for secondary actions, so they never sit in rows of pills. */
function Menu({ label, items }) {
	const [open, setOpen] = useState(false);
	const box = useRef(null);
	useEffect(() => {
		if (!open) return;
		box.current?.querySelector(".menu-list button")?.focus();
		const off = (e) => !box.current?.contains(e.target) && setOpen(false);
		addEventListener("mousedown", off);
		return () => removeEventListener("mousedown", off);
	}, [open]);
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		className: "menu",
		onKeyDown: (e) => {
			if (e.key === "Escape") {
				setOpen(false);
				box.current?.querySelector("button")?.focus();
			}
			if (e.key === "ArrowDown" || e.key === "ArrowUp") {
				const list = [...box.current?.querySelectorAll(".menu-list button") ?? []];
				if (!list.length) return;
				e.preventDefault();
				list[(list.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1) + list.length) % list.length].focus();
			}
		},
		children: [/* @__PURE__ */ jsx(Button, {
			kind: "quiet",
			icon: "more",
			"aria-label": label,
			"aria-haspopup": "menu",
			"aria-expanded": open,
			onClick: () => setOpen((o) => !o)
		}), open && /* @__PURE__ */ jsx("div", {
			className: "panel menu-list",
			role: "menu",
			"aria-label": label,
			children: items.map((it) => /* @__PURE__ */ jsx("button", {
				type: "button",
				role: "menuitem",
				onClick: () => {
					setOpen(false);
					it.onSelect();
				},
				children: it.label
			}, it.label))
		})]
	});
}
// src/editor/layout.ts
var NAMES = {
	graphics: "Scenes",
	captions: "Captions",
	audio: "Audio",
	video: "Video"
};
var MAX_INNER = 10;
/**
* One lane per top-level track (scenes, captions, audio), then one lane per
* timed element inside the selected scene (`file` is that scene's `src`).
*/
function lanes(tl, sceneSrc) {
	if (!tl) return [];
	const rows = tl.tracks.flatMap((t) => t.rows);
	const top = /* @__PURE__ */ new Map();
	for (const r of rows.filter((r) => !r.nested)) {
		const key = `${r.trackKind}:${r.trackIndex}`;
		if (!top.has(key)) top.set(key, {
			key,
			name: NAMES[r.trackKind] ?? cap(r.trackKind),
			rows: []
		});
		top.get(key).rows.push(r);
	}
	const host = rows.find((r) => !r.nested && r.src === sceneSrc);
	const inner = sceneSrc ? rows.filter((r) => r.nested && r.file === sceneSrc).slice(0, MAX_INNER).map((r) => ({
		key: r.ref,
		name: innerName(r, host?.id),
		rows: [r],
		inner: true
	})) : [];
	return [...top.values(), ...inner];
}
var cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : "Track";
/** "intro-stage" inside scene "intro" reads "Stage"; a label the agent wrote is kept. */
function innerName(r, sceneId) {
	if (r.label) return r.label;
	return cap((sceneId && r.id.startsWith(`${sceneId}-`) && r.id.length > sceneId.length + 1 ? r.id.slice(sceneId.length + 1) : r.id).replace(/[-_]+/g, " ").trim());
}
/**
* How far a drag may move a clip: never before 0 in the film, nor before 0 in its
* own file (an element inside a scene that starts at 0 there cannot go earlier).
*/
var moveDelta = (r, dx) => Math.max(-Math.min(r.start, r.absStart), dx);
/** Open notes in the order the tray and the preview pins number them: by time. */
var openNotes = (notes) => notes.filter((n) => n.status === "open").sort((a, b) => a.time - b.time);
var RATIO$1 = {
	"16:9": 16 / 9,
	"9:16": 9 / 16,
	"1:1": 1,
	"4:5": 4 / 5
};
/** A thumbnail box for the video's ratio whose long side is *side* px. */
function thumbBox(ratio, side) {
	const a = RATIO$1[ratio] ?? 16 / 9;
	return a >= 1 ? {
		width: side,
		height: Math.round(side / a)
	} : {
		width: Math.round(side * a),
		height: side
	};
}
/** A film time as the row's own file counts it (HyperFrames edits take file-local times). */
var localTime = (row, abs) => round$1(row.start + (abs - row.absStart));
var round$1 = (v) => Math.round(v * 100) / 100;
var HOST = /<div\b[^>]*\bdata-composition-src="[^"]*"[^>]*>/g;
var ATTR = /\b([a-z-]+)=("([^"]*)"|'([^']*)')/g;
var LINE_KEYS = [
	"headline",
	"title",
	"quote",
	"text",
	"tagline",
	"brand",
	"kicker"
];
var unescape = (s) => s.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** Scene lines and overlay marks from index.html's scene hosts. */
function sceneInfo(indexHtml) {
	const out = {};
	for (const tag of indexHtml.match(HOST) ?? []) {
		const attrs = {};
		for (const m of tag.matchAll(ATTR)) attrs[m[1]] = unescape(m[3] ?? m[4] ?? "");
		if (!attrs.id) continue;
		let values = {};
		try {
			values = JSON.parse(attrs["data-variable-values"] || "{}");
		} catch {}
		const key = LINE_KEYS.find((k) => typeof values[k] === "string" && values[k]);
		const first = Object.values(values).find((v) => typeof v === "string" && v);
		out[attrs.id] = {
			id: attrs.id,
			overlay: "data-track-kind" in attrs,
			line: String((key ? values[key] : first) ?? "")
		};
	}
	return out;
}
/** The scenes a card shows: hosts in film order, overlays left out. */
function sceneCards(hosts, info) {
	return hosts.filter((h) => !info[h.id]?.overlay).sort((a, b) => a.start - b.start);
}
/** The video's own colour for `id`, for scene stills drawn in the video's palette. */
var varColor = (vars, id, fallback) => {
	const v = vars.find((x) => x.id === id && x.type === "color");
	return typeof v?.default === "string" ? v.default : fallback;
};
/** "12.4 MB" */
function bytes(n) {
	if (!n) return "0 B";
	const u = [
		"B",
		"KB",
		"MB",
		"GB"
	];
	const i = Math.min(u.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
	return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
}
// src/editor/styleVars.ts
var opts = (...pairs) => pairs.map(([value, label]) => ({
	value,
	label
}));
var range = (min, max, step, unit) => ({
	kind: "range",
	min,
	max,
	step,
	unit
});
var EASE_IN = opts(["power1.in", "Gentle"], ["power2.in", "Smooth"], ["power3.in", "Strong"], ["power4.in", "Sharp"], ["sine.in", "Soft"], ["expo.in", "Snappy"], ["back.in", "Wind-up"], ["none", "Linear"]);
var EASE_OUT = opts(["power1.out", "Gentle"], ["power2.out", "Smooth"], ["power3.out", "Strong"], ["power4.out", "Sharp"], ["sine.out", "Soft"], ["expo.out", "Snappy"], ["back.out", "Overshoot"], ["elastic.out", "Bouncy"], ["none", "Linear"]);
var META = {
	"mc-bg": {
		name: "Background",
		hint: "Behind every scene",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-surface": {
		name: "Cards",
		hint: "Cards, panels and tiles",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-text": {
		name: "Text",
		hint: "Headlines and body words",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-muted": {
		name: "Soft text",
		hint: "Labels and small print",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-line": {
		name: "Lines",
		hint: "Rules, borders, arrows",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-accent": {
		name: "Accent",
		hint: "The one colour that stands out",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-on-accent": {
		name: "On accent",
		hint: "Words on accent fills",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-highlight": {
		name: "Highlight",
		hint: "Marker behind key words",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-on-highlight": {
		name: "On highlight",
		hint: "Words on the marker",
		group: "Colours",
		control: { kind: "color" }
	},
	"mc-font-display": {
		name: "Headline font",
		hint: "Titles, big numbers",
		group: "Type",
		control: { kind: "font" }
	},
	"mc-weight-display": {
		name: "Headline weight",
		hint: "How bold titles are",
		group: "Type",
		control: { kind: "weight" }
	},
	"mc-font-body": {
		name: "Body font",
		hint: "Everything else",
		group: "Type",
		control: { kind: "font" }
	},
	"mc-weight-body": {
		name: "Body weight",
		hint: "How bold body words are",
		group: "Type",
		control: { kind: "weight" }
	},
	"mc-font-mono": {
		name: "Typewriter font",
		hint: "Typed-out lines and code",
		group: "Type",
		control: { kind: "font" }
	},
	"mc-weight-mono": {
		name: "Typewriter weight",
		hint: "",
		group: "Type",
		control: { kind: "weight" }
	},
	"mc-font-hand": {
		name: "Handwriting font",
		hint: "Scribbled notes",
		group: "Type",
		control: { kind: "font" }
	},
	"mc-weight-hand": {
		name: "Handwriting weight",
		hint: "",
		group: "Type",
		control: { kind: "weight" }
	},
	"mc-case": {
		name: "Headline case",
		hint: "Turn titles to capitals",
		group: "Type",
		control: {
			kind: "choice",
			options: opts(["none", "As typed"], ["uppercase", "UPPER"], ["lowercase", "lower"], ["capitalize", "Title"])
		}
	},
	"mc-tracking": {
		name: "Headline spacing",
		hint: "Space between letters",
		group: "Type",
		control: range(-.08, .2, .005, "em")
	},
	"mc-size-display": {
		name: "Hero",
		hint: "Big numbers and one-word shots",
		group: "Sizes",
		control: range(48, 320, 1, "px")
	},
	"mc-size-title": {
		name: "Title",
		hint: "Scene titles",
		group: "Sizes",
		control: range(24, 180, 1, "px")
	},
	"mc-size-body": {
		name: "Body",
		hint: "Sentences and labels",
		group: "Sizes",
		control: range(16, 90, 1, "px")
	},
	"mc-size-caption": {
		name: "Captions",
		hint: "Subtitles over the video",
		group: "Sizes",
		control: range(20, 100, 1, "px")
	},
	"mc-size-figure": {
		name: "Figures",
		hint: "Counters and stats",
		group: "Sizes",
		control: range(80, 480, 1, "px")
	},
	"mc-margin": {
		name: "Edge margin",
		hint: "Space kept clear around the frame",
		group: "Layout",
		control: range(0, 240, 2, "px")
	},
	"mc-text-max": {
		name: "Text width",
		hint: "How wide a line can run",
		group: "Layout",
		control: range(30, 100, 1, "%")
	},
	"mc-radius": {
		name: "Corners",
		hint: "Rounding of cards and tiles",
		group: "Layout",
		control: range(0, 64, 1, "px")
	},
	"mc-stroke": {
		name: "Card border",
		hint: "Outline around cards",
		group: "Layout",
		control: range(0, 12, 1, "px")
	},
	"mc-shadow": {
		name: "Card shadow",
		hint: "Depth under cards",
		group: "Layout",
		control: {
			kind: "choice",
			options: opts(["none", "None"], ["0 4px 10px rgba(0, 0, 0, 0.12)", "Light"], ["0 8px 18px rgba(20, 18, 18, 0.18)", "Soft"], ["0 18px 40px rgba(0, 0, 0, 0.32)", "Deep"])
		}
	},
	"mc-enter": {
		name: "Entrance",
		hint: "How words and cards come in",
		group: "Motion",
		control: {
			kind: "choice",
			options: opts(["rise", "Rise"], ["pop", "Pop"], ["slide", "Slide"], ["fade", "Fade"], ["scale", "Zoom out"], ["wipe", "Wipe"], ["blur", "Blur in"])
		}
	},
	"mc-exit": {
		name: "Exit",
		hint: "How they leave",
		group: "Motion",
		control: {
			kind: "choice",
			options: opts(["fade", "Fade"], ["drop", "Drop"], ["slide", "Slide"], ["none", "Cut"])
		}
	},
	"mc-ease-out": {
		name: "Arrival feel",
		hint: "How moves settle into place",
		group: "Motion",
		control: {
			kind: "choice",
			options: EASE_OUT
		}
	},
	"mc-ease-in": {
		name: "Exit feel",
		hint: "How moves speed away",
		group: "Motion",
		control: {
			kind: "choice",
			options: EASE_IN
		}
	},
	"mc-energy": {
		name: "Energy",
		hint: "Calm and slow ↔ lively and quick",
		group: "Motion",
		control: range(0, 1, .05)
	},
	"mc-stagger": {
		name: "Stagger",
		hint: "Gap between items arriving",
		group: "Motion",
		control: range(0, .4, .01, "s")
	},
	"mc-shot-len": {
		name: "Typical scene",
		hint: "Used by the agent when it plans timing",
		group: "Motion",
		control: range(1, 10, .1, "s")
	},
	"mc-hold": {
		name: "Hold before a cut",
		hint: "Rest after the last move",
		group: "Motion",
		control: range(0, 3, .1, "s")
	},
	"mc-captions": {
		name: "Captions",
		hint: "Subtitles for narration",
		group: "Captions",
		control: { kind: "switch" }
	},
	"mc-caption-position": {
		name: "Position",
		hint: "",
		group: "Captions",
		control: {
			kind: "choice",
			options: opts(["top", "Top"], ["center", "Middle"], ["bottom", "Bottom"])
		}
	},
	"mc-caption-style": {
		name: "Look",
		hint: "",
		group: "Captions",
		control: {
			kind: "choice",
			options: opts(["box", "Boxed"], ["plain", "Plain"], ["pop", "Bold pop"])
		}
	},
	"mc-wpm": {
		name: "Narration pace",
		hint: "Words a minute, when there is no voice timing",
		group: "Captions",
		control: range(100, 240, 5, "wpm")
	}
};
var SERIES = /^mc-series-(\d+)$/;
/** The name, hint, group and control for a variable; unknown ones fall back on their type. */
function metaOf(v) {
	const known = META[v.id];
	if (known) return known;
	const n = SERIES.exec(v.id);
	if (n) return {
		name: `Series ${n[1]}`,
		hint: "",
		group: "Chart colours",
		control: { kind: "color" }
	};
	const name = v.label.replace(/^Colour: /, "") || v.id;
	if (v.type === "color") return {
		name,
		hint: "",
		group: "Colours",
		control: { kind: "color" }
	};
	if (v.type === "boolean") return {
		name,
		hint: "",
		group: "Other",
		control: { kind: "switch" }
	};
	if (v.type === "number") {
		const x = Math.abs(Number(v.default)) || 1;
		return {
			name,
			hint: "",
			group: "Other",
			control: range(0, Math.max(1, x * 3), x < 2 ? .01 : 1)
		};
	}
	return {
		name,
		hint: "",
		group: "Other",
		control: { kind: "text" }
	};
}
var ORDER = [
	"Colours",
	"Chart colours",
	"Type",
	"Sizes",
	"Layout",
	"Motion",
	"Captions",
	"Other"
];
/** Variables by group, in the tab's order; each group keeps the style's own order. */
function styleGroups(vars) {
	const out = /* @__PURE__ */ new Map();
	for (const v of vars) {
		const g = metaOf(v).group;
		out.set(g, [...out.get(g) ?? [], v]);
	}
	return ORDER.filter((g) => out.has(g)).map((g) => [g, out.get(g)]);
}
/**
* Motion and caption settings are read by the scenes' scripts when the video
* loads, so they need a reload. Everything else is CSS and shows at once.
*/
var needsReload = (id) => metaOf({
	id,
	type: "string",
	label: "",
	default: ""
}).group === "Motion" || metaOf({
	id,
	type: "string",
	label: "",
	default: ""
}).group === "Captions";
/** What the runtime writes into the CSS variable (HyperFrames strips these characters too). */
var cssValue = (v) => String(v).replace(/[;{}<>\r\n]/g, "");
/** Font families the project loads (`@font-face` in index.html), in file order. */
function fontFamilies(indexHtml) {
	const out = [];
	for (const m of indexHtml.matchAll(/@font-face\s*{[^}]*font-family:\s*["']?([^"';}]+)["']?/g)) {
		const f = m[1].trim();
		if (f && !out.includes(f)) out.push(f);
	}
	return out;
}
/** `"Inter", sans-serif` → `Inter`. */
var firstFamily = (stack) => stack.split(",")[0].trim().replace(/^["']|["']$/g, "");
/** A font stack with *family* first, keeping the old stack's fallbacks. */
function withFamily(stack, family) {
	const rest = stack.split(",").slice(1).map((s) => s.trim()).filter(Boolean);
	return [`"${family}"`, ...rest.length ? rest : ["system-ui"]].join(", ");
}
// src/editor/Inspector.tsx
/** Text-only elements with an id, skipping ones the scene fills from its values. */
function textSpots(source) {
	const out = [];
	for (const m of source.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*)\bid="([A-Za-z][\w-]{0,79})"([^>]*)>([^<]*)<\/\1>/g)) {
		const attrs = m[2] + m[4];
		const text = m[5].trim();
		if (!text || /data-var-text|data-var-/.test(attrs) || /^(script|style|template|title)$/i.test(m[1])) continue;
		out.push({
			id: m[3],
			text: text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
		});
	}
	return out.slice(0, 8);
}
/**
* The inspector. Element: the selected clip's words (text-only elements) and its
* start and length, written through the timeline route. Video: the style's
* variables, changed in one place for the whole video.
*/
function Inspector({ row, texts, textsFile, variables, fonts = [], styleName = "", focus, picked = null, fields = null, pictures = [], pictureUrl, onField, onAskAbout, onCommentOn, onTiming, onText, onVariables, onLive, onAsk }) {
	const [tab, setTab] = useState("element");
	return /* @__PURE__ */ jsxs(Panel, {
		as: "aside",
		className: "insp",
		"aria-label": "Inspector",
		children: [/* @__PURE__ */ jsx(Tabs, {
			label: "Inspect",
			value: tab,
			onChange: setTab,
			options: [{
				value: "element",
				label: "Element"
			}, {
				value: "video",
				label: "Style"
			}]
		}), tab === "element" ? /* @__PURE__ */ jsx(ElementTab, {
			row,
			texts,
			textsFile,
			focus,
			picked,
			fields,
			pictures,
			pictureUrl,
			onField,
			onAskAbout,
			onCommentOn,
			onTiming,
			onText,
			onAsk,
			onMotion: () => setTab("video")
		}) : /* @__PURE__ */ jsx(StyleTab, {
			variables,
			fonts,
			styleName,
			onVariables,
			onLive
		})]
	});
}
/** "Logo image path in assets/ (from asset_fetch); empty: …" → "Logo". */
var fieldName = (label) => (label.split(/\s[(;]|:\s/)[0] || label).replace(/\s*(image\s+)?path in assets\/?/i, "").replace(/\s*,\s*$/, "").trim() || label;
var KIND = {
	text: "Text",
	image: "Picture",
	group: "Group"
};
/**
* The Element tab. Picking something on the video (or a clip) shows what it is,
* the scene's content fields with the one that fills it marked (edit it here and
* the video changes), its clip's timing, and Ask / Comment about exactly it.
*/
function ElementTab({ row, texts, textsFile, focus, picked, fields, pictures, pictureUrl, onField, onAskAbout, onCommentOn, onTiming, onText, onAsk, onMotion }) {
	if (!row && !picked) return /* @__PURE__ */ jsxs("div", {
		className: "el-empty",
		children: [/* @__PURE__ */ jsx("p", { children: "Click anything in the video, a scene, or a clip on the timeline." }), /* @__PURE__ */ jsx("p", {
			className: "faint micro",
			children: "You can change its words and pictures here, its timing, or ask the agent about it."
		})]
	});
	const scene = fields?.scene ?? picked?.scene ?? "";
	const bound = picked?.field ? fields?.fields.find((f) => f.id === picked.field) : void 0;
	const title = picked ? bound ? fieldName(bound.label) : `#${picked.ids[0]}` : row ? row.nested ? innerName(row) : row.label || row.id : "";
	const sub = picked ? [
		KIND[picked.kind],
		scene && `in ${scene}`,
		bound && `#${picked.ids[0]}`
	].filter(Boolean).join(" · ") : row ? `${row.nested ? "Element" : "Scene"} · ${row.absStart.toFixed(1)}–${row.absEnd.toFixed(1)} s` : "";
	const ask = picked ? `In the ${scene || "video"} scene, change #${picked.ids[0]}${picked.text ? ` ("${picked.text.slice(0, 60)}")` : ""}: ` : `In the ${scene || row?.id || "video"} scene: `;
	const others = texts.filter((t) => !fields?.fields.length || t.id === focus || texts.length <= 3);
	return /* @__PURE__ */ jsxs("div", {
		className: "el-tab",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "el-head",
				children: [/* @__PURE__ */ jsx("span", {
					className: `el-kind k-${picked?.kind ?? (row?.nested ? "group" : "scene")}`,
					"aria-hidden": "true",
					children: /* @__PURE__ */ jsx(Icon, { name: picked?.kind === "image" ? "image" : picked?.kind === "text" ? "font" : "film" })
				}), /* @__PURE__ */ jsxs("div", {
					className: "el-title",
					children: [/* @__PURE__ */ jsx("b", {
						className: "trunc",
						children: title
					}), /* @__PURE__ */ jsx("span", {
						className: "trunc",
						children: sub
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "el-actions",
				children: [/* @__PURE__ */ jsx(Button, {
					kind: "secondary",
					icon: "chat",
					onClick: () => onAskAbout ? onAskAbout(ask) : onAsk(),
					children: "Ask the agent"
				}), picked && onCommentOn && /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "comment",
					onClick: () => onCommentOn(picked),
					children: "Comment"
				})]
			}),
			fields && fields.fields.length > 0 && /* @__PURE__ */ jsxs("section", {
				className: "el-sec",
				children: [/* @__PURE__ */ jsxs("h3", { children: ["Content ", /* @__PURE__ */ jsxs("span", { children: ["of ", fields.scene] })] }), /* @__PURE__ */ jsx("div", {
					className: "el-fields",
					children: fields.fields.map((f) => /* @__PURE__ */ jsx(FieldRow, {
						f,
						mark: f.id === picked?.field,
						pictures,
						pictureUrl,
						onSave: (v) => onField ? onField(fields.scene, { [f.id]: v }) : Promise.resolve(false)
					}, `${fields.scene}.${f.id}`))
				})]
			}),
			others.length > 0 && /* @__PURE__ */ jsxs("section", {
				className: "el-sec",
				children: [/* @__PURE__ */ jsxs("h3", { children: ["Words ", /* @__PURE__ */ jsxs("span", { children: ["in ", textsFile.replace(/^compositions\//, "")] })] }), others.map((t) => /* @__PURE__ */ jsx(TextSpotField, {
					spot: t,
					focus: t.id === focus,
					onText: (id, text) => onText(textsFile, id, text)
				}, `${textsFile}#${t.id}`))]
			}),
			!fields?.fields.length && !others.length && /* @__PURE__ */ jsx("p", {
				className: "faint micro",
				children: "This part is drawn by the scene's script. Ask the agent to change it."
			}),
			row && /* @__PURE__ */ jsxs("section", {
				className: "el-sec",
				children: [
					/* @__PURE__ */ jsxs("h3", { children: ["Timing ", /* @__PURE__ */ jsx("span", { children: row.nested ? innerName(row) : row.label || row.id })] }),
					/* @__PURE__ */ jsxs("div", {
						className: "timing",
						children: [
							/* @__PURE__ */ jsx(NumberField, {
								label: "Start",
								unit: "s",
								value: row.start,
								min: 0,
								onCommit: (v) => onTiming({
									ref: row.ref,
									start: v
								})
							}, `${row.ref}-start`),
							/* @__PURE__ */ jsx(NumberField, {
								label: "Length",
								unit: "s",
								value: row.duration,
								min: .1,
								onCommit: (v) => onTiming({
									ref: row.ref,
									duration: v
								})
							}, `${row.ref}-length`),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								className: "field link",
								onClick: onMotion,
								children: [/* @__PURE__ */ jsx("span", { children: "Ease" }), "Motion"]
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "faint micro",
						children: row.file === "index.html" ? "Time in the whole video" : `Time inside the ${row.file.replace(/^compositions\//, "").replace(/\.html$/, "")} scene`
					})
				]
			})
		]
	});
}
/** One scene field. Words save on Enter or when the field is left; pictures and switches at once. */
function FieldRow({ f, mark, pictures, pictureUrl, onSave }) {
	const [v, setV] = useState(String(f.value ?? ""));
	const box = useRef(null);
	useEffect(() => setV(String(f.value ?? "")), [f.value]);
	useEffect(() => {
		if (mark) box.current?.scrollIntoView({ block: "nearest" });
	}, [mark]);
	const commit = () => {
		if (v === String(f.value ?? "")) return;
		const value = f.type === "number" ? Number(v) : v;
		if (f.type === "number" && !Number.isFinite(value)) {
			setV(String(f.value));
			return;
		}
		onSave(value).then((ok) => {
			if (!ok) setV(String(f.value ?? ""));
		});
	};
	const name = fieldName(f.label);
	let control;
	if (f.type === "boolean") control = /* @__PURE__ */ jsx("input", {
		type: "checkbox",
		className: "switch",
		checked: !!f.value,
		"aria-label": name,
		onChange: (e) => void onSave(e.target.checked)
	});
	else if (f.picture) {
		const list = pictures.some((p) => p.path === f.value) || !f.value ? pictures : [{
			path: String(f.value),
			name: String(f.value).split("/").pop()
		}, ...pictures];
		control = /* @__PURE__ */ jsxs("div", {
			className: "el-pic",
			children: [/* @__PURE__ */ jsx("span", {
				className: "el-thumb",
				children: f.value && pictureUrl ? /* @__PURE__ */ jsx("img", {
					src: pictureUrl(String(f.value)),
					alt: ""
				}) : /* @__PURE__ */ jsx(Icon, { name: "image" })
			}), /* @__PURE__ */ jsxs("select", {
				className: "field st-select",
				value: String(f.value ?? ""),
				"aria-label": name,
				onChange: (e) => void onSave(e.target.value),
				children: [/* @__PURE__ */ jsx("option", {
					value: "",
					children: "None"
				}), list.map((p) => /* @__PURE__ */ jsx("option", {
					value: p.path,
					children: p.name
				}, p.path))]
			})]
		});
	} else control = f.type === "string" && (v.length > 34 || (f.maxLength ?? 0) > 120) ? /* @__PURE__ */ jsx("textarea", {
		className: "field",
		rows: Math.min(4, Math.ceil(v.length / 34) || 1),
		value: v,
		maxLength: f.maxLength,
		"aria-label": name,
		onChange: (e) => setV(e.target.value),
		onBlur: commit,
		onKeyDown: (e) => {
			if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
				e.preventDefault();
				e.currentTarget.blur();
			}
			if (e.key === "Escape") {
				setV(String(f.value ?? ""));
				e.currentTarget.blur();
			}
		}
	}) : /* @__PURE__ */ jsx("input", {
		className: "field",
		type: f.type === "number" ? "number" : "text",
		value: v,
		maxLength: f.maxLength,
		min: f.min,
		max: f.max,
		step: f.step ?? "any",
		"aria-label": name,
		onChange: (e) => setV(e.target.value),
		onBlur: commit,
		onKeyDown: (e) => {
			if (e.key === "Enter") e.currentTarget.blur();
			if (e.key === "Escape") {
				setV(String(f.value ?? ""));
				e.currentTarget.blur();
			}
		}
	});
	return /* @__PURE__ */ jsxs("div", {
		ref: box,
		className: `el-field${mark ? " mark" : ""}${f.type === "boolean" ? " inline" : ""}`,
		children: [/* @__PURE__ */ jsxs("span", {
			className: "el-fname",
			title: f.label,
			children: [name, mark && /* @__PURE__ */ jsx("i", { children: "Picked" })]
		}), control]
	});
}
function TextSpotField({ spot, focus, onText }) {
	const [v, setV] = useState(spot.text);
	const box = useRef(null);
	useEffect(() => setV(spot.text), [spot.text]);
	useEffect(() => {
		if (focus) box.current?.scrollIntoView({ block: "nearest" });
	}, [focus]);
	return /* @__PURE__ */ jsxs("label", {
		ref: box,
		className: `tspot${focus ? " focus" : ""}`,
		children: [/* @__PURE__ */ jsxs("span", {
			className: "faint micro mono",
			children: ["#", spot.id]
		}), /* @__PURE__ */ jsx("textarea", {
			className: "field",
			rows: v.length > 40 ? 2 : 1,
			value: v,
			onChange: (e) => setV(e.target.value),
			onBlur: () => v.trim() && v !== spot.text && onText(spot.id, v.trim()),
			onKeyDown: (e) => {
				if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
					e.preventDefault();
					e.currentTarget.blur();
				}
			}
		})]
	});
}
/**
* A number that commits on Enter or blur, not per keystroke (each commit is one
* edit). A value still being typed when the field goes away (another clip picked)
* is committed too, through the `onCommit` of the clip it was typed on.
*/
function NumberField({ label, unit, value, min, step = .1, onCommit }) {
	const [v, setV] = useState(String(round$1(value)));
	const typed = useRef(null);
	const last = useRef({
		value,
		min,
		onCommit
	});
	last.current = {
		value,
		min,
		onCommit
	};
	useEffect(() => {
		if (typed.current === null) setV(String(round$1(value)));
	}, [value]);
	/** Commit what was typed, if it is a new valid number; true if it was. */
	const flush = () => {
		const text = typed.current;
		typed.current = null;
		if (text === null) return false;
		const { value: was, min: lo, onCommit: commit } = last.current;
		const n = Number(text);
		if (text.trim() === "" || !Number.isFinite(n) || round$1(n) === round$1(was) || lo !== void 0 && n < lo) return false;
		commit(round$1(n));
		return true;
	};
	useEffect(() => () => {
		flush();
	}, []);
	return /* @__PURE__ */ jsxs("label", {
		className: "field num",
		children: [
			/* @__PURE__ */ jsx("span", { children: label }),
			/* @__PURE__ */ jsx("input", {
				type: "number",
				inputMode: "decimal",
				value: v,
				step,
				min,
				"aria-label": label,
				onChange: (e) => {
					typed.current = e.target.value;
					setV(e.target.value);
				},
				onBlur: () => {
					if (!flush()) setV(String(round$1(value)));
				},
				onKeyDown: (e) => {
					if (e.key === "Enter") e.currentTarget.blur();
					if (e.key === "Escape") {
						typed.current = null;
						setV(String(round$1(value)));
						e.currentTarget.blur();
					}
				}
			}),
			unit && /* @__PURE__ */ jsx("i", { children: unit })
		]
	});
}
var NOTE = {
	"Chart colours": "Bars, lines and slices, in this order",
	Motion: "Replays the video to show the change",
	Captions: "Replays the video to show the change"
};
/**
* The style's settings for the whole video. A change shows on the preview at once
* (motion settings replay the video), then is saved 500 ms after the last one, so
* dragging a slider or a colour is one write and one undo.
*/
function StyleTab({ variables, fonts, styleName, onVariables, onLive }) {
	const [draft, setDraft] = useState({});
	const [state, setState] = useState("");
	const [open, setOpen] = useState({ Colours: true });
	const timer = useRef(0);
	const pending = useRef({});
	useEffect(() => () => clearTimeout(timer.current), []);
	useEffect(() => setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current))), [variables]);
	const change = (id, value) => {
		setDraft((d) => ({
			...d,
			[id]: value
		}));
		if (!needsReload(id)) onLive?.({ [id]: cssValue(value) });
		pending.current = {
			...pending.current,
			[id]: value
		};
		setState("saving");
		clearTimeout(timer.current);
		timer.current = window.setTimeout(() => {
			const values = pending.current;
			pending.current = {};
			onVariables(values, Object.keys(values).some(needsReload)).then((ok) => {
				setState(ok ? "saved" : "refused");
				if (!ok) setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k in pending.current || !(k in values))));
			});
		}, 500);
	};
	if (!variables.length) return /* @__PURE__ */ jsx("p", {
		className: "status-line",
		children: "This video has no style settings yet."
	});
	const val = (v) => v.id in draft ? draft[v.id] : v.default;
	return /* @__PURE__ */ jsxs("div", {
		className: "style-tab",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "st-intro",
			children: [/* @__PURE__ */ jsxs("p", { children: [styleName ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("b", { children: styleName }), " settings"] }) : "Style settings", " for every scene. Colours, type and layout show at once."] }), /* @__PURE__ */ jsx("span", {
				className: `st-state ${state}`,
				"aria-live": "polite",
				children: state === "saving" ? "Saving…" : state === "saved" ? "Saved" : state === "refused" ? "Not saved" : ""
			})]
		}), styleGroups(variables).map(([group, vars]) => {
			const isOpen = !!open[group];
			return /* @__PURE__ */ jsxs("section", {
				className: "st-group",
				children: [
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "st-head",
						"aria-expanded": isOpen,
						onClick: () => setOpen((o) => ({
							...o,
							[group]: !o[group]
						})),
						children: [
							/* @__PURE__ */ jsx("span", {
								className: `f-chev${isOpen ? " open" : ""}`,
								children: /* @__PURE__ */ jsx(Icon, { name: "fwd" })
							}),
							/* @__PURE__ */ jsx("span", { children: group }),
							group === "Chart colours" && !isOpen && /* @__PURE__ */ jsx("span", {
								className: "st-dots",
								"aria-hidden": "true",
								children: vars.map((v) => /* @__PURE__ */ jsx("i", { style: { background: String(val(v)) } }, v.id))
							})
						]
					}),
					isOpen && NOTE[group] && /* @__PURE__ */ jsx("p", {
						className: "st-note",
						children: NOTE[group]
					}),
					isOpen && (group === "Colours" || group === "Chart colours" ? /* @__PURE__ */ jsx("div", {
						className: group === "Colours" ? "st-colours" : "st-series",
						children: vars.map((v) => /* @__PURE__ */ jsx(ColourRow, {
							v,
							value: String(val(v)),
							compact: group !== "Colours",
							onChange: (x) => change(v.id, x)
						}, v.id))
					}) : /* @__PURE__ */ jsx("div", {
						className: "st-rows",
						children: vars.map((v) => /* @__PURE__ */ jsx(StyleRow, {
							v,
							value: val(v),
							fonts,
							onChange: (x) => change(v.id, x)
						}, v.id))
					}))
				]
			}, group);
		})]
	});
}
function ColourRow({ v, value, compact, onChange }) {
	const m = metaOf(v);
	return /* @__PURE__ */ jsxs("label", {
		className: `st-colour${compact ? " compact" : ""}`,
		title: `${m.name}${m.hint ? ` · ${m.hint}` : ""} · ${value}`,
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "sw",
				style: { background: value }
			}),
			!compact && /* @__PURE__ */ jsxs("span", {
				className: "st-cname",
				children: [/* @__PURE__ */ jsx("b", { children: m.name }), /* @__PURE__ */ jsx("span", {
					className: "mono",
					children: value.toUpperCase()
				})]
			}),
			/* @__PURE__ */ jsx("input", {
				type: "color",
				className: "sr",
				value: hex6(value),
				"aria-label": m.name,
				onChange: (e) => onChange(e.target.value)
			})
		]
	});
}
var WEIGHTS = [
	100,
	200,
	300,
	400,
	500,
	600,
	700,
	800,
	900
];
function StyleRow({ v, value, fonts, onChange }) {
	const m = metaOf(v);
	const c = m.control;
	let control;
	if (c.kind === "switch") control = /* @__PURE__ */ jsx("input", {
		type: "checkbox",
		className: "switch",
		checked: !!value,
		"aria-label": m.name,
		onChange: (e) => onChange(e.target.checked)
	});
	else if (c.kind === "range") {
		const n = Number(value);
		control = /* @__PURE__ */ jsxs("div", {
			className: "st-range",
			children: [/* @__PURE__ */ jsx("input", {
				type: "range",
				className: "slider",
				min: Math.min(c.min, n),
				max: Math.max(c.max, n),
				step: c.step,
				value: n,
				"aria-label": m.name,
				onChange: (e) => onChange(Number(e.target.value))
			}), /* @__PURE__ */ jsxs("label", {
				className: "st-num",
				children: [/* @__PURE__ */ jsx("input", {
					type: "number",
					value: String(value),
					step: c.step,
					"aria-label": `${m.name} value`,
					onChange: (e) => e.target.value !== "" && Number.isFinite(Number(e.target.value)) && onChange(Number(e.target.value))
				}), c.unit && /* @__PURE__ */ jsx("i", { children: c.unit })]
			})]
		});
	} else if (c.kind === "choice" || c.kind === "weight" || c.kind === "font") {
		const options = c.kind === "choice" ? c.options : c.kind === "weight" ? WEIGHTS.map((w) => ({
			value: String(w),
			label: `${w}${w === 400 ? " · Regular" : w === 700 ? " · Bold" : ""}`
		})) : fonts.map((f) => ({
			value: f,
			label: f
		}));
		const current = c.kind === "font" ? firstFamily(String(value)) : String(value);
		const list = options.some((o) => o.value === current) ? options : [{
			value: current,
			label: c.kind === "choice" ? `${current} (custom)` : current
		}, ...options];
		control = /* @__PURE__ */ jsx("select", {
			className: "field st-select",
			value: current,
			"aria-label": m.name,
			style: c.kind === "font" ? { fontFamily: `"${current}"` } : void 0,
			onChange: (e) => onChange(c.kind === "font" ? withFamily(String(value), e.target.value) : c.kind === "weight" ? Number(e.target.value) : e.target.value),
			children: list.map((o) => /* @__PURE__ */ jsx("option", {
				value: o.value,
				children: o.label
			}, o.value))
		});
	} else control = /* @__PURE__ */ jsx("input", {
		className: "field",
		value: String(value),
		spellCheck: false,
		"aria-label": m.name,
		onChange: (e) => onChange(e.target.value)
	});
	return /* @__PURE__ */ jsxs("div", {
		className: `st-row${c.kind === "range" ? " wide" : ""}`,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "st-label",
			children: [/* @__PURE__ */ jsx("b", { children: m.name }), m.hint && /* @__PURE__ */ jsx("span", { children: m.hint })]
		}), control]
	});
}
/** `<input type=color>` needs the six-digit form; styles may write three digits. */
function hex6(c) {
	const m = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(c);
	return m ? `#${m[1]}${m[1]}${m[2]}${m[2]}${m[3]}${m[3]}` : c;
}
// src/pages/format.ts
/** 48 → "0:48", 130 → "2:10". */
function clock(seconds) {
	const s = Math.max(0, Math.round(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** Minutes and the seconds left, rounded to hundredths first so 59.996 is 1:00.00, not 0:60.00. */
function split(seconds) {
	const cs = Math.round(Math.max(0, Number.isFinite(seconds) ? seconds : 0) * 100);
	const m = Math.floor(cs / 6e3);
	return [m, ((cs - m * 6e3) / 100).toFixed(2).padStart(5, "0")];
}
/** 14.2 → "00:14.20" (transport). */
function timecode(seconds) {
	const [m, s] = split(seconds);
	return `${String(m).padStart(2, "0")}:${s}`;
}
/** 13.4 → "0:13.40" (notes, timing). */
function stamp(seconds) {
	const [m, s] = split(seconds);
	return `${m}:${s}`;
}
// src/editor/Files.tsx
var MEDIA = /* @__PURE__ */ new Set([
	"image",
	"video",
	"audio"
]);
var ICON = {
	image: "image",
	video: "film",
	audio: "music",
	font: "font"
};
var LABEL = {
	assets: "assets",
	audio: "audio",
	compositions: "scenes",
	renders: "renders"
};
function tree(data) {
	const nodes = /* @__PURE__ */ new Map();
	const node = (path) => {
		let n = nodes.get(path);
		if (!n) {
			n = {
				path,
				name: path.split("/").pop() ?? path,
				folders: [],
				files: [],
				count: 0
			};
			nodes.set(path, n);
			const parent = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
			if (parent) node(parent).folders.push(n);
		}
		return n;
	};
	for (const f of data.folders) node(f);
	for (const f of data.files) {
		const dir = f.path.slice(0, f.path.lastIndexOf("/"));
		if (!dir) continue;
		node(dir).files.push(f);
		for (let d = dir; d; d = d.includes("/") ? d.slice(0, d.lastIndexOf("/")) : "") node(d).count++;
	}
	return data.folders.filter((f) => !f.includes("/")).map((f) => nodes.get(f)).filter(Boolean);
}
/** The chat line that hands a file to the agent. */
function askLine(f) {
	return `Use the ${f.kind === "video" ? "clip" : f.kind === "audio" ? "sound" : f.kind === "image" ? "picture" : "file"} ${f.path} in the video: `;
}
/**
* The Files panel: what is in the project folder, as the agent sees it. Pictures,
* clips and sounds added here land in `assets/`, where `project_read` lists them for
* the agent; "Use in video" opens the project's chat with the file's path.
*/
function Files({ id, head, version, onUse }) {
	const [data, setData] = useState(null);
	const [problem, setProblem] = useState("");
	const [view, setView] = useState("folders");
	const [q, setQ] = useState("");
	const [open, setOpen] = useState({ assets: true });
	const [sel, setSel] = useState("");
	const [folder, setFolder] = useState("assets");
	const [busy, setBusy] = useState("");
	const [note, setNote] = useState(null);
	const [over, setOver] = useState(false);
	const [sure, setSure] = useState("");
	const [lengths, setLengths] = useState({});
	const input = useRef(null);
	const load = useCallback(() => editor.files(id).then((d) => {
		setData(d);
		setProblem("");
	}, (e) => setProblem(e instanceof Error ? e.message : String(e))), [id]);
	useEffect(() => {
		load();
	}, [load, version]);
	const add = async (list) => {
		const files = Array.from(list ?? []);
		if (!files.length || busy) return;
		const max = data?.upload.maxBytes ?? Infinity;
		const big = files.find((f) => f.size > max);
		if (big) {
			setNote({
				text: `${big.name} is over ${bytes(max)}.`,
				problem: true
			});
			return;
		}
		setBusy(files.length === 1 ? `Adding ${files[0].name}` : `Adding ${files.length} files`);
		setNote(null);
		try {
			const a = await editor.addFiles(id, files, folder);
			await load();
			const first = a.added[0];
			if (first) {
				setSel(first.path);
				setOpen((o) => ({
					...o,
					[first.path.slice(0, first.path.lastIndexOf("/"))]: true,
					assets: true
				}));
			}
			setNote({
				text: `${a.added.length === 1 ? `Added ${a.added[0].path}` : `Added ${a.added.length} files to ${folder}/`}. The agent sees it in assets.`,
				problem: false
			});
		} catch (e) {
			setNote({
				text: e instanceof Error ? e.message : String(e),
				problem: true
			});
		} finally {
			setBusy("");
			if (input.current) input.current.value = "";
		}
	};
	const remove = async (f) => {
		if (sure !== f.path) {
			setSure(f.path);
			return;
		}
		setSure("");
		try {
			await editor.removeFile(id, f.path);
			setSel("");
			setNote({
				text: `Removed ${f.path}.`,
				problem: false
			});
			await load();
		} catch (e) {
			setNote({
				text: e instanceof Error ? e.message : String(e),
				problem: true
			});
		}
	};
	const drop = (e) => {
		e.preventDefault();
		setOver(false);
		if (e.dataTransfer.files?.length) add(e.dataTransfer.files);
	};
	const roots = useMemo(() => data ? tree(data) : [], [data]);
	const needle = q.trim().toLowerCase();
	const match = (f) => !needle || f.path.toLowerCase().includes(needle);
	const media = useMemo(() => (data?.files ?? []).filter((f) => MEDIA.has(f.kind) && !f.path.startsWith("renders/") || f.path.startsWith("renders/") && f.kind === "video"), [data]);
	const total = data?.files.length ?? 0;
	const picked = data?.files.find((f) => f.path === sel) ?? null;
	const row = (f, depth) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: `f-row${sel === f.path ? " sel" : ""}`,
		style: { paddingLeft: 8 + depth * 14 },
		"aria-pressed": sel === f.path,
		title: f.path,
		onClick: () => {
			setSel(sel === f.path ? "" : f.path);
			setSure("");
		},
		draggable: true,
		onDragStart: (e) => {
			e.dataTransfer.setData("text/plain", f.path);
			e.dataTransfer.effectAllowed = "copy";
		},
		children: [
			/* @__PURE__ */ jsx(Thumb, {
				id,
				f,
				onLength: (s) => setLengths((m) => m[f.path] === s ? m : {
					...m,
					[f.path]: s
				})
			}),
			/* @__PURE__ */ jsx("span", {
				className: "trunc f-name",
				children: f.name
			}),
			/* @__PURE__ */ jsx("span", {
				className: "f-meta mono",
				children: lengths[f.path] ? clock(lengths[f.path]) : bytes(f.size)
			})
		]
	}) }, f.path);
	const folderRow = (n, depth) => {
		const files = n.files.filter(match);
		const kids = n.folders.map((c) => ({
			c,
			show: !needle || c.count > 0
		}));
		const isOpen = !!needle || !!open[n.path];
		if (needle && !files.length && !kids.some((k) => k.show && k.c.count)) return null;
		const assets = n.path === "assets" || n.path.startsWith("assets/");
		return /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			className: `f-row f-dir${assets && folder === n.path ? " target" : ""}`,
			style: { paddingLeft: 4 + depth * 14 },
			"aria-expanded": isOpen,
			onClick: () => {
				setOpen((o) => ({
					...o,
					[n.path]: !o[n.path]
				}));
				if (assets) setFolder(n.path);
			},
			children: [
				/* @__PURE__ */ jsx("span", {
					className: `f-chev${isOpen ? " open" : ""}`,
					children: /* @__PURE__ */ jsx(Icon, { name: "fwd" })
				}),
				/* @__PURE__ */ jsx(Icon, { name: "folder" }),
				/* @__PURE__ */ jsx("span", {
					className: "trunc f-name",
					children: depth ? n.name : LABEL[n.name] ?? n.name
				}),
				/* @__PURE__ */ jsx("span", {
					className: "f-meta mono",
					children: n.count
				})
			]
		}), isOpen && /* @__PURE__ */ jsxs("ul", { children: [
			n.folders.map((c) => folderRow(c, depth + 1)),
			files.map((f) => row(f, depth + 1)),
			!n.folders.length && !n.files.length && assets && /* @__PURE__ */ jsx("li", {
				className: "f-empty faint micro",
				style: { paddingLeft: 26 + depth * 14 },
				children: "Drop pictures, clips or sounds here"
			})
		] })] }, n.path);
	};
	return /* @__PURE__ */ jsxs(Panel, {
		as: "aside",
		className: `scenes files${over ? " drop" : ""}`,
		"aria-label": "Files",
		onDragOver: (e) => {
			if (e.dataTransfer.types.includes("Files")) {
				e.preventDefault();
				setOver(true);
			}
		},
		onDragLeave: (e) => {
			if (!e.currentTarget.contains(e.relatedTarget)) setOver(false);
		},
		onDrop: drop,
		children: [
			head,
			/* @__PURE__ */ jsxs("div", {
				className: "f-bar",
				children: [
					/* @__PURE__ */ jsxs("label", {
						className: "f-search",
						children: [/* @__PURE__ */ jsx(Icon, { name: "search" }), /* @__PURE__ */ jsx("input", {
							type: "search",
							placeholder: "Search",
							value: q,
							onChange: (e) => setQ(e.target.value),
							"aria-label": "Search files"
						})]
					}),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						icon: "plus",
						"aria-label": `Add files to ${folder}/`,
						title: `Add files to ${folder}/`,
						disabled: !!busy,
						onClick: () => input.current?.click()
					}),
					/* @__PURE__ */ jsx("input", {
						ref: input,
						type: "file",
						multiple: true,
						hidden: true,
						accept: data?.upload.types.join(","),
						onChange: (e) => void add(e.currentTarget.files)
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "row f-head",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: "small",
						children: ["This project ", /* @__PURE__ */ jsx("span", {
							className: "faint",
							children: total
						})]
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx(Segmented, {
						label: "Show",
						value: view,
						onChange: setView,
						options: [{
							value: "folders",
							label: "Folders"
						}, {
							value: "media",
							label: "All media"
						}]
					})
				]
			}),
			busy && /* @__PURE__ */ jsx(StatusLine, { text: busy }),
			note && /* @__PURE__ */ jsx(StatusLine, {
				text: note.text,
				problem: note.problem
			}),
			problem && !data && /* @__PURE__ */ jsx(StatusLine, {
				text: `The files could not be read. ${problem}`,
				problem: true
			}),
			/* @__PURE__ */ jsxs("ul", {
				className: "f-tree",
				"aria-label": view === "folders" ? "Project folders" : "All media",
				children: [view === "folders" ? roots.map((n) => folderRow(n, 0)) : media.filter(match).map((f) => row(f, 0)), view === "media" && !media.filter(match).length && /* @__PURE__ */ jsx("li", {
					className: "status-line",
					children: "No pictures, clips or sounds yet."
				})]
			}),
			picked && /* @__PURE__ */ jsxs("div", {
				className: "f-pick",
				children: [/* @__PURE__ */ jsx("div", {
					className: "trunc small mono",
					title: picked.path,
					children: picked.path
				}), /* @__PURE__ */ jsxs("div", {
					className: "row",
					style: { gap: 6 },
					children: [/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						icon: "chat",
						onClick: () => onUse(askLine(picked)),
						children: "Use in video"
					}), picked.path.startsWith("assets/") && /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						icon: "trash",
						onClick: () => void remove(picked),
						children: sure === picked.path ? "Remove for good" : "Remove"
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				className: "f-ask",
				onClick: () => onUse(picked ? askLine(picked) : "I added files to assets/ in the Files panel. Use them in the video: "),
				children: [/* @__PURE__ */ jsx(Icon, { name: "chat" }), " Ask the agent to use a file"]
			}),
			over && /* @__PURE__ */ jsxs("div", {
				className: "f-drop",
				"aria-hidden": "true",
				children: [
					"Drop to add to ",
					folder,
					"/"
				]
			})
		]
	});
}
/** A small still: the picture itself, a clip's first frame, else the kind's icon. */
function Thumb({ id, f, onLength }) {
	const url = `${fileUrl(id, f.path)}?m=${f.modified}`;
	if (f.kind === "image") return /* @__PURE__ */ jsx("span", {
		className: "f-thumb",
		children: /* @__PURE__ */ jsx("img", {
			src: url,
			alt: "",
			loading: "lazy"
		})
	});
	if (f.kind === "video") return /* @__PURE__ */ jsx("span", {
		className: "f-thumb",
		children: /* @__PURE__ */ jsx("video", {
			src: `${url}#t=0.1`,
			muted: true,
			preload: "metadata",
			playsInline: true,
			onLoadedMetadata: (e) => Number.isFinite(e.currentTarget.duration) && onLength(e.currentTarget.duration)
		})
	});
	if (f.kind === "audio") return /* @__PURE__ */ jsxs("span", {
		className: "f-thumb icon",
		children: [/* @__PURE__ */ jsx(Icon, { name: "music" }), /* @__PURE__ */ jsx("audio", {
			src: url,
			preload: "metadata",
			onLoadedMetadata: (e) => Number.isFinite(e.currentTarget.duration) && onLength(e.currentTarget.duration)
		})]
	});
	return /* @__PURE__ */ jsx("span", {
		className: "f-thumb icon",
		children: /* @__PURE__ */ jsx(Icon, { name: ICON[f.kind] ?? "file" })
	});
}
// src/editor/Notes.tsx
/**
* The notes tray. Comment or Draw on the preview opens a note on the video;
* saved notes list here. Clicking a note jumps the player to its moment. Send to agent posts
* every open note to the project's chat; the agent closes each with
* `note_done`, and its reply shows under the note.
*/
function Notes({ notes, draft, ratio, stillUrl, onJump, onRemove, onSend }) {
	const open = openNotes(notes);
	const box = thumbBox(ratio, 54);
	const done = notes.filter((n) => n.status === "done");
	const unsent = open.filter((n) => !n.sentAt).length;
	const [showDone, setShowDone] = useState(false);
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "tray",
		"aria-label": "Notes",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "row",
				style: { marginBottom: 6 },
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "h2",
						children: "Notes"
					}),
					/* @__PURE__ */ jsx("span", {
						className: "muted small",
						children: open.length ? `${open.length} open${unsent && unsent < open.length ? ` · ${unsent} new` : ""}` : "None open"
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						icon: "send",
						disabled: !open.length,
						onClick: onSend,
						children: "Send to agent"
					})
				]
			}),
			draft && /* @__PURE__ */ jsxs("p", {
				className: "status-line",
				children: [
					"Writing a note at ",
					stamp(draft.time),
					" on the video…"
				]
			}),
			!open.length && !draft && /* @__PURE__ */ jsx("p", {
				className: "status-line",
				children: "Press C to comment or D to draw on the video, then type what should change."
			}),
			open.map((n, i) => /* @__PURE__ */ jsxs("div", {
				className: "note",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "num",
						"aria-hidden": "true",
						children: i + 1
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "note-body",
						onClick: () => onJump(n),
						"aria-label": `Jump to ${stamp(n.time)}: ${n.text}`,
						children: [/* @__PURE__ */ jsx("div", {
							className: "w",
							children: n.text
						}), /* @__PURE__ */ jsxs("div", {
							className: "at",
							children: [
								stamp(n.time),
								n.stroke ? " · drawn" : n.circle ? " · circled" : "",
								n.target ? ` · on ${n.target}` : "",
								n.sentAt ? " · sent" : ""
							]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "note-side",
						children: [/* @__PURE__ */ jsx("div", {
							className: "thumb",
							"aria-hidden": "true",
							style: {
								...box,
								aspectRatio: "auto"
							},
							children: n.still ? /* @__PURE__ */ jsx("img", {
								src: stillUrl(n.still),
								alt: "",
								loading: "lazy"
							}) : /* @__PURE__ */ jsx("span", {
								className: "faint micro",
								children: n.stillJob ? "Still…" : ""
							})
						}), /* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "x",
							"aria-label": `Remove note ${i + 1}`,
							onClick: () => onRemove(n)
						})]
					})
				]
			}, n.id)),
			done.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "done-notes",
				children: [/* @__PURE__ */ jsxs(Button, {
					kind: "quiet",
					iconEnd: "chev",
					"aria-expanded": showDone,
					onClick: () => setShowDone((s) => !s),
					children: [done.length, " done by the agent"]
				}), showDone && done.map((n) => /* @__PURE__ */ jsxs("div", {
					className: "note done",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "num ok",
							"aria-hidden": "true",
							children: "✓"
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							className: "note-body",
							onClick: () => onJump(n),
							children: [
								/* @__PURE__ */ jsx("div", {
									className: "w",
									children: n.text
								}),
								n.reply && /* @__PURE__ */ jsx("div", {
									className: "reply",
									children: n.reply
								}),
								/* @__PURE__ */ jsx("div", {
									className: "at",
									children: stamp(n.time)
								})
							]
						}),
						/* @__PURE__ */ jsx("span", {})
					]
				}, n.id))]
			})
		]
	});
}
// src/editor/Preview.tsx
var RATIO = {
	"16:9": 16 / 9,
	"9:16": 9 / 16,
	"1:1": 1,
	"4:5": 4 / 5
};
var FPS = 30;
var FRAME_MAX = {
	"16:9": 760,
	"9:16": 300,
	"1:1": 440,
	"4:5": 400
};
var loading = null;
/** Load the player script once (served by the app from the engine, so no network). */
function loadPlayer() {
	if (customElements.get("hyperframes-player")) return Promise.resolve(true);
	loading ??= new Promise((resolve) => {
		const s = document.createElement("script");
		s.src = PLAYER_URL;
		s.onload = () => resolve(!!customElements.get("hyperframes-player"));
		s.onerror = () => {
			loading = null;
			resolve(false);
		};
		document.head.appendChild(s);
	});
	return loading;
}
/**
* The preview: `<hyperframes-player>` on the project's index.html, with our own
* transport, safe-area guides for the ratio, and the Comment / Draw layer.
*/
var Preview = forwardRef(function Preview({ src, ratio, guide, time, length, playing, notes, draft, tool, onTool, onTime, onPlaying, onDuration, onPin, onNote, onPick, picked, saving = false, onSave, onCancel, unsent = 0, onSend, tools = true, startAt = 0 }, ref) {
	const frame = useRef(null);
	const player = useRef(null);
	const [state, setState] = useState("loading");
	const [stroke, setStroke] = useState(null);
	const [hover, setHover] = useState(null);
	const [safe, setSafe] = useState(() => {
		try {
			return localStorage.getItem(SAFE_KEY) === "1";
		} catch {
			return false;
		}
	});
	const toggleSafe = () => setSafe((v) => {
		try {
			localStorage.setItem(SAFE_KEY, v ? "0" : "1");
		} catch {}
		return !v;
	});
	useEffect(() => setHover(null), [tool, draft]);
	const [flash, setFlash] = useState("");
	const openCount = notes.filter((n) => n.status === "open").length;
	const lastCount = useRef(openCount);
	useEffect(() => {
		const was = lastCount.current;
		lastCount.current = openCount;
		if (openCount <= was || tool === "select" || tool === "none") return;
		setFlash(`Note ${openCount} added. Keep going, or send them to the agent.`);
		const t = setTimeout(() => setFlash(""), 3500);
		return () => clearTimeout(t);
	}, [openCount]);
	useEffect(() => {
		let alive = true;
		loadPlayer().then((ok) => alive && setState(ok ? "ready" : "missing"));
		return () => {
			alive = false;
		};
	}, []);
	const [loaded, setLoaded] = useState(false);
	const timeNow = useRef(time);
	timeNow.current = time;
	const shownSrc = useRef(src);
	const resumeAt = useRef(startAt);
	if (shownSrc.current !== src) {
		shownSrc.current = src;
		resumeAt.current = timeNow.current || startAt;
	}
	const cb = useRef({
		onTime,
		onPlaying,
		onDuration
	});
	cb.current = {
		onTime,
		onPlaying,
		onDuration
	};
	const host = useRef(null);
	useEffect(() => {
		if (state !== "ready" || !host.current) return;
		const el = host.current.querySelector("hyperframes-player");
		if (!el) return;
		player.current = el;
		const time = (e) => cb.current.onTime(e.detail?.currentTime ?? el.currentTime);
		const dur = () => {
			if (el.duration) {
				cb.current.onDuration(el.duration);
				setLoaded(true);
			}
		};
		const ready = () => {
			setLoaded(true);
			dur();
			const t = resumeAt.current;
			resumeAt.current = 0;
			if (t > 0) {
				const to = el.duration ? Math.min(t, el.duration) : t;
				el.seek(to);
				cb.current.onTime(to);
			}
		};
		const play = () => cb.current.onPlaying(true);
		const stop = () => cb.current.onPlaying(false);
		const wired = [
			["timeupdate", time],
			["play", play],
			["pause", stop],
			["ended", stop],
			["ready", ready],
			["durationchange", dur]
		];
		for (const [name, f] of wired) el.addEventListener(name, f);
		return () => {
			for (const [name, f] of wired) el.removeEventListener(name, f);
			if (player.current === el) player.current = null;
		};
	}, [state, src]);
	const api = useMemo(() => ({
		setVars: (values) => {
			let doc = null;
			try {
				doc = player.current?.iframeElement?.contentDocument ?? null;
			} catch {
				doc = null;
			}
			if (!doc?.documentElement) return;
			const els = [doc.documentElement, ...Array.from(doc.querySelectorAll("[style*=\"--\"]"))];
			for (const [k, v] of Object.entries(values)) {
				const prop = `--${k}`;
				for (const el of els) if (el === doc.documentElement || el.style.getPropertyValue(prop) !== "") el.style.setProperty(prop, v);
			}
		},
		toggle: () => {
			const p = player.current;
			if (p) p.paused ? p.play() : p.pause();
		},
		seek: (t) => {
			player.current?.seek(Math.max(0, Math.min(length, t)), { keepPlaying: true });
			onTime(t);
		},
		step: (n) => {
			const p = player.current;
			if (!p) return;
			p.pause();
			const t = Math.max(0, Math.min(length, p.currentTime + n / FPS));
			p.seek(t);
			onTime(t);
		},
		pause: () => player.current?.pause()
	}), [length, onTime]);
	useImperativeHandle(ref, () => api, [api]);
	const at = (e) => {
		const r = frame.current.getBoundingClientRect();
		return {
			x: clamp((e.clientX - r.left) / r.width * 100),
			y: clamp((e.clientY - r.top) / r.height * 100)
		};
	};
	const aspect = RATIO[ratio];
	/** The element of the video under a point, read from the player's iframe. */
	const look = (e) => frame.current && player.current ? pickAt(player.current, frame.current, e.clientX, e.clientY) : null;
	const down = (e) => {
		if (tool === "none" || e.button !== 0) return;
		if (e.target.closest(".pin, .composer")) return;
		e.preventDefault();
		if (tool === "select") {
			const hit = look(e);
			if (hit) onPick?.(hit);
			return;
		}
		player.current?.pause();
		const p = at(e);
		const target = look(e)?.ids[0];
		if (tool === "comment") onPin({
			time: draft?.time ?? time,
			spot: p,
			...target ? { target: `#${target}` } : {}
		});
		else {
			e.currentTarget.setPointerCapture(e.pointerId);
			setStroke([[round(p.x), round(p.y)]]);
		}
	};
	const move = (e) => {
		if (tool === "select") {
			setHover(look(e));
			return;
		}
		if (!stroke) return;
		const p = at(e);
		const [lx, ly] = stroke[stroke.length - 1];
		if (Math.hypot(p.x - lx, (p.y - ly) / aspect) < .4) return;
		setStroke([...stroke, [round(p.x), round(p.y)]]);
	};
	const up = (e) => {
		const s = stroke;
		setStroke(null);
		if (!s || s.length < 3) return;
		const xs = s.map((q) => q[0]), ys = s.map((q) => q[1]);
		const box = {
			x0: Math.min(...xs),
			x1: Math.max(...xs),
			y0: Math.min(...ys),
			y1: Math.max(...ys)
		};
		if (box.x1 - box.x0 < 1 && box.y1 - box.y0 < 1) return;
		const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
		const r = Math.min(50, Math.max(box.x1 - box.x0, (box.y1 - box.y0) / aspect) / 2);
		const fr = frame.current.getBoundingClientRect();
		const mid = look({
			clientX: fr.left + cx / 100 * fr.width,
			clientY: fr.top + cy / 100 * fr.height
		}) ?? look(e);
		const end = s[s.length - 1];
		onPin({
			time: draft?.time ?? time,
			spot: {
				x: end[0],
				y: end[1]
			},
			stroke: thin(s, 200),
			circle: {
				x: round(cx),
				y: round(cy),
				r: round(r)
			},
			...mid?.ids[0] ? { target: `#${mid.ids[0]}` } : {}
		});
	};
	const pickedBox = useMemo(() => {
		if (!picked || tool !== "select" || draft || !frame.current || !player.current) return null;
		return boxOf(player.current, frame.current, picked);
	}, [
		picked,
		tool,
		time,
		src
	]);
	const open = openNotes(notes);
	const near = open.filter((n) => Math.abs(n.time - time) < 2);
	const usable = state === "ready" && loaded;
	const p = length ? time / length * 100 : 0;
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "preview",
		"aria-label": "Preview",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "stage",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "frame-box",
				style: { maxWidth: FRAME_MAX[ratio] },
				children: [/* @__PURE__ */ jsxs("div", {
					ref: frame,
					className: `frame${tool === "comment" || tool === "draw" ? " commenting" : ""}`,
					style: {
						aspectRatio: `${aspect}`,
						maxWidth: "none"
					},
					children: [
						/* @__PURE__ */ jsx("div", {
							ref: host,
							className: "player-host",
							children: state === "ready" && createElement("hyperframes-player", {
								src,
								"runtime-src": "/api/apps/motioncut/player/hyperframe.runtime.iife.js",
								"disable-click-to-play": "",
								"disable-fullscreen": "",
								"assets-loading-ui": "none",
								"shader-loading": "none"
							})
						}),
						state !== "ready" && /* @__PURE__ */ jsxs("div", {
							className: "no-player",
							children: [/* @__PURE__ */ jsx(Px, { mode: "mark" }), /* @__PURE__ */ jsx("span", { children: state === "loading" ? "Loading the player" : "The preview needs the video engine. Install it in Setup." })]
						}),
						/* @__PURE__ */ jsx(Guides, {
							ratio,
							guide,
							safe
						}),
						/* @__PURE__ */ jsxs("div", {
							className: `notes-layer tool-${tool}`,
							onPointerDown: down,
							onPointerMove: move,
							onPointerUp: up,
							onPointerLeave: () => setHover(null),
							style: { pointerEvents: tool === "none" ? "none" : "auto" },
							children: [
								tool === "select" && pickedBox && /* @__PURE__ */ jsx(Outline, {
									b: pickedBox,
									label: `#${picked}`,
									sel: true
								}),
								tool === "select" && !draft && hover && hover.ids[0] !== picked && /* @__PURE__ */ jsx(Outline, {
									b: hover.box,
									label: `#${hover.ids[0]}`
								}),
								/* @__PURE__ */ jsxs("svg", {
									className: "marks",
									viewBox: "0 0 100 100",
									preserveAspectRatio: "none",
									"aria-hidden": "true",
									children: [
										near.filter((n) => n.stroke).map((n) => /* @__PURE__ */ jsx(Stroke, { pts: n.stroke }, n.id)),
										draft?.stroke && /* @__PURE__ */ jsx(Stroke, {
											pts: draft.stroke,
											live: true
										}),
										stroke && /* @__PURE__ */ jsx(Stroke, {
											pts: stroke,
											live: true
										})
									]
								}),
								near.map((n) => /* @__PURE__ */ jsxs("span", {
									style: { display: "contents" },
									children: [n.circle && !n.stroke && /* @__PURE__ */ jsx(Ring, { c: n.circle }), /* @__PURE__ */ jsx("button", {
										type: "button",
										className: "pin",
										style: {
											left: `${n.spot.x}%`,
											top: `${n.spot.y}%`,
											pointerEvents: "auto"
										},
										"aria-label": `Note: ${n.text}`,
										title: n.text,
										onClick: () => onNote(n),
										children: open.indexOf(n) + 1
									})]
								}, n.id)),
								draft && /* @__PURE__ */ jsxs(Fragment, { children: [draft.circle && !draft.stroke && /* @__PURE__ */ jsx(Ring, { c: draft.circle }), /* @__PURE__ */ jsx("div", {
									className: "pin draft",
									style: {
										left: `${draft.spot.x}%`,
										top: `${draft.spot.y}%`
									},
									"aria-hidden": "true",
									children: "+"
								})] })
							]
						})
					]
				}), draft && tools && onSave && onCancel && /* @__PURE__ */ jsx(Composer, {
					draft,
					saving,
					onSave,
					onCancel,
					onUntarget: () => onPin({
						...draft,
						target: void 0
					})
				})]
			}), tools && /* @__PURE__ */ jsxs("div", {
				className: "toolbar",
				role: "toolbar",
				"aria-label": "Preview tools",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "tool-set",
						children: [
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								icon: "cursor",
								"aria-label": "Select (V)",
								title: "Select (V)",
								"aria-pressed": tool === "select",
								onClick: () => onTool("select")
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								icon: "pen",
								"aria-label": "Draw (D)",
								title: "Draw (D)",
								"aria-pressed": tool === "draw",
								onClick: () => onTool(tool === "draw" ? "select" : "draw")
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								icon: "comment",
								"aria-label": "Comment (C)",
								title: "Comment (C)",
								"aria-pressed": tool === "comment",
								onClick: () => onTool(tool === "comment" ? "select" : "comment")
							}),
							/* @__PURE__ */ jsx("i", {
								className: "tool-sep",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								icon: "safe",
								"aria-label": "Safe-area guides",
								title: "Safe-area guides: keep text inside the inner box",
								"aria-pressed": safe,
								onClick: toggleSafe
							})
						]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "tool-hint",
						children: flash || (draft ? "Type the note, Enter saves · click or draw again to move it" : HINT[tool])
					}),
					unsent > 0 && onSend && !draft && /* @__PURE__ */ jsxs(Button, {
						kind: "primary",
						icon: "send",
						className: "tool-send",
						onClick: onSend,
						children: [
							"Send ",
							unsent,
							" note",
							unsent === 1 ? "" : "s"
						]
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "transport",
			children: [
				/* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "back",
					"aria-label": "Previous frame",
					disabled: !usable,
					onClick: () => api.step(-1)
				}),
				/* @__PURE__ */ jsx(Button, {
					kind: "primary",
					icon: playing ? "pause" : "play",
					"aria-label": playing ? "Pause" : "Play",
					onClick: () => api.toggle(),
					disabled: !usable
				}),
				/* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "fwd",
					"aria-label": "Next frame",
					disabled: !usable,
					onClick: () => api.step(1)
				}),
				/* @__PURE__ */ jsx("span", {
					className: "tc",
					children: timecode(time)
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "tc faint",
					children: ["/ ", timecode(length)]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "scrub",
					role: "slider",
					tabIndex: usable ? 0 : -1,
					"aria-label": "Seek",
					"aria-valuemin": 0,
					"aria-valuemax": Math.round(length),
					"aria-valuenow": Math.round(time),
					"aria-valuetext": timecode(time),
					"aria-disabled": !usable,
					style: usable ? void 0 : {
						opacity: .45,
						cursor: "default"
					},
					onPointerDown: (e) => {
						if (!usable) return;
						const r = e.currentTarget.getBoundingClientRect();
						const go = (x) => api.seek(clamp((x - r.left) / r.width, 0, 1) * length);
						go(e.clientX);
						const mv = (ev) => go(ev.clientX);
						const stop = () => {
							removeEventListener("pointermove", mv);
							removeEventListener("pointerup", stop);
						};
						addEventListener("pointermove", mv);
						addEventListener("pointerup", stop);
					},
					onKeyDown: (e) => {
						if (!usable) return;
						const h = api;
						if (e.key === "ArrowRight") h.seek(Math.min(length, time + (e.shiftKey ? 1 / FPS : 1)));
						if (e.key === "ArrowLeft") h.seek(Math.max(0, time - (e.shiftKey ? 1 / FPS : 1)));
					},
					children: /* @__PURE__ */ jsx("i", { style: { width: `${p}%` } })
				})
			]
		})]
	});
});
var SAFE_KEY = "motioncut.safeGuides";
var clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
var round = (v) => Math.round(v * 10) / 10;
var HINT = {
	none: "",
	select: "Click anything in the video to pick it · C comment · D draw",
	draw: "Draw on the video to show the agent what you mean · Esc stops",
	comment: "Click a spot to leave a note for the agent · Esc stops"
};
/**
* The note being written, next to its pin on the video. Enter saves (Shift+Enter
* is a new line), Esc drops it. The element it is on shows as a chip that can be
* taken off when the note is about the spot, not the element.
*/
function Composer({ draft, saving, onSave, onCancel, onUntarget }) {
	const [text, setText] = useState("");
	const field = useRef(null);
	useEffect(() => field.current?.focus({ preventScroll: true }), []);
	useEffect(() => field.current?.focus({ preventScroll: true }), [draft.spot.x, draft.spot.y]);
	const save = () => {
		if (text.trim() && !saving) onSave(text.trim());
	};
	const right = draft.spot.x > 58, below = draft.spot.y < 52;
	const style = {
		...right ? { right: `${100 - draft.spot.x}%` } : { left: `${draft.spot.x}%` },
		...below ? { top: `calc(${draft.spot.y}% + 10px)` } : { bottom: `calc(${100 - draft.spot.y}% + 34px)` }
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "composer",
		style,
		role: "dialog",
		"aria-label": "New note",
		onKeyDown: (e) => {
			if (e.key === "Escape") {
				e.preventDefault();
				e.stopPropagation();
				onCancel();
			}
		},
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "c-meta",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "mono",
						children: timecode(draft.time)
					}),
					/* @__PURE__ */ jsx("span", { children: draft.stroke ? "Drawn mark" : "Pin" }),
					draft.target && /* @__PURE__ */ jsxs("button", {
						type: "button",
						className: "c-chip",
						onClick: onUntarget,
						title: "The note is about this element. Click to make it about the spot only.",
						children: [
							"on ",
							draft.target,
							" ",
							/* @__PURE__ */ jsx(Icon, { name: "x" })
						]
					})
				]
			}),
			/* @__PURE__ */ jsx("textarea", {
				ref: field,
				className: "field",
				rows: 2,
				placeholder: "What should change here?",
				"aria-label": "Note",
				value: text,
				maxLength: 2e3,
				onChange: (e) => setText(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
						e.preventDefault();
						save();
					}
				}
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "c-foot",
				children: [
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: onCancel,
						children: "Cancel"
					}),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						disabled: !text.trim() || saving,
						onClick: save,
						children: saving ? "Saving" : "Add note"
					})
				]
			})
		]
	});
}
/** At most *max* points, evenly kept (first and last always). */
function thin(pts, max) {
	if (pts.length <= max) return pts;
	const step = (pts.length - 1) / (max - 1);
	return Array.from({ length: max }, (_, i) => pts[Math.round(i * step)]);
}
/** The composition's document and how its pixels map onto the frame, or null when it cannot be read. */
function view(player, frame) {
	const iframe = player.iframeElement;
	let doc = null;
	try {
		doc = iframe?.contentDocument ?? null;
	} catch {
		doc = null;
	}
	if (!iframe || !doc?.documentElement) return null;
	const r = iframe.getBoundingClientRect();
	if (!r.width || !r.height || !iframe.clientWidth) return null;
	const f = frame.getBoundingClientRect();
	return {
		doc,
		r,
		f,
		sx: iframe.clientWidth / r.width,
		sy: iframe.clientHeight / r.height
	};
}
/** An element's box in percent of the frame. */
function toFrame(v, b) {
	const left = v.r.left + b.left / v.sx - v.f.left, top = v.r.top + b.top / v.sy - v.f.top;
	return {
		x: left / v.f.width * 100,
		y: top / v.f.height * 100,
		w: b.width / v.sx / v.f.width * 100,
		h: b.height / v.sy / v.f.height * 100
	};
}
var SKIP = /* @__PURE__ */ new Set([
	"HTML",
	"BODY",
	"SCRIPT",
	"STYLE"
]);
/**
* What is under a point of the frame: the top-most element that has an id (or sits
* in one), skipping full-frame layers (grain, backgrounds) when something smaller
* is there. Ids run innermost first, so the caller can find the clip it belongs to.
*/
function pickAt(player, frame, clientX, clientY) {
	const v = view(player, frame);
	if (!v) return null;
	const x = (clientX - v.r.left) * v.sx, y = (clientY - v.r.top) * v.sy;
	const vw = v.doc.documentElement.clientWidth || 1, vh = v.doc.documentElement.clientHeight || 1;
	const under = v.doc.elementsFromPoint(x, y).filter((el) => !SKIP.has(el.tagName));
	const ids = (el) => {
		const out = [];
		for (let n = el; n && n.tagName !== "BODY"; n = n.parentElement) if (n.id) out.push(n.id);
		return out;
	};
	let best = null;
	for (const el of under) {
		if (!ids(el).length) continue;
		const b = el.getBoundingClientRect();
		const full = b.width * b.height >= .9 * vw * vh;
		if (!best) best = el;
		if (!full) {
			best = el;
			break;
		}
	}
	if (!best) return null;
	let owner = best;
	while (!owner.id && owner.parentElement) owner = owner.parentElement;
	const bound = [best, owner].find((e) => e.hasAttribute("data-var-text") || e.hasAttribute("data-var-src")) ?? owner.querySelector("[data-var-text], [data-var-src]");
	const field = bound?.getAttribute("data-var-text") ?? bound?.getAttribute("data-var-src") ?? void 0;
	const scene = owner.closest("[data-composition-src]")?.id || void 0;
	const kind = owner.tagName === "IMG" || bound?.hasAttribute("data-var-src") ? "image" : owner.children.length === 0 || (owner.textContent ?? "").trim().length > 0 && owner.querySelectorAll("*").length < 4 ? "text" : "group";
	const text = (owner.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
	return {
		ids: ids(best),
		box: toFrame(v, owner.getBoundingClientRect()),
		scene,
		field,
		kind,
		text
	};
}
/** Where the element with *id* is now, in percent of the frame. */
function boxOf(player, frame, id) {
	const v = view(player, frame);
	const el = v?.doc.getElementById(id);
	if (!v || !el) return null;
	const b = el.getBoundingClientRect();
	return b.width && b.height ? toFrame(v, b) : null;
}
function Outline({ b, label, sel }) {
	return /* @__PURE__ */ jsx("div", {
		className: `pick${sel ? " sel" : ""}`,
		style: {
			left: `${b.x}%`,
			top: `${b.y}%`,
			width: `${b.w}%`,
			height: `${b.h}%`
		},
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("span", { children: label })
	});
}
function Stroke({ pts, live }) {
	return /* @__PURE__ */ jsx("polyline", {
		className: live ? "live" : "",
		points: pts.map((p) => p.join(",")).join(" "),
		vectorEffect: "non-scaling-stroke"
	});
}
function Ring({ c }) {
	return /* @__PURE__ */ jsx("div", {
		className: "ring",
		style: {
			left: `${c.x - c.r}%`,
			top: `${c.y}%`,
			width: `${c.r * 2}%`
		}
	});
}
/**
* Title-safe and action-safe boxes for the video's ratio. When the switch picks
* another ratio, its centred crop is drawn too, so you can see what a cut keeps.
*/
function Guides({ ratio, guide, safe }) {
	const a = RATIO[ratio], g = RATIO[guide];
	const crop = guide === ratio ? null : g < a ? {
		w: g / a * 100,
		h: 100
	} : {
		w: 100,
		h: a / g * 100
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "guides",
		"aria-hidden": "true",
		children: [safe && /* @__PURE__ */ jsx("div", { className: "safe" }), crop && /* @__PURE__ */ jsx("div", {
			className: "crop",
			style: {
				width: `${crop.w}%`,
				height: `${crop.h}%`
			},
			children: /* @__PURE__ */ jsx("span", { children: guide })
		})]
	});
}
// src/editor/RenderQueue.tsx
var FMT = {
	mp4: "MP4",
	webm: "WebM",
	gif: "GIF",
	png: "PNG stills"
};
var QUALITY = {
	draft: "draft",
	standard: "standard",
	high: "high"
};
/** "MP4 · high · 30 fps". Args may come from an agent's request file, so only known values show. */
var title = (a) => [
	FMT[a.format] ?? "Render",
	QUALITY[a.quality],
	typeof a.fps === "number" ? `${a.fps} fps` : ""
].filter(Boolean).join(" · ");
var when = (iso) => {
	const t = Date.parse(iso ?? "");
	return Number.isFinite(t) ? t : 0;
};
/**
* The failed render worth showing: the newest one, only if no render has finished
* since it (an old failure does not stay on top of newer reports).
*/
function latestFailure(jobs, reports, dismissed = /* @__PURE__ */ new Set()) {
	const newest = Math.max(0, ...reports.map((r) => when(r.endedAt)));
	const failed = jobs.filter((j) => j.state === "failed" && !dismissed.has(j.id)).map((j) => ({
		j,
		at: when(j.endedAt) || when(j.createdAt)
	})).sort((a, b) => b.at - a.at)[0];
	return failed && failed.at > newest ? failed.j : null;
}
/**
* What the report's checks found, as chips. A still stretch that runs to the end is
* the closing hold, not a fault; a video with no audio track is only noted (text-only
* videos have none).
*/
function checkChips(r) {
	const c = r.checks;
	if (!c) return [{
		tone: "info",
		text: r.format === "png" || r.format === "gif" ? "No checks for this format" : "Not checked",
		hint: "Length, sound and frozen frames are checked for MP4 and WebM renders."
	}];
	if (c.error) return [{
		tone: "warn",
		text: "Could not check",
		hint: String(c.error)
	}];
	const len = r.duration || c.duration || 0;
	const end = len ? len - .15 : Infinity;
	const out = [];
	const stuck = (c.frozen ?? []).filter((f) => f.end !== null && f.end !== void 0 && f.end < end && (f.duration ?? 0) > 0);
	if (stuck.length) {
		const total = stuck.reduce((x, f) => x + (f.duration ?? 0), 0);
		out.push({
			tone: "warn",
			text: stuck.length === 1 ? `Still ${total.toFixed(1)} s at ${clock(stuck[0].start)}` : `Still ${stuck.length}× · ${total.toFixed(1)} s`,
			hint: "The picture does not change for a second or more in the middle of the video. Check that scene in the preview."
		});
	}
	if (c.silent?.length) out.push({
		tone: "warn",
		text: `${c.silent.length} silent gap${c.silent.length === 1 ? "" : "s"}`,
		hint: "The sound drops out for a while."
	});
	if (c.clipped) out.push({
		tone: "warn",
		text: "Loud peaks",
		hint: "The sound is loud enough to distort. Turn the music or voice down."
	});
	if (!out.length) out.push({
		tone: "ok",
		text: "Checks passed",
		hint: "No frozen stretches, gaps or loud peaks."
	});
	if (c.hasAudio === false) out.push({
		tone: "info",
		text: "No sound",
		hint: "The video has no audio track. Expected for a text-only video."
	});
	return out;
}
var ago = (iso) => {
	if (!iso) return "";
	const s = (Date.now() - Date.parse(iso)) / 1e3;
	if (!Number.isFinite(s)) return "";
	if (s < 60) return "Just now";
	if (s < 3600) return `${Math.round(s / 60)} min ago`;
	if (s < 86400) return `${Math.round(s / 3600)} h ago`;
	return new Date(iso).toLocaleDateString(void 0, {
		month: "short",
		day: "numeric"
	});
};
/**
* The render queue: the job running now (pixel progress, Cancel), then each
* finished render's report with Download and Show in folder, then the next render's options.
* One render runs at a time (spec 03), so Render waits while one is going.
*/
function RenderQueue({ jobs, reports, options, onOptions, onRender, onCancel, onReveal, downloadUrl }) {
	const live = jobs.filter((j) => j.state === "running" || j.state === "queued");
	const [dismissed, setDismissed] = useState(/* @__PURE__ */ new Set());
	const failure = latestFailure(jobs, reports, dismissed);
	const failed = failure ? [failure] : [];
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "queue",
		"aria-label": "Render queue",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "row",
				style: { marginBottom: 6 },
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "h2",
						children: "Render"
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						disabled: live.length > 0,
						onClick: onRender,
						children: live.length ? "Rendering" : "Render"
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "job",
				children: /* @__PURE__ */ jsxs("div", {
					className: "opts",
					children: [
						/* @__PURE__ */ jsx(Segmented, {
							label: "Format",
							value: options.format,
							onChange: (format) => onOptions({
								...options,
								format
							}),
							options: [
								{
									value: "mp4",
									label: "MP4"
								},
								{
									value: "webm",
									label: "WebM"
								},
								{
									value: "gif",
									label: "GIF"
								},
								{
									value: "png",
									label: "PNG"
								}
							]
						}),
						/* @__PURE__ */ jsx(Segmented, {
							label: "Quality",
							value: options.quality,
							onChange: (quality) => onOptions({
								...options,
								quality
							}),
							options: [
								{
									value: "draft",
									label: "Draft"
								},
								{
									value: "standard",
									label: "Standard"
								},
								{
									value: "high",
									label: "High"
								}
							]
						}),
						/* @__PURE__ */ jsx(Segmented, {
							label: "Frame rate",
							value: options.fps,
							onChange: (fps) => onOptions({
								...options,
								fps
							}),
							options: [{
								value: "30",
								label: "30"
							}, {
								value: "60",
								label: "60"
							}]
						})
					]
				})
			}),
			live.map((j) => /* @__PURE__ */ jsxs("div", {
				className: "job",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "top",
						children: [
							/* @__PURE__ */ jsx("b", { children: title(j.args ?? {}) }),
							/* @__PURE__ */ jsx("span", { className: "grow" }),
							/* @__PURE__ */ jsx("span", {
								className: "mono muted",
								style: { fontSize: 12 },
								children: j.state === "queued" ? "Queued" : `${Math.round((j.progress ?? 0) * 100)}%`
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								"aria-label": `Cancel ${title(j.args ?? {})}`,
								onClick: () => onCancel(j.id),
								children: "Cancel"
							})
						]
					}),
					/* @__PURE__ */ jsx(Progress, {
						value: j.progress ?? 0,
						label: `${title(j.args ?? {})} progress`,
						style: { marginTop: 12 }
					}),
					j.message && /* @__PURE__ */ jsx("div", {
						className: "muted",
						style: {
							fontSize: "var(--t-micro)",
							marginTop: 6
						},
						children: j.message
					})
				]
			}, j.id)),
			failed.map((j) => /* @__PURE__ */ jsxs("div", {
				className: "job",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "top",
					children: [
						/* @__PURE__ */ jsx("b", { children: title(j.args ?? {}) }),
						/* @__PURE__ */ jsx("span", { className: "grow" }),
						/* @__PURE__ */ jsx("span", {
							className: "faint",
							style: { fontSize: 12 },
							children: "Failed"
						}),
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "x",
							"aria-label": "Dismiss the failed render",
							onClick: () => setDismissed((d) => new Set(d).add(j.id))
						})
					]
				}), j.message && /* @__PURE__ */ jsx("p", {
					className: "status-line",
					"data-tone": "problem",
					children: j.message
				})]
			}, j.id)),
			reports.map((r) => {
				return /* @__PURE__ */ jsxs("div", {
					className: "job",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "top",
						children: [
							/* @__PURE__ */ jsx("b", { children: title(r) }),
							/* @__PURE__ */ jsxs("span", {
								className: "faint mono micro",
								children: ["#", r.n]
							}),
							/* @__PURE__ */ jsx("span", { className: "grow" }),
							/* @__PURE__ */ jsx("span", {
								className: "faint",
								style: { fontSize: 12 },
								children: ago(r.endedAt)
							}),
							/* @__PURE__ */ jsxs("a", {
								className: "btn ghost",
								href: downloadUrl(r.n),
								download: true,
								"aria-label": `Download render ${r.n}`,
								title: r.format === "png" ? "The PNG frames, in one zip" : void 0,
								children: [/* @__PURE__ */ jsx(Icon, { name: "down" }), "Download"]
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								onClick: () => onReveal(r.n),
								"aria-label": `Show render ${r.n} in folder`,
								children: "Show in folder"
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "rep",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "r-fact mono",
								children: clock(r.duration || r.checks?.duration || 0)
							}),
							/* @__PURE__ */ jsx("span", {
								className: "r-fact mono",
								children: bytes(r.sizeBytes || r.checks?.sizeBytes || 0)
							}),
							r.checks?.width && r.checks?.height ? /* @__PURE__ */ jsxs("span", {
								className: "r-fact mono",
								children: [
									r.checks.width,
									"×",
									r.checks.height
								]
							}) : null,
							checkChips(r).map((x) => /* @__PURE__ */ jsxs("span", {
								className: `r-chip ${x.tone}`,
								title: x.hint,
								children: [/* @__PURE__ */ jsx("i", {
									"aria-hidden": "true",
									children: x.tone === "ok" ? "✓" : x.tone === "warn" ? "!" : "i"
								}), x.text]
							}, x.text))
						]
					})]
				}, r.n);
			}),
			!reports.length && !live.length && /* @__PURE__ */ jsx("p", {
				className: "status-line",
				children: "No renders yet. Pick a format and press Render."
			})
		]
	});
}
// src/editor/Scenes.tsx
/**
* The storyboard rail: one card per mounted scene, in film order. Cards drag to
* reorder (Alt + arrow keys do the same); the new order is written to disk.
* While the agent works, the rail shows the step it is on over the pixel build
* fill, which is the editor's one moving pattern.
*/
function Scenes({ scenes, info, total, selected, palette, ratio, busy, head, onSelect, onOrder }) {
	const [drag, setDrag] = useState(null);
	const box = thumbBox(ratio, 62);
	const [over, setOver] = useState(null);
	const move = (from, to) => {
		const ids = scenes.map((s) => s.id);
		const [s] = ids.splice(from, 1);
		ids.splice(to, 0, s);
		onOrder(ids);
	};
	return /* @__PURE__ */ jsxs(Panel, {
		as: "aside",
		className: "scenes",
		"aria-label": "Scenes",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "row",
				style: { padding: "2px 4px 4px" },
				children: [
					head ?? /* @__PURE__ */ jsx("span", {
						className: "label",
						children: "Scenes"
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx("span", {
						className: "faint mono",
						style: { fontSize: 11 },
						children: clock(total)
					})
				]
			}),
			busy && /* @__PURE__ */ jsxs("div", {
				className: "busy",
				role: "status",
				children: [/* @__PURE__ */ jsx(Px, {
					mode: "build",
					anim: true
				}), /* @__PURE__ */ jsx("span", { children: busy })]
			}),
			!scenes.length && /* @__PURE__ */ jsx("p", {
				className: "status-line",
				children: "No scenes yet. The agent adds them as it builds."
			}),
			/* @__PURE__ */ jsx("ol", { children: scenes.map((s, i) => {
				const line = info[s.id]?.line || s.id;
				const cls = [
					"scene",
					s.id === selected ? "sel" : "",
					over === i && drag !== i ? "drag-over" : ""
				].filter(Boolean).join(" ");
				return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: cls,
					draggable: true,
					"aria-pressed": s.id === selected,
					"aria-label": `Scene ${i + 1}: ${line}. Alt and arrow keys move it.`,
					onClick: () => onSelect(s),
					onKeyDown: (e) => {
						if (!e.altKey) return;
						if (e.key === "ArrowUp" && i > 0) {
							e.preventDefault();
							move(i, i - 1);
						}
						if (e.key === "ArrowDown" && i < scenes.length - 1) {
							e.preventDefault();
							move(i, i + 1);
						}
					},
					onDragStart: (e) => {
						setDrag(i);
						e.dataTransfer.effectAllowed = "move";
					},
					onDragOver: (e) => {
						e.preventDefault();
						setOver(i);
					},
					onDragLeave: () => setOver((o) => o === i ? null : o),
					onDrop: (e) => {
						e.preventDefault();
						if (drag !== null && drag !== i) move(drag, i);
						setDrag(null);
						setOver(null);
					},
					onDragEnd: () => {
						setDrag(null);
						setOver(null);
					},
					children: [/* @__PURE__ */ jsxs("div", {
						className: "still",
						style: {
							...box,
							aspectRatio: "auto",
							justifySelf: "center",
							background: palette.bg,
							color: palette.text,
							fontFamily: palette.font
						},
						children: [/* @__PURE__ */ jsx("i", {
							className: "rule",
							style: { background: palette.accent }
						}), /* @__PURE__ */ jsx("b", { children: line })]
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
						className: "s-t",
						children: [
							i + 1,
							". ",
							line
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "s-m",
						children: [
							clock(s.start),
							" · ",
							s.duration.toFixed(1),
							" s"
						]
					})] })]
				}) }, s.id);
			}) })
		]
	});
}
// src/editor/Timeline.tsx
var TONES = [
	"g",
	"y",
	"b",
	"l"
];
/**
* The timeline: one lane per track (scenes, captions), then one lane per timed
* element inside the selected scene. Drag a clip to move it, drag its right edge
* to trim it; Split cuts at the playhead. Every edit runs on the backend
* (`hyperframes timeline … --json`), and the file on disk is what is drawn.
*/
function Timeline({ tl, problem, length, time, sceneSrc, selected, busy, onSeek, onSelect, onEdit, onUndo }) {
	const L = (tl?.duration ?? 0) || length || 1;
	const pct = (s) => `${(s / L * 100).toFixed(3)}%`;
	const lanes$1 = useMemo(() => lanes(tl, sceneSrc), [tl, sceneSrc]);
	const row = lanes$1.flatMap((l) => l.rows).find((r) => r.ref === selected) ?? null;
	const [drag, setDrag] = useState(null);
	const [zoom, setZoom] = useState(1);
	const ticks = useMemo(() => {
		const span = L / zoom;
		const step = span <= 4 ? .5 : span <= 10 ? 1 : span <= 20 ? 2 : span <= 60 ? 5 : span <= 180 ? 15 : 30;
		return Array.from({ length: Math.floor(L / step) + 1 }, (_, i) => i * step);
	}, [L, zoom]);
	const scroller = useRef(null);
	useEffect(() => {
		const el = scroller.current;
		if (!el || zoom === 1) return;
		const names = el.querySelector(".tl-names")?.offsetWidth ?? 104;
		const x = names + Math.min(time, L) / L * (el.scrollWidth - names);
		if (x < el.scrollLeft + names + 20 || x > el.scrollLeft + el.clientWidth - 20) el.scrollLeft = Math.max(0, x - names - el.clientWidth / 3);
	}, [
		time,
		zoom,
		L
	]);
	/** Press on the ruler or an empty lane and drag: the playhead follows. */
	const seek = (e) => {
		if (e.target.closest(".clip") || e.button !== 0) return;
		const box = e.currentTarget.getBoundingClientRect();
		const to = (x) => onSeek(Math.max(0, Math.min(L, (x - box.left) / box.width * L)));
		to(e.clientX);
		const mv = (ev) => to(ev.clientX);
		const stop = () => {
			removeEventListener("pointermove", mv);
			removeEventListener("pointerup", stop);
		};
		addEventListener("pointermove", mv);
		addEventListener("pointerup", stop);
	};
	/** Drag a clip (move) or its edge (trim); one edit on release. */
	const grab = (e, r, mode) => {
		if (busy || e.button !== 0) return;
		e.stopPropagation();
		onSelect(r);
		const lane = e.currentTarget.closest(".tl-lanes").getBoundingClientRect();
		const x0 = e.clientX;
		let dx = 0;
		const mv = (ev) => {
			dx = (ev.clientX - x0) / lane.width * L;
			if (mode === "move") dx = moveDelta(r, dx);
			else dx = Math.max(.1 - r.duration, dx);
			setDrag({
				ref: r.ref,
				mode,
				dx
			});
		};
		const up = () => {
			removeEventListener("pointermove", mv);
			removeEventListener("pointerup", up);
			setDrag(null);
			if (Math.abs(dx) < .05) return;
			if (mode === "move") onEdit({
				op: "move",
				ref: r.ref,
				time: localTime(r, r.absStart + dx)
			});
			else onEdit({
				op: "trim",
				ref: r.ref,
				duration: round$1(r.duration + dx)
			});
		};
		addEventListener("pointermove", mv);
		addEventListener("pointerup", up);
	};
	const inside = row && time > row.absStart + .05 && time < row.absEnd - .05;
	const hostAt = lanes$1[0]?.rows.findIndex((r) => !!sceneSrc && r.src === sceneSrc) ?? -1;
	const innerTone = hostAt >= 0 ? TONES[hostAt % TONES.length] : void 0;
	const minor = ticks.length > 1 ? (ticks[1] - ticks[0]) / 4 : 0;
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "tl",
		"aria-label": "Timeline",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "tl-head",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "tl-title",
					children: "Timeline"
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "tl-time mono",
					children: [
						/* @__PURE__ */ jsx("b", { children: stamp(time) }),
						" / ",
						stamp(L)
					]
				}),
				row ? /* @__PURE__ */ jsxs("span", {
					className: "tl-chip mono",
					title: `${row.absStart.toFixed(2)}–${row.absEnd.toFixed(2)} s`,
					children: [row.label || row.id, /* @__PURE__ */ jsxs("i", { children: [(row.absEnd - row.absStart).toFixed(1), " s"] })]
				}) : /* @__PURE__ */ jsx("span", {
					className: "faint micro hide-n",
					children: "Drag to move · drag the right edge to trim · S split · ⌫ delete · ⌘Z undo"
				}),
				/* @__PURE__ */ jsx("span", { className: "grow" }),
				/* @__PURE__ */ jsxs("div", {
					className: "tl-group",
					role: "group",
					"aria-label": "Edit",
					children: [
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "cut",
							disabled: !inside || busy,
							onClick: () => row && onEdit({
								op: "split",
								ref: row.ref,
								time: localTime(row, time)
							}),
							title: row && !inside ? "Put the playhead inside the clip" : "Split at the playhead (S)",
							children: "Split"
						}),
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "trash",
							disabled: !row || busy,
							title: "Delete the clip (⌫)",
							onClick: () => row && onEdit({
								op: "delete",
								ref: row.ref
							}),
							children: "Delete"
						}),
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "back",
							disabled: !tl?.undo || busy,
							onClick: onUndo,
							title: tl?.undo ? `Undo ${tl.undo.what} (⌘Z)` : "Nothing to undo",
							"aria-label": tl?.undo ? `Undo ${tl.undo.what}` : "Undo",
							children: "Undo"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "tl-group tl-zoom",
					role: "group",
					"aria-label": "Zoom",
					children: [
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "minus",
							"aria-label": "Zoom out",
							disabled: zoom <= 1,
							onClick: () => setZoom((z) => Math.max(1, z / 1.5))
						}),
						/* @__PURE__ */ jsx("input", {
							type: "range",
							className: "slider",
							"aria-label": "Zoom",
							min: 1,
							max: 12,
							step: .1,
							value: zoom,
							onChange: (e) => setZoom(Number(e.target.value))
						}),
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							icon: "plus",
							"aria-label": "Zoom in",
							disabled: zoom >= 12,
							onClick: () => setZoom((z) => Math.min(12, z * 1.5))
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							className: "tl-fit",
							disabled: zoom === 1,
							onClick: () => setZoom(1),
							title: "Fit the whole video",
							children: "Fit"
						})
					]
				})
			]
		}), problem && !tl ? /* @__PURE__ */ jsx("p", {
			className: "status-line",
			"data-tone": "problem",
			children: problem
		}) : /* @__PURE__ */ jsx("div", {
			className: "tl-scroll",
			ref: scroller,
			children: /* @__PURE__ */ jsxs("div", {
				className: "tl-body",
				style: { width: zoom === 1 ? void 0 : `calc(var(--tl-names, 132px) + (100% - var(--tl-names, 132px)) * ${zoom.toFixed(2)})` },
				children: [/* @__PURE__ */ jsxs("div", {
					className: "tl-names",
					children: [
						/* @__PURE__ */ jsx("div", { className: "rul" }),
						lanes$1.map((l) => /* @__PURE__ */ jsxs("div", {
							className: l.inner ? "inner" : "",
							title: l.inner ? `${l.rows[0].ref} in ${l.rows[0].file}` : l.name,
							children: [!l.inner && /* @__PURE__ */ jsx(Icon, { name: LANE_ICON[l.name] ?? "film" }), /* @__PURE__ */ jsx("span", {
								className: "trunc",
								children: l.name
							})]
						}, l.key)),
						tl?.waveform && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Icon, { name: "wave" }), /* @__PURE__ */ jsx("span", { children: "Voice" })] })
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "tl-lanes",
					onPointerDown: seek,
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "ruler",
							"aria-hidden": "true",
							children: [minor > 0 && Array.from({ length: Math.floor(L / minor) + 1 }, (_, i) => i * minor).filter((t) => !ticks.includes(t)).map((t) => /* @__PURE__ */ jsx("i", { style: { left: pct(t) } }, `m${t}`)), ticks.map((t) => /* @__PURE__ */ jsx("span", {
								className: t === 0 ? "start" : void 0,
								style: { left: pct(t) },
								children: `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}${t % 1 ? ".5" : ""}`
							}, t))]
						}),
						lanes$1.map((l, li) => /* @__PURE__ */ jsxs("div", {
							className: `lane${l.inner ? " inner" : ""}`,
							role: "group",
							"aria-label": l.name,
							children: [li === 0 && tl?.beats && /* @__PURE__ */ jsx("div", {
								className: "beats",
								"aria-hidden": "true",
								children: tl.beats.map((b) => /* @__PURE__ */ jsx("i", { style: { left: pct(b) } }, b))
							}), l.rows.map((r, i) => {
								const d = drag?.ref === r.ref ? drag : null;
								const start = r.absStart + (d?.mode === "move" ? d.dx : 0);
								const dur = r.absEnd - r.absStart + (d?.mode === "trim" ? d.dx : 0);
								const tone = l.inner ? innerTone ?? "n" : TONES[i % TONES.length];
								return /* @__PURE__ */ jsxs("button", {
									type: "button",
									className: `clip c-${tone}${r.ref === selected ? " sel" : ""}${d ? " dragging" : ""}`,
									style: {
										left: pct(start),
										width: `calc(${pct(dur)} - 2px)`
									},
									"aria-pressed": r.ref === selected,
									"aria-label": `${r.label || r.id}, ${r.absStart.toFixed(1)} to ${r.absEnd.toFixed(1)} seconds`,
									title: `${r.label || r.id} · ${r.absStart.toFixed(2)}–${r.absEnd.toFixed(2)} s`,
									onClick: () => {
										onSelect(r);
										if (time < r.absStart || time >= r.absEnd) onSeek(r.absStart + .01);
									},
									onKeyDown: (e) => {
										if ((e.key === "Delete" || e.key === "Backspace") && !busy) onEdit({
											op: "delete",
											ref: r.ref
										});
									},
									onPointerDown: (e) => grab(e, r, "move"),
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "trunc c-name",
											children: l.inner ? innerName(r) : r.label || r.id
										}),
										/* @__PURE__ */ jsx("span", {
											className: "c-dur mono",
											children: d ? `${dur.toFixed(1)} s` : `${(r.absEnd - r.absStart).toFixed(1)} s`
										}),
										/* @__PURE__ */ jsx("i", {
											className: "edge",
											"aria-hidden": "true",
											onPointerDown: (e) => grab(e, r, "trim")
										})
									]
								}, r.ref);
							})]
						}, l.key)),
						tl?.waveform && /* @__PURE__ */ jsx("div", {
							className: "lane",
							"aria-label": "Voice",
							children: /* @__PURE__ */ jsx("div", {
								className: "wave",
								children: tl.waveform.map((v, i) => /* @__PURE__ */ jsx("i", { style: { height: `${Math.round(v * 100)}%` } }, i))
							})
						}),
						(tl?.cuts ?? []).map((c) => /* @__PURE__ */ jsx("div", {
							className: "cut",
							style: { left: pct(c) }
						}, c)),
						/* @__PURE__ */ jsx("div", {
							className: "playhead",
							style: { left: pct(Math.min(time, L)) },
							children: /* @__PURE__ */ jsx("span", {
								className: "mono",
								children: stamp(time)
							})
						})
					]
				})]
			})
		})]
	});
}
var LANE_ICON = {
	Scenes: "film",
	Captions: "font",
	Audio: "music",
	Video: "film"
};
// src/editor/Editor.tsx
var RATIOS = [
	"16:9",
	"9:16",
	"1:1",
	"4:5"
];
var asRatio = (r) => RATIOS.includes(r) ? r : "16:9";
var styleName$1 = (id) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
var POLL_MS$1 = 1e3;
/** Jobs are read every third tick (agent renders and checks show up), every tick while one runs. */
var JOBS_EVERY = 3;
var live = (jobs) => jobs.some((j) => j.state === "running" || j.state === "queued");
var msg$2 = (e) => e instanceof Error ? e.message : String(e);
var isRender = (j) => j.kind === "render" || !j.kind;
var doneRenders = (js) => js.filter((j) => isRender(j) && j.state === "done").map((j) => j.id).sort().join();
var GONE = "This project is no longer there. It may have been deleted or moved.";
/**
* The editor for one project (spec 03). Everything is read from the project
* folder through the app's routes and every change is written back through
* them, so the agent and this page edit the same files. While the page is
* visible it polls `changed` about once a second and re-reads on a change.
*/
function Editor({ id, onBack }) {
	const [read, setRead] = useState(null);
	const [info, setInfo] = useState({});
	const [fonts, setFonts] = useState([]);
	const [tl, setTl] = useState(null);
	const [tlProblem, setTlProblem] = useState("");
	const [vars, setVars] = useState([]);
	const [notes, setNotes] = useState([]);
	const [reports, setReports] = useState([]);
	const [jobs, setJobs] = useState([]);
	const [loadError, setLoadError] = useState("");
	const [gone, setGone] = useState(false);
	const [status, setStatus] = useState(null);
	const [busy, setBusy] = useState(false);
	const [savingNote, setSavingNote] = useState(false);
	const [version, setVersion] = useState(0);
	const [time, setTime] = useState(0);
	const [playing, setPlaying] = useState(false);
	const [length, setLength] = useState(0);
	const [selected, setSelected] = useState("");
	const [texts, setTexts] = useState({
		file: "",
		spots: []
	});
	const [tool, setTool] = useState("select");
	const [focus, setFocus] = useState("");
	/** What Select picked on the video (cleared when a clip or scene is picked instead). */
	const [picked, setPicked] = useState(null);
	const [fields, setFields] = useState(null);
	const [pictures, setPictures] = useState([]);
	const [side, setSide] = useState("scenes");
	const [draft, setDraft] = useState(null);
	const [guide, setGuide] = useState(null);
	const [opts, setOpts] = useState({
		format: "mp4",
		quality: "standard",
		fps: "30"
	});
	const player = useRef(null);
	const root = useRef(null);
	const asked = useRef({});
	const withArgs = (js) => js.map((j) => j.args || !asked.current[j.id] ? j : {
		...j,
		args: asked.current[j.id]
	});
	const openChat = useOpenProjectChat({
		id,
		title: read?.project?.title
	});
	const say = (text, problem = false) => setStatus({
		text,
		problem
	});
	const fail = useCallback((e) => setStatus({
		text: msg$2(e),
		problem: true
	}), []);
	/**
	* Answers that may arrive out of order are applied only if no newer request for
	* the same part started since (a reload, a poll or a write's own answer).
	*/
	const seq = useRef({
		n: 0,
		last: {}
	});
	const fresh = useCallback((key) => {
		const my = ++seq.current.n;
		seq.current.last[key] = my;
		return () => seq.current.last[key] === my;
	}, []);
	const take = useCallback((key, p, ok, bad) => {
		const current = fresh(key);
		return p.then((v) => {
			if (current()) ok(v);
		}, (e) => {
			if (current()) bad?.(e);
		});
	}, [fresh]);
	const lost = useCallback((e) => {
		if (e instanceof ApiError && e.status === 404) {
			setGone(true);
			setLoadError(GONE);
			return true;
		}
		return false;
	}, []);
	/** Re-read everything the page shows. Each part lands (or fails) on its own. */
	const loadOnce = useCallback(async () => {
		await Promise.all([
			take("read", editor.read(id), (r) => {
				setLoadError("");
				setRead(r);
				setLength((l) => r.duration || l);
			}, (e) => {
				if (!lost(e)) setLoadError(msg$2(e));
			}),
			take("info", editor.source(id, "index.html"), (s) => {
				setInfo(sceneInfo(s));
				setFonts(fontFamilies(s));
			}),
			take("tl", editor.timeline(id), (t) => {
				setTl(t);
				setTlProblem("");
			}, (e) => setTlProblem(msg$2(e))),
			take("vars", editor.variables(id), (v) => setVars(v.variables)),
			take("notes", editor.notes(id), (n) => setNotes(n.notes)),
			take("renders", editor.renders(id), (a) => setReports(a.renders)),
			take("jobs", editor.jobs(id), (j) => setJobs(withArgs(j)))
		]);
	}, [
		id,
		take,
		lost
	]);
	const loadRef = useRef(loadOnce);
	loadRef.current = loadOnce;
	const running = useRef(null);
	const again = useRef(false);
	const reload = useCallback(() => {
		if (running.current) {
			again.current = true;
			return running.current;
		}
		const run = (async () => {
			do {
				again.current = false;
				await loadRef.current();
			} while (again.current);
		})().finally(() => {
			running.current = null;
		});
		running.current = run;
		return run;
	}, []);
	const lastChanged = useRef(null);
	const ownWrites = useRef(0);
	useEffect(() => {
		let alive = true;
		lastChanged.current = null;
		setGone(false);
		editor.changed(id).then((c) => {
			if (alive) lastChanged.current = c.changed;
		}, (e) => {
			if (alive) lost(e);
		}).finally(() => {
			if (alive) reload();
		});
		return () => {
			alive = false;
			seq.current.last = {};
		};
	}, [
		id,
		reload,
		lost
	]);
	/** Jobs, plus what their ending changes: a finished render's report, a note's still. */
	const jobsRef = useRef(jobs);
	jobsRef.current = jobs;
	const notesRef = useRef(notes);
	notesRef.current = notes;
	const pollJobs = useCallback(async () => {
		const current = fresh("jobs");
		const next = withArgs(await editor.jobs(id));
		if (!current()) return;
		const prev = jobsRef.current;
		jobsRef.current = next;
		setJobs(next);
		if (doneRenders(next) !== doneRenders(prev)) take("renders", editor.renders(id), (a) => setReports(a.renders));
		const ended = new Set(next.filter((j) => !live([j])).map((j) => j.id));
		if (notesRef.current.some((n) => !n.still && n.stillJob && ended.has(n.stillJob))) take("notes", editor.notes(id), (n) => setNotes(n.notes));
	}, [
		id,
		fresh,
		take
	]);
	useEffect(() => {
		if (gone) return;
		let alive = true;
		let ticks = 0;
		let inTick = false;
		const shown = () => document.visibilityState === "visible" && (!root.current || root.current.getClientRects().length > 0);
		const tick = async () => {
			if (inTick || !shown()) return;
			inTick = true;
			ticks++;
			try {
				if (!ownWrites.current) {
					const { changed } = await editor.changed(id);
					if (!alive) return;
					if (!ownWrites.current && changed !== lastChanged.current) {
						lastChanged.current = changed;
						setVersion((x) => x + 1);
						reload();
					}
				}
				if (alive && (live(jobsRef.current) || ticks % JOBS_EVERY === 0)) await pollJobs();
			} catch (e) {
				if (alive) lost(e);
			} finally {
				inTick = false;
			}
		};
		const t = window.setInterval(tick, POLL_MS$1);
		const onShow = () => {
			if (shown()) tick();
		};
		document.addEventListener("visibilitychange", onShow);
		return () => {
			alive = false;
			clearInterval(t);
			document.removeEventListener("visibilitychange", onShow);
		};
	}, [
		id,
		reload,
		pollJobs,
		gone,
		lost
	]);
	const rows = useMemo(() => tl?.tracks.flatMap((t) => t.rows) ?? [], [tl]);
	const row = rows.find((r) => r.ref === selected) ?? null;
	const scenes = useMemo(() => sceneCards(read?.scenes ?? [], info), [read, info]);
	/** The scene the selection sits in: a scene host, or the host whose file holds the element. */
	const scene = row ? scenes.find((s) => s.id === row.id || s.src === row.file) : void 0;
	const fieldScene = picked?.scene ?? scene?.id ?? "";
	useEffect(() => {
		if (!fieldScene) {
			setFields(null);
			return;
		}
		let alive = true;
		editor.sceneFields(id, fieldScene).then((f) => alive && setFields(f), () => alive && setFields(null));
		return () => {
			alive = false;
		};
	}, [
		id,
		fieldScene,
		version
	]);
	const wantsPictures = !!fields?.fields.some((f) => f.picture);
	useEffect(() => {
		if (!wantsPictures) return;
		let alive = true;
		editor.files(id).then((d) => alive && setPictures(d.files.filter((f) => f.kind === "image" && f.path.startsWith("assets/"))), () => {});
		return () => {
			alive = false;
		};
	}, [
		id,
		wantsPictures,
		version
	]);
	const sceneFile = row ? row.src || row.file : "";
	useEffect(() => {
		if (!sceneFile) {
			setTexts({
				file: "",
				spots: []
			});
			return;
		}
		let alive = true;
		editor.source(id, sceneFile).then((s) => alive && setTexts({
			file: sceneFile,
			spots: textSpots(s)
		}), () => alive && setTexts({
			file: sceneFile,
			spots: []
		}));
		return () => {
			alive = false;
		};
	}, [
		id,
		sceneFile,
		version
	]);
	useEffect(() => {
		if (selected || !rows.length || !scenes.length) return;
		const first = rows.find((r) => r.id === scenes[0].id);
		if (first) setSelected(first.ref);
	}, [
		rows,
		scenes,
		selected
	]);
	const project = read?.project;
	const ratio = asRatio(project?.ratio);
	const slotKey = project?.chat?.slotKey || void 0;
	/**
	* Run one write; a 409 means the agent changed the files first, so re-read.
	* A write that changes the video (`video`) reloads the preview once and takes
	* the new `changed` as seen, so the poll does not reload it a second time.
	* Notes, reveal, render and cancel leave the preview alone.
	*/
	const write = async (f, done, video = false) => {
		setBusy(true);
		if (video) ownWrites.current++;
		try {
			const v = await f();
			done?.(v);
			if (video) {
				try {
					lastChanged.current = (await editor.changed(id)).changed;
				} catch {}
				if (video !== "quiet") setVersion((x) => x + 1);
				reload();
			}
			return v;
		} catch (e) {
			fail(e);
			if (e instanceof ApiError && e.status === 409) reload();
			lost(e);
			return;
		} finally {
			if (video) ownWrites.current--;
			setBusy(false);
		}
	};
	const edit = (e) => write(() => editor.edit(id, e), (t) => {
		fresh("tl");
		setTl(t);
		if (e.op === "delete") setSelected("");
		say(`${e.op[0].toUpperCase()}${e.op.slice(1)} done on ${e.ref}.`);
	}, true);
	const undo = () => write(() => editor.undo(id), (u) => say(`Undid ${u.undone}.`), true);
	const renderLive = live(jobs.filter(isRender));
	const startRender = () => {
		if (renderLive) return;
		const args = {
			format: opts.format,
			quality: opts.quality,
			fps: Number(opts.fps)
		};
		write(() => editor.render(id, args), (a) => {
			asked.current[a.job] = args;
			fresh("jobs");
			setJobs((js) => [{
				id: a.job,
				kind: "render",
				state: "queued",
				progress: 0,
				args
			}, ...js]);
			say(`Render started: ${opts.format.toUpperCase()}, ${opts.quality}, ${opts.fps} fps.`);
		});
	};
	const saveNote = (text) => {
		const d = draft;
		if (!d || savingNote) return;
		setSavingNote(true);
		write(() => editor.addNote(id, {
			time: d.time,
			text,
			spot: d.spot,
			...d.circle ? { circle: d.circle } : {},
			...d.stroke ? { stroke: d.stroke } : {},
			...d.target ? { target: d.target } : {}
		}), (a) => {
			fresh("notes");
			setNotes((ns) => [...ns, a.note]);
			setDraft(null);
		}).finally(() => setSavingNote(false));
	};
	const seek = (t) => player.current?.seek(t);
	const unsent = notes.filter((n) => n.status === "open" && !n.sentAt).length;
	const sendNotes = () => void write(() => editor.sendNotes(id), (a) => {
		openChat(slotKey, a.message);
		say(`${a.notes.length} note${a.notes.length === 1 ? "" : "s"} sent to the agent.`);
		take("notes", editor.notes(id), (x) => setNotes(x.notes));
	});
	/** Select on the video: the innermost id that is a clip selects it; the innermost id is outlined. */
	const pick = (p) => {
		setPicked(p);
		setFocus(p.ids[0] ?? "");
		const hit = p.ids.map((x) => rows.find((r) => r.id === x)).find(Boolean);
		if (hit) setSelected(hit.ref);
	};
	const keys = useRef(() => {});
	keys.current = (e) => {
		const t = e.target;
		if (e.defaultPrevented || t && t.closest("input, textarea, select, [contenteditable=\"\"], [contenteditable=\"true\"]")) return;
		if (!root.current || root.current.getClientRects().length === 0) return;
		const mod = e.metaKey || e.ctrlKey;
		const k = e.key.toLowerCase();
		if (mod && k === "z" && !e.shiftKey) {
			if (tl?.undo && !busy) {
				e.preventDefault();
				undo();
			}
			return;
		}
		if (mod || e.altKey) return;
		const inside = row && time > row.absStart + .05 && time < row.absEnd - .05;
		if (k === "v") setTool("select");
		else if (k === "d") setTool((x) => x === "draw" ? "select" : "draw");
		else if (k === "c") setTool((x) => x === "comment" ? "select" : "comment");
		else if (k === "escape") {
			if (draft) setDraft(null);
			else setTool("select");
		} else if (k === " " && !(t && t.closest("button"))) player.current?.toggle();
		else if (k === "s" && row && inside && !busy) edit({
			op: "split",
			ref: row.ref,
			time: localTime(row, time)
		});
		else if ((k === "delete" || k === "backspace") && row && !busy && !(t && t.closest("button"))) edit({
			op: "delete",
			ref: row.ref
		});
		else if (k === "arrowleft" || k === "arrowright") {
			if (t && t.closest("[role=slider], [role=radiogroup], [role=tablist]")) return;
			const n = (k === "arrowleft" ? -1 : 1) * (e.shiftKey ? 30 : 1);
			player.current?.step(n);
		} else return;
		e.preventDefault();
	};
	useEffect(() => {
		const on = (e) => keys.current(e);
		addEventListener("keydown", on);
		return () => removeEventListener("keydown", on);
	}, []);
	if (!read || !project) return /* @__PURE__ */ jsxs("div", {
		className: "ed",
		ref: root,
		"aria-busy": !loadError,
		children: [/* @__PURE__ */ jsxs(Panel, {
			className: "ed-top",
			children: [/* @__PURE__ */ jsx(Button, {
				kind: "quiet",
				icon: "back",
				"aria-label": "Back to Home",
				onClick: onBack
			}), /* @__PURE__ */ jsx("h2", {
				className: "title trunc",
				children: loadError ? "Project not opened" : "Opening the project"
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "ed-status",
			children: [
				/* @__PURE__ */ jsx(StatusLine, {
					text: loadError ? `This project could not be opened. ${loadError}` : "Reading the project files…",
					problem: !!loadError
				}),
				loadError && !gone && /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					onClick: () => {
						setLoadError("");
						reload();
					},
					children: "Try again"
				}),
				loadError && /* @__PURE__ */ jsx(Button, {
					icon: "back",
					onClick: onBack,
					children: "Back to Home"
				})
			]
		})]
	});
	const total = length || read.duration;
	const palette = {
		bg: varColor(vars, "mc-bg", "var(--sunk)"),
		text: varColor(vars, "mc-text", "var(--ink)"),
		accent: varColor(vars, "mc-accent", "var(--accent)"),
		font: "var(--font-display)"
	};
	const busyLine = (() => {
		const j = jobs.find((x) => x.state === "running" && x.kind === "check");
		return j ? j.message || "The agent is checking the video" : "";
	})();
	const sideTabs = /* @__PURE__ */ jsx(Tabs, {
		label: "Left panel",
		value: side,
		onChange: setSide,
		options: [{
			value: "scenes",
			label: `Scenes ${scenes.length || ""}`.trim()
		}, {
			value: "files",
			label: "Files"
		}]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "ed",
		ref: root,
		children: [
			/* @__PURE__ */ jsxs(Panel, {
				className: "ed-top",
				children: [
					/* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						icon: "back",
						"aria-label": "Back to Home",
						onClick: onBack
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "title trunc",
						children: project.title || id
					}),
					/* @__PURE__ */ jsx(Segmented, {
						label: "Aspect ratio guides",
						value: guide ?? ratio,
						onChange: (r) => setGuide(r === ratio ? null : r),
						options: RATIOS.map((r) => ({
							value: r,
							label: r
						}))
					}),
					guide && /* @__PURE__ */ jsxs(Button, {
						kind: "quiet",
						onClick: () => openChat(slotKey, `Make a ${guide} version of this video.`),
						children: ["Ask for ", guide]
					}),
					project.style && /* @__PURE__ */ jsxs("span", {
						className: "chip",
						children: [/* @__PURE__ */ jsx("i", { style: { background: palette.accent } }), styleName$1(project.style)]
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx("span", {
						className: "faint small hide-n",
						children: busy ? "Saving" : "Saved"
					}),
					/* @__PURE__ */ jsx(Button, {
						icon: "chat",
						onClick: () => openChat(slotKey),
						children: "Open chat"
					}),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						disabled: renderLive || gone,
						onClick: startRender,
						title: `Render ${opts.format.toUpperCase()} · ${opts.quality} · ${opts.fps} fps (change it under Render)`,
						children: renderLive ? "Rendering" : "Render"
					})
				]
			}),
			loadError && /* @__PURE__ */ jsxs("div", {
				className: "ed-status",
				children: [/* @__PURE__ */ jsx(StatusLine, {
					text: gone ? loadError : `Could not re-read the project. ${loadError}`,
					problem: true
				}), gone && /* @__PURE__ */ jsx(Button, {
					icon: "back",
					onClick: onBack,
					children: "Back to Home"
				})]
			}),
			status && /* @__PURE__ */ jsxs("div", {
				className: "ed-status",
				children: [/* @__PURE__ */ jsx(StatusLine, {
					text: status.text,
					problem: status.problem
				}), /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "x",
					"aria-label": "Dismiss",
					onClick: () => setStatus(null)
				})]
			}),
			side === "files" ? /* @__PURE__ */ jsx(Files, {
				id,
				version,
				head: sideTabs,
				onUse: (m) => openChat(slotKey, m)
			}) : /* @__PURE__ */ jsx(Scenes, {
				scenes,
				info,
				total,
				palette,
				ratio,
				busy: busyLine,
				head: sideTabs,
				selected: scene?.id ?? "",
				onSelect: (h) => {
					const r = rows.find((x) => x.id === h.id && !x.nested);
					if (r) setSelected(r.ref);
					setPicked(null);
					setFocus(h.id);
					seek(h.start + .01);
				},
				onOrder: (order) => write(() => editor.order(id, order), (a) => {
					fresh("read");
					setRead((p) => p ? {
						...p,
						scenes: [...a.scenes],
						duration: a.duration
					} : p);
					say("Scenes reordered.");
				}, true)
			}),
			/* @__PURE__ */ jsx(Preview, {
				ref: player,
				src: `${fileUrl(id, "index.html")}?v=${version}`,
				ratio,
				guide: guide ?? ratio,
				startAt: 1.2,
				time,
				length: total,
				playing,
				notes,
				draft,
				tool,
				onTool: (t) => {
					setTool(t);
					if (t === "select") setDraft(null);
				},
				picked: focus,
				onPick: pick,
				onTime: setTime,
				onPlaying: setPlaying,
				onDuration: setLength,
				onPin: setDraft,
				saving: savingNote,
				onSave: saveNote,
				onCancel: () => setDraft(null),
				unsent,
				onSend: sendNotes,
				onNote: (n) => seek(n.time)
			}),
			/* @__PURE__ */ jsx(Inspector, {
				row,
				texts: texts.file === sceneFile ? texts.spots : [],
				textsFile: texts.file,
				variables: vars,
				focus,
				picked: picked && picked.ids[0] === focus ? picked : null,
				fields,
				pictures,
				pictureUrl: (rel) => fileUrl(id, rel),
				onField: (scene, values) => write(() => editor.setSceneFields(id, scene, values), (f) => {
					setFields(f);
					say(`Saved in the ${scene} scene.`);
				}, true).then((v) => v !== void 0),
				onAskAbout: (what) => openChat(slotKey, what),
				onCommentOn: (p) => {
					player.current?.pause();
					setTool("comment");
					setDraft({
						time,
						spot: {
							x: Math.min(98, p.box.x + p.box.w),
							y: Math.max(2, p.box.y)
						},
						target: `#${p.ids[0]}`
					});
				},
				onTiming: (c) => {
					if (c.start !== void 0) edit({
						op: "move",
						ref: c.ref,
						time: c.start
					});
					if (c.duration !== void 0) edit({
						op: "trim",
						ref: c.ref,
						duration: c.duration
					});
				},
				onText: (file, el, text) => write(() => editor.text(id, file, el, text), () => say(`Text of #${el} saved.`), true),
				fonts,
				styleName: project.style ? styleName$1(project.style) : "",
				onLive: (values) => player.current?.setVars(values),
				onVariables: (values, replay) => write(() => editor.setVariables(id, values), (a) => {
					fresh("vars");
					setVars(a.variables);
				}, replay ? true : "quiet").then((v) => v !== void 0),
				onAsk: () => openChat(slotKey)
			}),
			/* @__PURE__ */ jsx(Timeline, {
				tl,
				problem: tlProblem,
				length: total,
				time,
				sceneSrc: scene?.src,
				selected,
				busy,
				onSeek: seek,
				onSelect: (r) => {
					setSelected(r.ref);
					setFocus(r.id);
					setPicked(null);
				},
				onEdit: (e) => void edit(e),
				onUndo: () => void undo()
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "drawer",
				children: [/* @__PURE__ */ jsx(Notes, {
					notes,
					draft,
					ratio,
					stillUrl: (rel) => fileUrl(id, rel),
					onJump: (n) => seek(n.time),
					onRemove: (n) => write(() => editor.removeNote(id, n.id), () => {
						fresh("notes");
						setNotes((ns) => ns.filter((x) => x.id !== n.id));
					}),
					onSend: sendNotes
				}), /* @__PURE__ */ jsx(RenderQueue, {
					jobs: jobs.filter(isRender),
					reports,
					options: opts,
					onOptions: setOpts,
					onRender: startRender,
					onCancel: (job) => write(() => editor.cancel(id, job), () => say("Render cancelled.")),
					onReveal: (n) => write(() => editor.reveal(id, n)),
					downloadUrl: (n) => editor.downloadUrl(id, n)
				})]
			})
		]
	});
}
// src/editor/SamplePlayer.tsx
/** The editor's preview with its own play state and no note tools (style sample, chat tab). */
function SamplePlayer({ src, ratio = "16:9", startAt = 0 }) {
	const player = useRef(null);
	const [time, setTime] = useState(0);
	const [playing, setPlaying] = useState(false);
	const [length, setLength] = useState(0);
	return /* @__PURE__ */ jsx(Preview, {
		ref: player,
		src,
		ratio,
		guide: ratio,
		time,
		length,
		playing,
		notes: [],
		draft: null,
		tool: "none",
		tools: false,
		onTool: () => void 0,
		onTime: setTime,
		onPlaying: setPlaying,
		onDuration: setLength,
		onPin: () => void 0,
		onNote: () => void 0,
		startAt
	});
}
// src/learn/tokens.ts
var isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
/** Merge `b` into `a`: objects merge key by key, anything else (lists too) replaces. */
function merge(a, b) {
	const out = { ...a };
	for (const [k, v] of Object.entries(b)) out[k] = isObj(v) && isObj(out[k]) ? merge(out[k], v) : v;
	return out;
}
/** The colour roles the editor shows, in order. */
var COLOR_ROLES = [
	{
		key: "bg",
		label: "Background"
	},
	{
		key: "surface",
		label: "Cards"
	},
	{
		key: "text",
		label: "Text"
	},
	{
		key: "accent",
		label: "Accent"
	},
	{
		key: "highlight",
		label: "Highlight"
	}
];
/**
* Slider ranges. Shot length is guidance: the agents plan new videos' scenes around it,
* while the sample's scenes keep their own timing, so its hint says so.
*/
var SLIDERS = {
	pace: {
		label: "Shot length for new videos",
		min: .5,
		max: 12,
		step: .1,
		unit: "s",
		read: (t) => t.motion?.shot_len ?? 4,
		hint: "Videos made in this style plan their scenes around it. The sample keeps its timing."
	},
	energy: {
		label: "Energy",
		min: 0,
		max: 1,
		step: .05,
		unit: "",
		read: (t) => t.motion?.energy ?? .5
	},
	radius: {
		label: "Corner radius",
		min: 0,
		max: 80,
		step: 1,
		unit: "px",
		read: (t) => t.shape?.radius ?? 12
	}
};
var HEX = /^#[0-9a-fA-F]{6}$/;
function colorPatch(role, hex) {
	if (!HEX.test(hex)) throw new Error(`${hex} is not a colour`);
	return { palette: { [role]: hex.toLowerCase() } };
}
function sliderPatch(s, value) {
	const { min, max } = SLIDERS[s];
	const v = Math.round(Math.max(min, Math.min(max, value)) * 100) / 100;
	if (s === "pace") return { motion: { shot_len: v } };
	if (s === "energy") return { motion: { energy: v } };
	return { shape: { radius: v } };
}
var easePatch = (ease) => ({ motion: { ease_out: ease } });
/**
* One font for titles and body. `fonts` is left out: the backend adds the chosen font's
* file and keeps the typewriter and hand faces (type.mono, type.hand) and theirs.
*/
function fontPatch(font) {
	return { type: {
		display: { family: font.family },
		body: { family: font.family }
	} };
}
/** Debounced writer: queue patches, flush one merged PUT after `wait` ms of quiet. */
function patchQueue(write, wait = 200) {
	let pending = null;
	let timer = null;
	const flush = () => {
		timer = null;
		const p = pending;
		pending = null;
		if (p) write(p);
	};
	return {
		push(p) {
			pending = pending ? merge(pending, p) : p;
			if (timer) clearTimeout(timer);
			timer = setTimeout(flush, wait);
		},
		flush() {
			if (timer) clearTimeout(timer);
			flush();
		}
	};
}
/** The measured palette as plain hex strings. */
function swatches(palette) {
	if (!Array.isArray(palette)) return [];
	return palette.map((p) => typeof p === "string" ? p : isObj(p) && typeof p.hex === "string" ? p.hex : "").filter((h) => HEX.test(h));
}
// src/learn/Learn.tsx
var POLL_MS = 1e3;
var msg$1 = (e) => e instanceof Error ? e.message : String(e);
var running = (j) => !!j && (j.state === "running" || j.state === "queued");
var styleName = (id = "") => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
var VIDEO = /\.(mp4|mov|webm|m4v|mkv)$/i;
var MEASURED = {
	"palette.bg": "background",
	"palette.text": "text",
	"palette.accent": "accent",
	"motion.shot_len": "shot length",
	"motion.shot_range": "shot range",
	"motion.ease_out": "ease"
};
/** Drop a video (or start blank). Calls `onDraft` with the new draft's id. */
function LearnDrop({ onBack, onDraft }) {
	const [over, setOver] = useState(false);
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");
	const input = useRef(null);
	const upload = useRef(null);
	const alive = useRef(true);
	useEffect(() => () => {
		alive.current = false;
		upload.current?.abort();
	}, []);
	const send = async (file) => {
		if (!file) return;
		if (busy || upload.current) {
			setError("One video at a time. Wait for this one, or cancel it.");
			return;
		}
		if (!/^video\//.test(file.type) && !VIDEO.test(file.name)) {
			setError("That is not a video file. Use MP4, MOV or WebM.");
			return;
		}
		if (file.size > learn.maxVideo) {
			setError("That video is over 2 GB. Trim it or export a shorter copy first.");
			return;
		}
		setError("");
		setBusy(`Copying ${file.name}`);
		const ctl = new AbortController();
		upload.current = ctl;
		try {
			const v = await learn.drop(file, ctl.signal);
			if (alive.current && !ctl.signal.aborted) onDraft(v.draft.id);
		} catch (e) {
			if (alive.current) setError(ctl.signal.aborted ? "The upload was cancelled. Nothing was kept." : msg$1(e));
		} finally {
			upload.current = null;
			if (alive.current) setBusy("");
		}
	};
	const blank = async () => {
		setError("");
		setBusy("Making a blank style");
		try {
			const v = await learn.create();
			if (alive.current) onDraft(v.draft.id);
		} catch (e) {
			if (alive.current) setError(msg$1(e));
		} finally {
			if (alive.current) setBusy("");
		}
	};
	const drop = (e) => {
		e.preventDefault();
		setOver(false);
		send(e.dataTransfer.files[0]);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "learn-drop",
		children: [/* @__PURE__ */ jsx("div", {
			className: "crumb-row",
			children: /* @__PURE__ */ jsx(Button, {
				kind: "quiet",
				icon: "back",
				disabled: !!busy,
				onClick: onBack,
				children: "Home"
			})
		}), /* @__PURE__ */ jsxs(Panel, {
			as: "section",
			className: `drop${over ? " over" : ""}`,
			"aria-label": "Drop a video",
			"aria-busy": !!busy,
			onDragOver: (e) => {
				e.preventDefault();
				if (!busy) setOver(true);
			},
			onDragLeave: () => setOver(false),
			onDrop: drop,
			children: [
				/* @__PURE__ */ jsx(Px, { mode: "mark" }),
				/* @__PURE__ */ jsx("h2", {
					className: "h1",
					children: "Learn a style from a video"
				}),
				/* @__PURE__ */ jsx("p", { children: "Drop a video you like. Motioncut measures its colours and pace, sets them in a draft style, and you tune the rest." }),
				/* @__PURE__ */ jsxs("div", {
					className: "row",
					children: [/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						icon: "down",
						disabled: !!busy,
						onClick: () => input.current?.click(),
						children: "Choose a video"
					}), /* @__PURE__ */ jsx(Button, {
						disabled: !!busy,
						onClick: () => void blank(),
						children: "Start from a blank style"
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "faint small",
					children: "MP4, MOV or WebM, up to 2 GB. The first 2 minutes are measured. The file stays on this Mac."
				}),
				/* @__PURE__ */ jsx("input", {
					ref: input,
					type: "file",
					accept: "video/*",
					className: "sr",
					tabIndex: -1,
					"aria-hidden": "true",
					onChange: (e) => {
						const f = e.target.files?.[0];
						e.target.value = "";
						send(f);
					}
				}),
				busy && /* @__PURE__ */ jsxs("div", {
					className: "row",
					children: [/* @__PURE__ */ jsx("p", {
						className: "status-line",
						role: "status",
						children: busy
					}), upload.current && /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: () => upload.current?.abort(),
						children: "Cancel"
					})]
				}),
				/* @__PURE__ */ jsx(StatusLine, {
					text: error,
					problem: true
				})
			]
		})]
	});
}
/** One draft: the reference beside the live sample, the token editor, and Save. */
function LearnDraft({ id, theme, onBack, onSaved }) {
	const [view, setView] = useState(null);
	const [tokens, setTokens] = useState({});
	const [fonts, setFonts] = useState([]);
	const [eases, setEases] = useState([]);
	const [loadError, setLoadError] = useState("");
	const [status, setStatus] = useState(null);
	const [version, setVersion] = useState(0);
	const [pick, setPick] = useState(0);
	const [side, setSide] = useState("stills");
	const [saving, setSaving] = useState(false);
	const [sending, setSending] = useState(false);
	const [saveError, setSaveError] = useState("");
	const [name, setName] = useState("");
	const [keep, setKeep] = useState(false);
	const [starting, setStarting] = useState(false);
	const openChat = useOpenDraftChat(learn.setChat);
	const fail = (e) => setStatus({
		text: msg$1(e),
		problem: true
	});
	useEffect(() => {
		openDraft.set(id);
	}, [id]);
	const leave = () => {
		openDraft.set("");
		onBack();
	};
	/** Set by a token edit or a stylist chat: then Back asks before it drops the draft. */
	const touched = useRef(false);
	const [leaving, setLeaving] = useState(false);
	const [discarding, setDiscarding] = useState(false);
	const discard = () => {
		setDiscarding(true);
		learn.discard(id).then(leave, (e) => {
			setDiscarding(false);
			setLeaving(false);
			fail(e);
		});
	};
	/** Back: an untouched draft with no video is a copy nobody wanted, so it goes; anything else asks. */
	const back = () => {
		const d = view?.draft;
		if (!d) return leave();
		if (!touched.current && !d.hasVideo && !d.chat?.slotKey) learn.discard(id).then(leave, leave);
		else setLeaving(true);
	};
	const reload = useCallback(async () => {
		try {
			const v = await learn.read(id);
			setView(v);
			setTokens(v.tokens);
			setLoadError("");
		} catch (e) {
			setLoadError(msg$1(e));
		}
	}, [id]);
	useEffect(() => {
		reload();
	}, [reload]);
	useEffect(() => {
		learn.fonts().then((f) => {
			setFonts(f.fonts);
			setEases(f.eases);
		}, () => void 0);
	}, []);
	const viewRef = useRef(view);
	viewRef.current = view;
	const lastChanged = useRef(null);
	useEffect(() => {
		let alive = true;
		const t = window.setInterval(async () => {
			if (document.visibilityState !== "visible") return;
			try {
				const v = viewRef.current;
				if (v && (running(v.analyzeJob) || running(v.compareJob))) {
					const next = await learn.read(id);
					if (!alive) return;
					setView(next);
					if (running(v.analyzeJob) && !running(next.analyzeJob)) setTokens(next.tokens);
					if (running(v.compareJob) && !running(next.compareJob) && next.compare.length) setSide("pairs");
				}
				const { changed } = await editor.changed(id);
				if (!alive) return;
				if (lastChanged.current !== null && changed !== lastChanged.current) setVersion((x) => x + 1);
				lastChanged.current = changed;
			} catch {}
		}, POLL_MS);
		return () => {
			alive = false;
			clearInterval(t);
		};
	}, [id]);
	const queue = useMemo(() => patchQueue((p) => {
		learn.tokens(id, p).then((a) => {
			setTokens(a.tokens);
			lastChanged.current = a.changed;
			setVersion((x) => x + 1);
		}, (e) => {
			fail(e);
			reload();
		});
	}), [id, reload]);
	useEffect(() => () => queue.flush(), [queue]);
	const change = (p) => {
		touched.current = true;
		setTokens((t) => merge(t, p));
		queue.push(p);
	};
	if (loadError && !view) return /* @__PURE__ */ jsxs("div", {
		className: "ed-missing",
		children: [/* @__PURE__ */ jsx(StatusLine, {
			text: `This style draft could not be opened. ${loadError}`,
			problem: true
		}), /* @__PURE__ */ jsx(Button, {
			icon: "back",
			onClick: leave,
			children: "Back to Home"
		})]
	});
	if (!view) return null;
	const d = view.draft;
	const a = view.analysis;
	const measuring = running(view.analyzeJob);
	const comparing = running(view.compareJob);
	const job = measuring ? view.analyzeJob : comparing ? view.compareJob : null;
	const stills = view.stills;
	const still = stills[Math.min(pick, Math.max(0, stills.length - 1))];
	const pairs = view.compare.filter((n) => n.startsWith("pair-"));
	const palette = tokens.palette ?? {};
	const family = tokens.type?.display?.family ?? "";
	const measured = swatches(a?.palette);
	const failed = view.analyzeJob?.state === "failed" ? view.analyzeJob.message || "Measuring failed." : "";
	const cancelled = view.analyzeJob?.state === "cancelled";
	const unmeasured = d.hasVideo && !measuring && !a;
	const setCount = d.hasVideo ? tokens.measured?.length ?? 0 : 0;
	const title = (tokens.name && tokens.name !== styleName(d.from) ? tokens.name : "") || d.title || "New style";
	const linked = !!d.chat?.slotKey;
	const saveBlock = measuring ? "Wait for measuring to finish, or cancel it." : comparing ? "Wait for Compare to finish." : "";
	const measure = () => {
		setStarting(true);
		learn.analyze(id).then(() => reload(), fail).finally(() => setStarting(false));
	};
	const cancel = () => {
		if (job) editor.cancel(id, job.id).then(() => reload(), fail);
	};
	const chat = () => {
		touched.current = true;
		openChat(id, d.chat?.slotKey, d.title || "Learn a style").then(() => {
			if (!linked) setStatus({
				text: "A new stylist chat opened with this draft named in it. It is not linked to this page, so this button starts a new chat each time.",
				problem: false
			});
		}, fail);
	};
	const openSave = () => {
		setName(title === "New style" ? "" : title);
		setSaveError("");
		setSaving(true);
	};
	const closeSave = () => {
		if (!sending) setSaving(false);
	};
	const slide = (k) => {
		const sl = SLIDERS[k];
		const v = sl.read(tokens);
		return /* @__PURE__ */ jsxs("div", {
			className: "slide",
			children: [
				/* @__PURE__ */ jsx(Slider, {
					label: sl.label,
					min: sl.min,
					max: sl.max,
					step: sl.step,
					value: v,
					onChange: (x) => change(sliderPatch(k, x))
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "v mono",
					children: [k === "energy" ? Math.round(v * 100) : v, sl.unit && ` ${sl.unit}`]
				}),
				sl.hint && /* @__PURE__ */ jsx("p", {
					className: "faint micro slide-note",
					children: sl.hint
				})
			]
		});
	};
	const save = async () => {
		if (sending) return;
		setSending(true);
		setSaveError("");
		try {
			const s = await learn.save(id, name.trim(), keep);
			openDraft.set("");
			setSaving(false);
			onSaved(s.style.name);
		} catch (e) {
			setSaveError(msg$1(e));
		} finally {
			setSending(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: d.hasVideo ? "learn has-ref" : "learn",
		children: [
			/* @__PURE__ */ jsxs(Panel, {
				className: "ed-top",
				children: [
					/* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						icon: "back",
						"aria-label": "Back to Home",
						onClick: back
					}),
					/* @__PURE__ */ jsx("h2", {
						className: "title trunc",
						children: title
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "chip",
						children: [/* @__PURE__ */ jsx("i", { style: { background: palette.accent } }), d.hasVideo ? setCount ? "Measured from your video" : "From your video" : `Starts from ${styleName(d.from) || "a built-in style"}`]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "learn-acts",
						children: [
							/* @__PURE__ */ jsx(Button, {
								icon: "chat",
								title: linked ? void 0 : "Not linked yet: opens a new chat each time",
								onClick: chat,
								children: linked ? "Open chat" : "New chat"
							}),
							d.hasVideo && /* @__PURE__ */ jsx(Button, {
								disabled: comparing || measuring,
								onClick: () => learn.compare(id).then(() => reload(), fail),
								children: comparing ? "Comparing" : "Compare"
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "primary",
								disabled: !!saveBlock,
								title: saveBlock || void 0,
								onClick: openSave,
								children: "Save style"
							})
						]
					})
				]
			}),
			job && /* @__PURE__ */ jsxs(Panel, {
				className: "learn-job",
				role: "status",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "row",
					children: [
						/* @__PURE__ */ jsx("b", { children: measuring ? "Measuring your video" : "Taking stills side by side" }),
						/* @__PURE__ */ jsx("span", {
							className: "faint small grow trunc",
							children: job.message
						}),
						/* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							onClick: cancel,
							children: "Cancel"
						})
					]
				}), /* @__PURE__ */ jsx(Progress, {
					anim: true,
					value: job.progress ?? .05,
					label: "Progress"
				})]
			}),
			status && /* @__PURE__ */ jsxs("div", {
				className: "ed-status",
				children: [/* @__PURE__ */ jsx(StatusLine, {
					text: status.text,
					problem: status.problem
				}), /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "x",
					"aria-label": "Dismiss",
					onClick: () => setStatus(null)
				})]
			}),
			(failed || cancelled || unmeasured) && !measuring && /* @__PURE__ */ jsxs("div", {
				className: "ed-status",
				children: [/* @__PURE__ */ jsx(StatusLine, {
					text: failed || (cancelled ? "Measuring was cancelled." : "This video has not been measured yet."),
					problem: !!failed
				}), /* @__PURE__ */ jsx(Button, {
					disabled: starting,
					onClick: measure,
					children: a ? "Measure again" : "Measure"
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "learn-main",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "learn-views",
					children: [d.hasVideo && /* @__PURE__ */ jsxs(Panel, {
						as: "section",
						className: "ref",
						"aria-label": "Your video",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "pane-head",
								children: [/* @__PURE__ */ jsx("h3", {
									className: "label",
									children: "Your video"
								}), pairs.length > 0 && /* @__PURE__ */ jsx(Tabs, {
									label: "Reference view",
									value: side,
									onChange: setSide,
									options: [{
										value: "stills",
										label: "Stills"
									}, {
										value: "pairs",
										label: "Side by side"
									}]
								})]
							}),
							side === "pairs" && pairs.length > 0 ? /* @__PURE__ */ jsx("div", {
								className: "pairs",
								children: pairs.map((p) => /* @__PURE__ */ jsx("img", {
									src: learn.stillUrl(id, p),
									alt: `Draft and original at ${p.replace(/^pair-\d+-at-|\.jpg$/g, "")}`
								}, p))
							}) : still ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
								className: "ref-frame",
								children: [/* @__PURE__ */ jsx("img", {
									src: learn.stillUrl(id, still.file),
									alt: `Your video at ${clock(still.time)}`
								}), /* @__PURE__ */ jsx("span", {
									className: "tc-tag mono",
									children: clock(still.time)
								})]
							}), /* @__PURE__ */ jsx("div", {
								className: "thumbs",
								role: "listbox",
								"aria-label": "Stills",
								children: stills.map((s, i) => /* @__PURE__ */ jsx("button", {
									type: "button",
									role: "option",
									"aria-selected": s === still,
									onClick: () => setPick(i),
									"aria-label": `Still at ${clock(s.time)}`,
									children: /* @__PURE__ */ jsx("img", {
										src: learn.stillUrl(id, s.file),
										alt: ""
									})
								}, s.file))
							})] }) : /* @__PURE__ */ jsxs("div", {
								className: "ref-empty",
								children: [/* @__PURE__ */ jsx(Px, { mode: "mark" }), /* @__PURE__ */ jsx("p", {
									className: "small muted",
									children: measuring ? "Stills show up here once they are taken." : "No stills yet."
								})]
							}),
							a && /* @__PURE__ */ jsxs("dl", {
								className: "facts",
								children: [
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Shots" }), /* @__PURE__ */ jsx("dd", { children: a.shots ?? 0 })] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Shot length" }), /* @__PURE__ */ jsx("dd", { children: a.shotSeconds ? `${a.shotSeconds.median.toFixed(1)} s` : "-" })] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Cuts a minute" }), /* @__PURE__ */ jsx("dd", { children: a.cutsPerMinute ?? "-" })] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Tempo" }), /* @__PURE__ */ jsx("dd", { children: a.bpm ? `${Math.round(a.bpm)} bpm` : "-" })] }),
									measured.length > 0 && /* @__PURE__ */ jsxs("div", {
										className: "wide",
										children: [/* @__PURE__ */ jsx("dt", { children: "Measured colours" }), /* @__PURE__ */ jsx("dd", {
											className: "chips",
											children: measured.map((h) => /* @__PURE__ */ jsx("i", {
												title: h,
												style: { background: h }
											}, h))
										})]
									})
								]
							})
						]
					}), /* @__PURE__ */ jsxs("section", {
						className: "sample-pane stage-pane",
						"aria-label": "Draft style sample",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "pane-head",
							children: [
								/* @__PURE__ */ jsx("h3", {
									className: "label",
									children: "Draft style"
								}),
								/* @__PURE__ */ jsxs("span", {
									className: "live",
									children: [/* @__PURE__ */ jsx("i", { "aria-hidden": "true" }), "Live"]
								}),
								/* @__PURE__ */ jsx("span", {
									className: "faint micro",
									children: "Updates as you tune"
								})
							]
						}), /* @__PURE__ */ jsx(SamplePlayer, {
							src: `${fileUrl(id, "index.html")}?v=${version}`,
							startAt: 1.6
						})]
					})]
				}), !d.hasVideo && /* @__PURE__ */ jsxs("section", {
					className: "origin",
					"aria-label": "Starting point",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "origin-chips",
							"aria-hidden": "true",
							children: COLOR_ROLES.map((r) => /* @__PURE__ */ jsx("i", { style: { background: palette[r.key] } }, r.key))
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "origin-txt",
							children: [/* @__PURE__ */ jsxs("p", {
								className: "origin-k",
								children: ["Copied from ", /* @__PURE__ */ jsx("b", { children: styleName(d.from) || "a built-in style" })]
							}), /* @__PURE__ */ jsx("p", {
								className: "faint small",
								children: [
									family && `${family} titles`,
									tokens.type?.body?.family && `${tokens.type.body.family} body`,
									tokens.motion?.shot_len !== void 0 && `${tokens.motion.shot_len} s shots`,
									tokens.motion?.energy !== void 0 && `energy ${Math.round(tokens.motion.energy * 100)}`
								].filter(Boolean).join(" · ")
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "faint micro origin-tip",
							children: "Tune it on the right, or describe the look you want in chat. To copy a video instead, go back and pick Learn a style."
						})
					]
				})]
			}),
			/* @__PURE__ */ jsxs(Panel, {
				as: "aside",
				className: "insp tokens",
				"aria-label": "Token editor",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "tk-head",
						children: [/* @__PURE__ */ jsx("h3", {
							className: "h2",
							children: "Tune the look"
						}), /* @__PURE__ */ jsx("span", {
							className: "faint micro",
							children: "Saves as you go"
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "tk-sec",
						"aria-labelledby": "tk-colour",
						children: [/* @__PURE__ */ jsxs("h4", {
							id: "tk-colour",
							className: "tk-t",
							children: [/* @__PURE__ */ jsx("span", {
								className: "mono",
								children: "01"
							}), "Colour"]
						}), /* @__PURE__ */ jsx("div", {
							className: "swatches",
							children: COLOR_ROLES.map((r) => /* @__PURE__ */ jsxs("label", {
								className: "swatch",
								title: `Change ${r.label.toLowerCase()}`,
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "sw",
										style: { background: palette[r.key] }
									}),
									/* @__PURE__ */ jsx("span", {
										className: "n",
										children: r.label
									}),
									/* @__PURE__ */ jsx("span", {
										className: "hex mono",
										children: (palette[r.key] ?? "").toUpperCase() || "-"
									}),
									/* @__PURE__ */ jsx("input", {
										type: "color",
										className: "sr",
										value: palette[r.key] ?? "#000000",
										"aria-label": `${r.label} colour`,
										onChange: (e) => change(colorPatch(r.key, e.target.value))
									})
								]
							}, r.key))
						})]
					}),
					fonts.length > 0 && /* @__PURE__ */ jsxs("section", {
						className: "tk-sec",
						"aria-labelledby": "tk-type",
						children: [/* @__PURE__ */ jsxs("h4", {
							id: "tk-type",
							className: "tk-t",
							children: [/* @__PURE__ */ jsx("span", {
								className: "mono",
								children: "02"
							}), "Type"]
						}), /* @__PURE__ */ jsx(Select, {
							label: "Title font",
							value: family,
							onChange: (f) => {
								const c = fonts.find((x) => x.family === f);
								if (c) change(fontPatch(c));
							},
							options: [...fonts.some((f) => f.family === family) ? [] : [{
								value: family,
								label: family || "Font"
							}], ...fonts.map((f) => ({
								value: f.family,
								label: f.family
							}))]
						})]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "tk-sec",
						"aria-labelledby": "tk-motion",
						children: [
							/* @__PURE__ */ jsxs("h4", {
								id: "tk-motion",
								className: "tk-t",
								children: [/* @__PURE__ */ jsx("span", {
									className: "mono",
									children: "03"
								}), "Motion"]
							}),
							slide("pace"),
							slide("energy"),
							eases.length > 0 && /* @__PURE__ */ jsx(Select, {
								label: "Ease",
								value: tokens.motion?.ease_out ?? "",
								onChange: (e) => change(easePatch(e)),
								options: [...eases.includes(tokens.motion?.ease_out ?? "") ? [] : [{
									value: tokens.motion?.ease_out ?? "",
									label: tokens.motion?.ease_out || "Ease"
								}], ...eases.map((e) => ({
									value: e,
									label: e
								}))]
							})
						]
					}),
					/* @__PURE__ */ jsxs("section", {
						className: "tk-sec",
						"aria-labelledby": "tk-shape",
						children: [/* @__PURE__ */ jsxs("h4", {
							id: "tk-shape",
							className: "tk-t",
							children: [/* @__PURE__ */ jsx("span", {
								className: "mono",
								children: "04"
							}), "Shape"]
						}), slide("radius")]
					}),
					setCount > 0 && /* @__PURE__ */ jsxs("p", {
						className: "faint micro tk-note",
						children: [
							setCount,
							" values were set from your video (",
							(tokens.measured ?? []).map((m) => MEASURED[m] ?? m).join(", "),
							"). The rest are chosen; change any of them."
						]
					})
				]
			}),
			/* @__PURE__ */ jsx(Dialog, {
				open: saving,
				title: "Save this style",
				theme,
				onClose: closeSave,
				footer: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
					onClick: closeSave,
					disabled: sending,
					children: "Cancel"
				}), /* @__PURE__ */ jsx(Button, {
					kind: "primary",
					disabled: sending || name.trim().length < 2 || !!saveBlock,
					onClick: () => void save(),
					children: sending ? "Saving…" : "Save"
				})] }),
				children: /* @__PURE__ */ jsxs("form", {
					className: "save-form",
					onSubmit: (e) => {
						e.preventDefault();
						if (name.trim().length >= 2 && !saveBlock) save();
					},
					children: [
						/* @__PURE__ */ jsx(Field, {
							label: "Name",
							value: name,
							maxLength: 40,
							placeholder: "Name it by its look, like Night Ink",
							disabled: sending,
							onChange: (e) => {
								setName(e.target.value);
								setSaveError("");
							}
						}),
						d.hasVideo && /* @__PURE__ */ jsxs("label", {
							className: "check",
							children: [/* @__PURE__ */ jsx("input", {
								type: "checkbox",
								checked: keep,
								disabled: sending,
								onChange: (e) => setKeep(e.target.checked)
							}), /* @__PURE__ */ jsxs("span", { children: ["Keep my video with the style", /* @__PURE__ */ jsx("small", {
								className: "faint",
								children: "On: it moves into the saved style's folder on this Mac and is deleted with the style. Off: it is deleted now; 6 small stills stay."
							})] })]
						}),
						/* @__PURE__ */ jsx(StatusLine, {
							text: saveError || saveBlock,
							problem: true
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(Dialog, {
				open: leaving,
				title: "Leave without saving?",
				theme,
				onClose: () => {
					if (!discarding) setLeaving(false);
				},
				footer: /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: () => setLeaving(false),
						disabled: discarding,
						children: "Cancel"
					}),
					/* @__PURE__ */ jsx(Button, {
						onClick: leave,
						disabled: discarding,
						children: "Keep as draft"
					}),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						onClick: discard,
						disabled: discarding,
						children: discarding ? "Discarding…" : "Discard"
					})
				] }),
				children: /* @__PURE__ */ jsx("p", {
					className: "muted",
					children: d.hasVideo ? "This draft is not a style yet. Keep it under Style drafts on Home to finish later, or discard it with its copy of your video." : "This draft is not a style yet. Keep it under Style drafts on Home to finish later, or discard it."
				})
			})
		]
	});
}
// src/art/Art.tsx
var GREEN = ["#9ED3A3", "#3C6E47"];
var bar = (h, i) => /* @__PURE__ */ jsx("i", {
	className: "grow-y",
	style: {
		height: `${h}%`,
		background: i > 3 ? GREEN[1] : GREEN[0]
	}
}, i);
function Art({ art }) {
	switch (art) {
		case "bars": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: { background: "#FBFAF6" },
			children: [/* @__PURE__ */ jsx("div", {
				className: "ttl",
				style: { color: "#222" },
				children: "Price per watt"
			}), /* @__PURE__ */ jsx("div", {
				className: "bars",
				children: [
					92,
					70,
					52,
					38,
					26,
					18
				].map(bar)
			})]
		});
		case "big": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: {
				background: "#14233A",
				color: "#F3E7B0"
			},
			children: [/* @__PURE__ */ jsx("div", {
				className: "big mv",
				children: "+18%"
			}), /* @__PURE__ */ jsx("div", {
				className: "ttl",
				style: {
					top: "auto",
					bottom: "16%",
					color: "#F3E7B0",
					opacity: .7
				},
				children: "Revenue, Q3"
			})]
		});
		case "type": return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: {
				background: "#F6F6F2",
				color: "#1B1B1B",
				display: "grid",
				placeItems: "center"
			},
			children: /* @__PURE__ */ jsx("div", {
				className: "mv",
				style: {
					fontFamily: "Urbanist, sans-serif",
					fontWeight: 900,
					fontSize: "2.4em",
					lineHeight: 1,
					letterSpacing: -1
				},
				children: "DRIZZLE"
			})
		});
		case "ui": return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: { background: "#EEF4FB" },
			children: /* @__PURE__ */ jsxs("div", {
				className: "mv",
				style: {
					position: "absolute",
					left: "14%",
					top: "18%",
					width: "60%",
					height: "62%",
					background: "#fff",
					borderRadius: 6,
					boxShadow: "0 2px 8px rgba(0,0,0,.1)"
				},
				children: [
					/* @__PURE__ */ jsx("div", { style: {
						height: "16%",
						background: "#E4EDF7",
						borderRadius: "6px 6px 0 0"
					} }),
					/* @__PURE__ */ jsx("div", { style: {
						margin: "10% 10% 0",
						height: "10%",
						width: "50%",
						background: "#7EB2E6",
						borderRadius: 3
					} }),
					/* @__PURE__ */ jsx("div", { style: {
						margin: "6% 10% 0",
						height: "8%",
						width: "70%",
						background: "#E4EDF7",
						borderRadius: 3
					} })
				]
			})
		});
		case "notes": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: { background: "#F4F1EA" },
			children: [/* @__PURE__ */ jsx("div", {
				className: "mv",
				style: {
					position: "absolute",
					left: "12%",
					top: "20%",
					width: "40%",
					height: "52%",
					background: "#FFF6C9",
					borderRadius: 4,
					boxShadow: "0 2px 6px rgba(0,0,0,.08)",
					transform: "rotate(-3deg)"
				}
			}), /* @__PURE__ */ jsx("div", { style: {
				position: "absolute",
				left: "48%",
				top: "28%",
				width: "38%",
				height: "48%",
				background: "#DCEBD7",
				borderRadius: 4,
				boxShadow: "0 2px 6px rgba(0,0,0,.08)",
				transform: "rotate(2deg)"
			} })]
		});
		case "board": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: { background: "#FCFCFB" },
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "mv",
					style: {
						position: "absolute",
						left: "10%",
						top: "16%",
						width: "20%",
						height: "30%",
						background: "linear-gradient(160deg, #3D7BF0, #A9C4F7)",
						borderRadius: 3,
						boxShadow: "0 2px 6px rgba(0,0,0,.08)"
					}
				}),
				/* @__PURE__ */ jsx("div", { style: {
					position: "absolute",
					left: "70%",
					top: "12%",
					width: "18%",
					height: "24%",
					background: "linear-gradient(180deg, #F4F8EC, #C2F25E)",
					borderRadius: 3,
					boxShadow: "0 2px 6px rgba(0,0,0,.08)"
				} }),
				/* @__PURE__ */ jsx("div", { style: {
					position: "absolute",
					left: "62%",
					top: "60%",
					width: "22%",
					height: "28%",
					background: "linear-gradient(135deg, #7A5CC7 50%, #F3E3B0 50%)",
					borderRadius: 3,
					boxShadow: "0 2px 6px rgba(0,0,0,.08)"
				} }),
				/* @__PURE__ */ jsx("div", {
					style: {
						position: "absolute",
						left: "18%",
						top: "62%",
						width: "16%",
						height: "22%",
						background: "#EAF6EE",
						borderRadius: 3,
						boxShadow: "0 2px 6px rgba(0,0,0,.08)",
						display: "grid",
						placeItems: "center"
					},
					children: /* @__PURE__ */ jsx("div", { style: {
						width: "46%",
						aspectRatio: "1",
						borderRadius: "50%",
						background: "#5AC078"
					} })
				}),
				/* @__PURE__ */ jsx("div", { style: {
					position: "absolute",
					left: "40%",
					top: "47%",
					width: "20%",
					height: 3,
					background: "#121212",
					borderRadius: 2
				} })
			]
		});
		case "line": return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: { background: "#FBFAF6" },
			children: /* @__PURE__ */ jsx("svg", {
				className: "line",
				viewBox: "0 0 100 50",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				children: /* @__PURE__ */ jsx("polyline", {
					className: "mv",
					points: "0,44 18,38 34,40 52,26 70,22 86,10 100,6",
					fill: "none",
					stroke: "#3C6E47",
					strokeWidth: "2.4",
					vectorEffect: "non-scaling-stroke"
				})
			})
		});
		case "paper": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: { background: "#D3CA8A" },
			children: [
				/* @__PURE__ */ jsx("div", { style: {
					position: "absolute",
					right: "16%",
					bottom: "18%",
					width: "34%",
					aspectRatio: "1",
					borderRadius: "50%",
					background: "#73A47F"
				} }),
				[
					[34, 30],
					[46, 52],
					[58, 40],
					[70, 24]
				].map(([l, h], i) => /* @__PURE__ */ jsx("i", {
					className: "grow-y",
					style: {
						position: "absolute",
						left: `${l}%`,
						bottom: "18%",
						width: "11%",
						height: `${h}%`,
						background: i % 2 ? "#5C5848" : "#2A2A22",
						outline: "2px solid #EFE7CF"
					}
				}, i)),
				/* @__PURE__ */ jsx("div", { style: {
					position: "absolute",
					left: 0,
					right: 0,
					bottom: 0,
					height: "18%",
					background: "#A69E6E"
				} }),
				/* @__PURE__ */ jsx("div", {
					className: "mv",
					style: {
						position: "absolute",
						left: "10%",
						top: "16%",
						padding: "2px 6px",
						background: "#E8D345",
						color: "#7A1400",
						fontWeight: 800,
						fontSize: ".7em"
					},
					children: "1873"
				})
			]
		});
		default: return /* @__PURE__ */ jsx("div", { className: "art art-blank" });
	}
}
/** A saved style's stand-in drawn from its own colours: background, a card with a title and lines, an accent. */
function PaletteArt({ palette }) {
	const { bg, surface = bg, text, accent } = palette;
	return /* @__PURE__ */ jsx("div", {
		className: "art art-pal",
		style: { background: bg },
		children: /* @__PURE__ */ jsxs("div", {
			className: "card",
			style: { background: surface },
			children: [
				/* @__PURE__ */ jsx("i", { style: {
					background: text,
					width: "58%",
					height: "14%"
				} }),
				/* @__PURE__ */ jsx("i", { style: {
					background: text,
					width: "76%",
					opacity: .55
				} }),
				/* @__PURE__ */ jsx("i", { style: {
					background: text,
					width: "52%",
					opacity: .55
				} }),
				/* @__PURE__ */ jsx("i", {
					className: "mv",
					style: {
						background: accent,
						width: "26%",
						height: "12%",
						marginTop: "auto"
					}
				})
			]
		})
	});
}
/** A style card's stand-in when the style has no rendered sample yet. */
function StyleArt({ art, palette }) {
	if (!art && palette?.bg) return /* @__PURE__ */ jsx(PaletteArt, { palette });
	return /* @__PURE__ */ jsx(Art, { art });
}
// src/pages/Setup.tsx
/** What each row is for, when the backend's message has nothing better to say. */
var ABOUT = {
	engine: "HyperFrames, kept in the app's own folder.",
	ffmpeg: "Static FFmpeg and ffprobe for this computer. Checked by SHA-256 before use.",
	browser: "Chrome or Chromium for rendering. Installs a headless shell if none is found.",
	node: "Node 22 or newer, which runs the video engine.",
	voice: "Narration, music and sound effects. Add your ElevenLabs key in Settings.",
	"local-voices": "Kokoro voice model, for narration without ElevenLabs.",
	captions: "Whisper model for word timings on your own audio."
};
var ACTION_LABEL = {
	install: "Install",
	retry: "Retry",
	cancel: "Cancel",
	"use-system": "Use system FFmpeg"
};
function Row$1({ row, busy, onAction, onSettings }) {
	const installing = row.state === "installing";
	const desc = !installing && row.message ? row.message : ABOUT[row.id] ?? "";
	const isDone = row.state === "ready";
	const doneText = row.id === "engine" || row.id === "ffmpeg" ? `Installed · ${row.version}` : "Ready";
	const failed = row.state === "failed" || row.state === "cancelled";
	return /* @__PURE__ */ jsxs("div", {
		className: `setup-row${row.optional ? " opt" : ""}`,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "name",
				children: row.label
			}),
			/* @__PURE__ */ jsx("div", {
				className: "desc",
				children: failed && row.message ? row.message : desc
			}),
			/* @__PURE__ */ jsx("div", {
				className: "act",
				children: isDone ? /* @__PURE__ */ jsx("span", {
					className: "done",
					children: doneText
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [
					row.size_mb > 0 && /* @__PURE__ */ jsxs("span", {
						className: "size",
						children: [row.size_mb, " MB"]
					}),
					row.id === "voice" && /* @__PURE__ */ jsx(Button, {
						iconEnd: "fwd",
						onClick: onSettings,
						children: "Open Settings"
					}),
					row.actions.map((a) => /* @__PURE__ */ jsx(Button, {
						disabled: busy,
						kind: a === "cancel" ? "quiet" : !row.optional && (a === "install" || a === "retry") ? "primary" : "secondary",
						icon: !row.optional && a === "install" ? "down" : void 0,
						"aria-label": `${ACTION_LABEL[a] ?? a} ${row.label}`,
						onClick: () => onAction(row, a),
						children: a === "install" && !row.optional && row.id === "browser" ? "Install browser" : ACTION_LABEL[a] ?? a
					}, a))
				] })
			}),
			installing && /* @__PURE__ */ jsxs("div", {
				className: "prog",
				children: [
					/* @__PURE__ */ jsx("span", { children: row.message || "Installing" }),
					/* @__PURE__ */ jsxs("span", {
						className: "mono",
						children: [Math.round(row.progress * 100), "%"]
					}),
					/* @__PURE__ */ jsx(Progress, {
						value: row.progress,
						label: `${row.label} progress`,
						anim: true
					})
				]
			})
		]
	});
}
/** The collapsed card: "Ready · HyperFrames 0.9.81 · FFmpeg 9.1". */
function ReadyLine({ text, onDetails }) {
	const parts = text.split(" · ");
	return /* @__PURE__ */ jsxs(Panel, {
		className: "ready",
		role: "status",
		children: [
			/* @__PURE__ */ jsx(Px, { mode: "ready" }),
			/* @__PURE__ */ jsx("span", {
				className: "t",
				children: parts[0]
			}),
			parts.slice(1).map((p) => /* @__PURE__ */ jsxs("span", {
				style: { display: "contents" },
				children: [/* @__PURE__ */ jsx("span", {
					className: "sep",
					"aria-hidden": "true",
					children: "·"
				}), /* @__PURE__ */ jsx("span", { children: p })]
			}, p)),
			/* @__PURE__ */ jsx("span", { className: "grow" }),
			/* @__PURE__ */ jsx(Button, {
				kind: "quiet",
				iconEnd: "chev",
				onClick: onDetails,
				children: "Details"
			})
		]
	});
}
/** The setup card (spec 01). Nothing installs until the user clicks. */
function SetupCard({ onSettings }) {
	const [answer, setAnswer] = useState(null);
	const [error, setError] = useState("");
	const [open, setOpen] = useState(false);
	const [busy, setBusy] = useState(false);
	const alive = useRef(true);
	const load = useCallback(async () => {
		try {
			const a = await setup.status();
			if (alive.current) {
				setAnswer(a);
				setError("");
			}
		} catch (e) {
			if (alive.current) setError(e.message);
		}
	}, []);
	useEffect(() => {
		alive.current = true;
		load();
		return () => {
			alive.current = false;
		};
	}, [load]);
	const installing = !!answer?.data.rows.some((r) => r.state === "installing");
	useEffect(() => {
		if (!installing || answer?.demo) return;
		const id = setInterval(() => {
			if (!document.hidden) load();
		}, 1e3);
		return () => clearInterval(id);
	}, [
		installing,
		answer?.demo,
		load
	]);
	const onAction = async (row, action) => {
		if (!answer) return;
		setBusy(true);
		try {
			if (action === "cancel") await setup.cancel(answer.demo, row.id);
			else if (action === "use-system") await setup.useSystemFfmpeg(answer.demo);
			else await setup.install(answer.demo, row.id);
			await load();
		} catch (e) {
			setError(e.message);
		} finally {
			setBusy(false);
		}
	};
	if (!answer) return error ? /* @__PURE__ */ jsx(StatusLine, {
		text: `Setup status could not be read. ${error}`,
		problem: true
	}) : null;
	const s = answer.data;
	if (s.ready && !open) return /* @__PURE__ */ jsx(ReadyLine, {
		text: s.readyLine,
		onDetails: () => setOpen(true)
	});
	const shown = s.rows.filter((r) => !(r.optional && r.id !== "voice" && r.state !== "ready" && r.actions.length === 0));
	const main = shown.filter((r) => !r.optional);
	const extra = shown.filter((r) => r.optional);
	const done = main.filter((r) => r.state === "ready").length;
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "setup",
		"aria-labelledby": "mc-setup-title",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "setup-head",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grow",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "h1",
							id: "mc-setup-title",
							children: "Set up Motioncut"
						}), /* @__PURE__ */ jsx("p", {
							className: "muted small",
							children: s.ready ? "Everything is ready." : `${done} of ${main.length} ready. Nothing installs until you click.`
						})]
					}),
					/* @__PURE__ */ jsx("span", {
						className: "setup-steps",
						"aria-hidden": "true",
						children: main.map((r) => /* @__PURE__ */ jsx("i", { className: r.state === "ready" ? "on" : r.state === "installing" ? "run" : "" }, r.id))
					}),
					s.ready && /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: () => setOpen(false),
						children: "Hide"
					})
				]
			}),
			(error || answer.demo && !isHarness()) && /* @__PURE__ */ jsx("div", {
				className: "setup-note",
				children: /* @__PURE__ */ jsx(StatusLine, {
					problem: !!error,
					text: error || "Sample rows. Setup controls arrive with the engine update."
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "setup-grid",
				children: main.map((r) => /* @__PURE__ */ jsx(Row$1, {
					row: r,
					busy,
					onAction,
					onSettings
				}, r.id))
			}),
			extra.length > 0 && /* @__PURE__ */ jsxs("div", {
				className: "setup-foot",
				children: [/* @__PURE__ */ jsx("span", {
					className: "label",
					children: "Optional"
				}), extra.map((r) => /* @__PURE__ */ jsx(Row$1, {
					row: r,
					busy,
					onAction,
					onSettings
				}, r.id))]
			})
		]
	});
}
// src/pages/Home.tsx
var STARTS = [
	{
		mode: "guided",
		k: "Guided",
		d: "An interview first. Then a brief, a storyboard and a style.",
		icon: "route"
	},
	{
		mode: "quick",
		k: "Quick",
		d: "Paste text, a link or numbers. Get a first cut now.",
		icon: "bolt"
	},
	{
		mode: "style",
		k: "Learn a style",
		d: "Drop in your own video. Save its look as a style.",
		icon: "eye"
	}
];
function Poster({ p }) {
	const [w, h] = p.ratio.split(":").map(Number);
	const [failed, setFailed] = useState(false);
	return /* @__PURE__ */ jsx("div", {
		className: "ratio-frame",
		style: {
			aspectRatio: `${w}/${h}`,
			fontSize: w >= h ? 11 : 9
		},
		children: p.poster && !failed ? /* @__PURE__ */ jsx("img", {
			src: p.poster,
			alt: "",
			loading: "lazy",
			onError: () => setFailed(true),
			style: {
				width: "100%",
				height: "100%",
				objectFit: "cover"
			}
		}) : /* @__PURE__ */ jsx(Art, { art: p.art })
	});
}
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A style's 5 s loop: plays on its own while on screen; with reduced motion, only on hover. */
function SampleLoop({ src, poster }) {
	const ref = useRef(null);
	useEffect(() => {
		const v = ref.current;
		if (!v || reducedMotion() || typeof IntersectionObserver !== "function") return;
		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting) v.play().catch(() => void 0);
			else v.pause();
		}, { threshold: .25 });
		io.observe(v);
		return () => io.disconnect();
	}, []);
	const hover = reducedMotion();
	return /* @__PURE__ */ jsx("video", {
		ref,
		src,
		poster,
		muted: true,
		loop: true,
		playsInline: true,
		preload: "auto",
		"aria-hidden": "true",
		onMouseEnter: hover ? (e) => void e.currentTarget.play().catch(() => void 0) : void 0,
		onMouseLeave: hover ? (e) => e.currentTarget.pause() : void 0
	});
}
var kindOf = (s) => s.builtIn ? "Built-in" : s.source === "custom" ? "Custom" : "Learned";
/** The sample loop, else the poster still, else a stand-in (a built-in's art or the style's own colours). */
function StyleFace({ s }) {
	const [failed, setFailed] = useState(false);
	if (s.sample) return /* @__PURE__ */ jsx(SampleLoop, {
		src: s.sample,
		poster: s.poster
	});
	if (s.poster && !failed) return /* @__PURE__ */ jsx("img", {
		src: s.poster,
		alt: "",
		loading: "lazy",
		onError: () => setFailed(true)
	});
	return /* @__PURE__ */ jsx(StyleArt, {
		art: s.art,
		palette: s.palette
	});
}
function StyleTile({ s, busy, onDuplicate, onDelete }) {
	const items = [{
		label: "Duplicate and tune",
		onSelect: () => {
			if (!busy) onDuplicate();
		}
	}];
	if (!s.builtIn) items.push({
		label: "Delete",
		onSelect: onDelete
	});
	return /* @__PURE__ */ jsxs("article", {
		className: "style",
		tabIndex: 0,
		"aria-label": `${s.name}, ${kindOf(s).toLowerCase()} style`,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "style-menu",
				children: /* @__PURE__ */ jsx(Menu, {
					label: `${s.name} actions`,
					items
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "sample",
				children: /* @__PURE__ */ jsx(StyleFace, { s })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "n",
				children: [s.name, /* @__PURE__ */ jsx("small", { children: kindOf(s) })]
			})
		]
	});
}
/** One unsaved draft: open it again, or discard it. */
function DraftTile({ d, onOpen, onDiscard }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "style draft-tile",
		children: [/* @__PURE__ */ jsx("div", {
			className: "style-menu",
			children: /* @__PURE__ */ jsx(Menu, {
				label: `${d.title} actions`,
				items: [{
					label: "Discard",
					onSelect: onDiscard
				}]
			})
		}), /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: "draft-open",
			onClick: onOpen,
			"aria-label": `Resume ${d.title}`,
			children: [/* @__PURE__ */ jsx("div", {
				className: "sample",
				children: d.palette.bg ? /* @__PURE__ */ jsx(PaletteArt, { palette: d.palette }) : /* @__PURE__ */ jsx(Art, {})
			}), /* @__PURE__ */ jsxs("div", {
				className: "n",
				children: [/* @__PURE__ */ jsx("span", {
					className: "trunc",
					children: d.title
				}), /* @__PURE__ */ jsx("small", { children: d.measuring ? "Measuring" : d.hasVideo ? "From a video" : "Unsaved" })]
			})]
		})]
	});
}
/** Reopen the draft that was open when Motioncut was left, once per page load. */
var reopened = false;
function Home({ onOpen, onSettings, onLearn, theme }) {
	const [list, setList] = useState(null);
	const [styleList, setStyleList] = useState([]);
	const [drafts, setDrafts] = useState([]);
	const [styleBusy, setStyleBusy] = useState(false);
	const [styleError, setStyleError] = useState("");
	const [styleDone, setStyleDone] = useState("");
	const [doomedStyle, setDoomedStyle] = useState(null);
	const [doomedDraft, setDoomedDraft] = useState(null);
	/** New style asks which style to start from: a draft is always a copy of one. */
	const [picking, setPicking] = useState(false);
	const [demo, setDemo] = useState(false);
	const [error, setError] = useState("");
	const [done, setDone] = useState("");
	const [doomed, setDoomed] = useState(null);
	const [deleting, setDeleting] = useState(false);
	const start = useStartChat();
	useEffect(() => {
		let alive = true;
		projects.list().then((a) => {
			if (alive) {
				setList(a.data);
				setDemo(a.demo);
			}
		}, (e) => {
			if (alive) {
				setList([]);
				setError(e.message);
			}
		});
		styles.list().then((a) => alive && setStyleList(a.data), () => void 0);
		learn.drafts().then((list) => {
			if (!alive) return;
			setDrafts(list);
			const last = openDraft.get();
			if (last && !list.some((x) => x.id === last)) openDraft.set("");
			if (last && !reopened && list.some((x) => x.id === last)) {
				reopened = true;
				onLearn(last);
			}
			reopened = true;
		}, () => void 0);
		return () => {
			alive = false;
		};
	}, []);
	const go = (mode, title) => {
		if (mode === "style") return onLearn();
		start(mode, title).catch((e) => setError(e.message));
	};
	const closeDelete = () => {
		if (!deleting) setDoomed(null);
	};
	const remove = () => {
		if (!doomed) return;
		const p = doomed;
		setDeleting(true);
		projects.remove(p.id).then((r) => {
			setList((l) => l && l.filter((x) => x.id !== p.id));
			setError("");
			setDone(`Deleted “${p.title}”. Its folder stays in Motioncut's deleted-projects folder for ${r.days} days.`);
		}, (e) => {
			setDone("");
			setError(e.message);
		}).finally(() => {
			setDeleting(false);
			setDoomed(null);
		});
	};
	/** New style (no base) or Duplicate (a base style): a draft, then its screen. */
	const draft = (from, title) => {
		if (styleBusy) return;
		setStyleBusy(true);
		setStyleError("");
		setStyleDone("");
		learn.create(from, title).then((v) => onLearn(v.draft.id), (e) => {
			setStyleError(e.message);
			setStyleBusy(false);
		});
	};
	const closeStyleDelete = () => {
		if (!styleBusy) {
			setDoomedStyle(null);
			setDoomedDraft(null);
		}
	};
	const removeStyle = () => {
		const s = doomedStyle;
		if (!s) return;
		setStyleBusy(true);
		learn.deleteStyle(s.id).then(() => {
			setStyleList((l) => l.filter((x) => x.id !== s.id));
			setStyleError("");
			setStyleDone(`Deleted the style “${s.name}”.`);
		}, (e) => {
			setStyleDone("");
			setStyleError(e.message);
		}).finally(() => {
			setStyleBusy(false);
			setDoomedStyle(null);
		});
	};
	const discardDraft = () => {
		const d = doomedDraft;
		if (!d) return;
		setStyleBusy(true);
		learn.discard(d.id).then(() => {
			setDrafts((l) => l.filter((x) => x.id !== d.id));
			if (openDraft.get() === d.id) openDraft.set("");
			setStyleError("");
			setStyleDone(`Discarded the draft “${d.title}”.`);
		}, (e) => {
			setStyleDone("");
			setStyleError(e.message);
		}).finally(() => {
			setStyleBusy(false);
			setDoomedDraft(null);
		});
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SetupCard, { onSettings }),
		/* @__PURE__ */ jsxs("section", {
			className: "hero",
			"aria-labelledby": "mc-start-title",
			children: [
				/* @__PURE__ */ jsx(Px, {
					mode: "hero",
					anim: true
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "hero-txt",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "hero-t",
						id: "mc-start-title",
						children: "Start a video"
					}), /* @__PURE__ */ jsx("p", {
						className: "hero-d",
						children: "Pick a way in. A chat opens, and the video builds here as you talk."
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "start",
					children: STARTS.map((s) => /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => go(s.mode, s.k),
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "ic",
								children: /* @__PURE__ */ jsx(Icon, { name: s.icon })
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "txt",
								children: [/* @__PURE__ */ jsx("span", {
									className: "k",
									children: s.k
								}), /* @__PURE__ */ jsx("span", {
									className: "d",
									children: s.d
								})]
							}),
							/* @__PURE__ */ jsx("span", {
								className: "go",
								"aria-hidden": "true",
								children: /* @__PURE__ */ jsx(Icon, { name: "fwd" })
							})
						]
					}, s.mode))
				})
			]
		}),
		/* @__PURE__ */ jsx(StatusLine, {
			text: error,
			problem: true
		}),
		/* @__PURE__ */ jsx(StatusLine, { text: done }),
		/* @__PURE__ */ jsxs("div", {
			className: "sec-head",
			children: [
				/* @__PURE__ */ jsx("h2", {
					className: "h2",
					children: "Projects"
				}),
				list && list.length > 0 && /* @__PURE__ */ jsx("span", {
					className: "faint small",
					children: list.length
				}),
				demo && !isHarness() && /* @__PURE__ */ jsx("span", {
					className: "faint small",
					children: "Sample projects"
				})
			]
		}),
		list === null ? /* @__PURE__ */ jsxs("div", {
			className: "skel-grid",
			"aria-label": "Loading projects",
			"aria-busy": "true",
			children: [
				/* @__PURE__ */ jsx(SkeletonCard, {}),
				/* @__PURE__ */ jsx(SkeletonCard, {}),
				/* @__PURE__ */ jsx(SkeletonCard, {})
			]
		}) : list.length === 0 ? /* @__PURE__ */ jsx("div", {
			className: "states",
			children: /* @__PURE__ */ jsx(EmptyState, {
				title: "No videos yet",
				text: "Your projects show up here. Guided is the easiest way to make the first one.",
				action: /* @__PURE__ */ jsx(Button, {
					kind: "primary",
					icon: "route",
					onClick: () => go("guided", "Guided"),
					children: "Start with Guided"
				})
			})
		}) : /* @__PURE__ */ jsx("div", {
			className: "grid-proj",
			children: list.map((p) => /* @__PURE__ */ jsxs("div", {
				className: "proj-wrap",
				children: [/* @__PURE__ */ jsx(Card, {
					onOpen: () => onOpen(p.id),
					poster: /* @__PURE__ */ jsx(Poster, { p }),
					title: p.title,
					meta: /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx("span", {
							className: "mono",
							children: clock(p.length)
						}),
						/* @__PURE__ */ jsx("span", { children: p.ratio }),
						/* @__PURE__ */ jsx("span", { children: p.style })
					] }),
					foot: p.lastRender
				}), (!demo || isHarness()) && /* @__PURE__ */ jsx("div", {
					className: "proj-menu",
					children: /* @__PURE__ */ jsx(Menu, {
						label: `${p.title} actions`,
						items: [{
							label: "Delete",
							onSelect: () => setDoomed(p)
						}]
					})
				})]
			}, p.id))
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "sec-head",
			children: [
				/* @__PURE__ */ jsx("h2", {
					className: "h2",
					children: "Styles"
				}),
				/* @__PURE__ */ jsx("span", {
					className: "faint small",
					children: "Each one plays a 5 s sample"
				}),
				/* @__PURE__ */ jsx(Button, {
					icon: "plus",
					disabled: styleBusy,
					onClick: () => styleList.length ? setPicking(true) : draft(),
					children: "New style"
				})
			]
		}),
		/* @__PURE__ */ jsx(StatusLine, {
			text: styleError,
			problem: true
		}),
		/* @__PURE__ */ jsx(StatusLine, { text: styleDone }),
		drafts.length > 0 && /* @__PURE__ */ jsxs("section", {
			className: "drafts",
			"aria-labelledby": "mc-drafts-title",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "label",
				id: "mc-drafts-title",
				children: "Style drafts, not saved yet"
			}), /* @__PURE__ */ jsx("div", {
				className: "grid-style",
				children: drafts.map((d) => /* @__PURE__ */ jsx(DraftTile, {
					d,
					onOpen: () => onLearn(d.id),
					onDiscard: () => setDoomedDraft(d)
				}, d.id))
			})]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "grid-style",
			children: styleList.map((s) => /* @__PURE__ */ jsx(StyleTile, {
				s,
				busy: styleBusy,
				onDuplicate: () => draft(s.id, `${s.name} copy`),
				onDelete: () => setDoomedStyle(s)
			}, s.id))
		}),
		/* @__PURE__ */ jsxs(Dialog, {
			open: picking,
			wide: true,
			title: "Start a new style from",
			theme,
			onClose: () => setPicking(false),
			footer: /* @__PURE__ */ jsx(Button, {
				onClick: () => setPicking(false),
				children: "Cancel"
			}),
			children: [/* @__PURE__ */ jsx("p", {
				className: "muted",
				children: "Pick the look closest to what you want. You can change its colours, type and motion next, or describe the look to the stylist in chat."
			}), /* @__PURE__ */ jsx("div", {
				className: "pick-style",
				children: styleList.map((s) => /* @__PURE__ */ jsxs("button", {
					type: "button",
					className: "style pick-tile",
					disabled: styleBusy,
					onClick: () => {
						setPicking(false);
						draft(s.id, "New style");
					},
					children: [/* @__PURE__ */ jsx("div", {
						className: "sample",
						children: /* @__PURE__ */ jsx(StyleFace, { s })
					}), /* @__PURE__ */ jsxs("div", {
						className: "n",
						children: [/* @__PURE__ */ jsx("span", {
							className: "trunc",
							children: s.name
						}), /* @__PURE__ */ jsx("small", { children: kindOf(s) })]
					})]
				}, s.id))
			})]
		}),
		/* @__PURE__ */ jsx(Dialog, {
			open: doomed !== null,
			title: `Delete “${doomed?.title ?? ""}”?`,
			theme,
			onClose: closeDelete,
			footer: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
				onClick: closeDelete,
				disabled: deleting,
				children: "Cancel"
			}), /* @__PURE__ */ jsx(Button, {
				kind: "primary",
				onClick: remove,
				disabled: deleting,
				children: deleting ? "Deleting…" : "Delete"
			})] }),
			children: /* @__PURE__ */ jsx("p", {
				className: "muted",
				children: "It leaves your projects now. Its folder, renders included, is kept for 30 days in Motioncut's deleted-projects folder, then cleared. Its chat stays."
			})
		}),
		/* @__PURE__ */ jsx(Dialog, {
			open: doomedStyle !== null,
			title: `Delete the style “${doomedStyle?.name ?? ""}”?`,
			theme,
			onClose: closeStyleDelete,
			footer: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
				onClick: closeStyleDelete,
				disabled: styleBusy,
				children: "Cancel"
			}), /* @__PURE__ */ jsx(Button, {
				kind: "primary",
				onClick: removeStyle,
				disabled: styleBusy,
				children: styleBusy ? "Deleting…" : "Delete"
			})] }),
			children: /* @__PURE__ */ jsx("p", {
				className: "muted",
				children: "It is deleted from this Mac now, with its stills and any video kept with it. This cannot be undone. Videos already made in it keep their look."
			})
		}),
		/* @__PURE__ */ jsx(Dialog, {
			open: doomedDraft !== null,
			title: `Discard “${doomedDraft?.title ?? ""}”?`,
			theme,
			onClose: closeStyleDelete,
			footer: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
				onClick: closeStyleDelete,
				disabled: styleBusy,
				children: "Keep it"
			}), /* @__PURE__ */ jsx(Button, {
				kind: "primary",
				onClick: discardDraft,
				disabled: styleBusy,
				children: styleBusy ? "Discarding…" : "Discard"
			})] }),
			children: /* @__PURE__ */ jsx("p", {
				className: "muted",
				children: doomedDraft?.hasVideo ? "The draft and the copy of its video are deleted from this Mac now. This cannot be undone. The video file you dropped is not touched." : "The draft is deleted from this Mac now. This cannot be undone."
			})
		})
	] });
}
// src/pages/Settings.tsx
var msg = (e) => e instanceof Error ? e.message : String(e);
/** Local voice ids are like `af_heart`: accent letter, gender letter, name. */
function voiceLabel(v) {
	if (v.name && v.name !== v.id) return v.name;
	const m = /^([ab])([fm])_([a-z]+)$/i.exec(v.id);
	if (!m) return v.name || v.id;
	return `${m[3][0].toUpperCase() + m[3].slice(1)} · ${m[1].toLowerCase() === "a" ? "US" : "UK"} ${m[2].toLowerCase() === "f" ? "female" : "male"}`;
}
var NARRATION = [
	{
		value: "local",
		label: "Local"
	},
	{
		value: "elevenlabs",
		label: "ElevenLabs"
	},
	{
		value: "off",
		label: "Off"
	}
];
var SOURCES = [
	{
		value: "library",
		label: "Library"
	},
	{
		value: "elevenlabs",
		label: "ElevenLabs"
	},
	{
		value: "off",
		label: "Off"
	}
];
/** One settings row: a name and a line on the left, the control on the right. */
function Row({ name, desc, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "set-row",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "set-l",
			children: [/* @__PURE__ */ jsx("div", {
				className: "name",
				children: name
			}), desc && /* @__PURE__ */ jsx("div", {
				className: "desc",
				children: desc
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "set-c",
			children
		})]
	});
}
/**
* Settings → Voice and music (spec 04). Each change is saved at once (sliders
* after a short pause). The ElevenLabs key field is write-only: it always starts
* empty and is cleared after a save, and no route sends the key back.
*/
function Settings({ onBack }) {
	const [read, setRead] = useState(null);
	const [conf, setConf] = useState(null);
	const [voices, setVoices] = useState([]);
	const [key, setKey] = useState("");
	const [account, setAccount] = useState(null);
	const [keyBusy, setKeyBusy] = useState(false);
	const [status, setStatus] = useState(null);
	const [loadError, setLoadError] = useState("");
	const [confirmRemove, setConfirmRemove] = useState(false);
	const timer = useRef(null);
	/** What the backend last confirmed, and changes not sent yet (merged, so none is dropped). */
	const saved = useRef(null);
	const pending = useRef({});
	const fail = (e) => setStatus({
		text: msg(e),
		problem: true
	});
	useEffect(() => {
		voice.read().then((r) => {
			setRead(r);
			setConf(r.settings);
			saved.current = r.settings;
		}, (e) => setLoadError(msg(e)));
	}, []);
	const provider = conf?.narration === "elevenlabs" ? "elevenlabs" : "local";
	const hasKey = !!read?.elevenlabs.hasKey;
	useEffect(() => {
		if (!conf || conf.narration === "off" || provider === "elevenlabs" && !hasKey) {
			setVoices([]);
			return;
		}
		let alive = true;
		voice.voices(provider).then((v) => alive && setVoices(v.voices), () => alive && setVoices([]));
		return () => {
			alive = false;
		};
	}, [
		provider,
		hasKey,
		conf?.narration
	]);
	const flush = () => {
		if (timer.current) clearTimeout(timer.current);
		timer.current = null;
		const changes = pending.current;
		pending.current = {};
		if (!Object.keys(changes).length) return;
		voice.save(changes).then((a) => {
			saved.current = a.settings;
			setConf({
				...a.settings,
				...pending.current
			});
			setStatus({
				text: "Saved.",
				problem: false
			});
		}, (e) => {
			if (saved.current) setConf({
				...saved.current,
				...pending.current
			});
			fail(e);
		});
	};
	const save = (changes, wait = 0) => {
		setConf((c) => c ? {
			...c,
			...changes
		} : c);
		pending.current = {
			...pending.current,
			...changes
		};
		if (timer.current) clearTimeout(timer.current);
		if (wait) timer.current = setTimeout(flush, wait);
		else flush();
	};
	const flushRef = useRef(flush);
	flushRef.current = flush;
	useEffect(() => () => flushRef.current(), []);
	const saveKey = async () => {
		const k = key.trim();
		if (!k) return;
		setKeyBusy(true);
		try {
			const a = await voice.saveKey(k);
			setAccount(a);
			setRead((r) => r ? {
				...r,
				elevenlabs: {
					...r.elevenlabs,
					hasKey: true
				}
			} : r);
			setStatus({
				text: "Key checked and saved.",
				problem: false
			});
			setKey("");
		} catch (e) {
			fail(e);
		} finally {
			setKeyBusy(false);
		}
	};
	const testKey = async () => {
		setKeyBusy(true);
		try {
			setAccount(await voice.testKey());
			setStatus({
				text: "The key works.",
				problem: false
			});
		} catch (e) {
			fail(e);
		} finally {
			setKeyBusy(false);
		}
	};
	const removeKey = async () => {
		setKeyBusy(true);
		try {
			await voice.removeKey();
			setAccount(null);
			setRead((r) => r ? {
				...r,
				elevenlabs: {
					...r.elevenlabs,
					hasKey: false
				}
			} : r);
			setStatus({
				text: "Key removed.",
				problem: false
			});
		} catch (e) {
			fail(e);
		} finally {
			setKeyBusy(false);
			setConfirmRemove(false);
		}
	};
	const voiceOptions = useMemo(() => {
		const cur = provider === "elevenlabs" ? conf?.elevenlabsVoice : conf?.localVoice;
		const list = voices.map((v) => ({
			value: v.id,
			label: voiceLabel(v)
		}));
		if (cur && !list.some((o) => o.value === cur)) list.unshift({
			value: cur,
			label: voiceLabel({ id: cur })
		});
		if (!cur) list.unshift({
			value: "",
			label: "Pick a voice"
		});
		return list;
	}, [
		voices,
		provider,
		conf?.elevenlabsVoice,
		conf?.localVoice
	]);
	if (loadError) return /* @__PURE__ */ jsxs("div", {
		className: "ed-missing",
		children: [/* @__PURE__ */ jsx(StatusLine, {
			text: `Settings could not be read. ${loadError}`,
			problem: true
		}), /* @__PURE__ */ jsx(Button, {
			icon: "back",
			onClick: onBack,
			children: "Back to Home"
		})]
	});
	if (!read || !conf) return null;
	const el = read.elevenlabs;
	const needKey = !el.hasKey && (conf.narration === "elevenlabs" || conf.music === "elevenlabs" || conf.sfx === "elevenlabs");
	return /* @__PURE__ */ jsxs("div", {
		className: "settings",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "crumb-row",
				children: /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "back",
					onClick: onBack,
					children: "Home"
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "set-head",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "h1",
					children: "Voice and music"
				}), /* @__PURE__ */ jsx("p", {
					className: "muted small",
					children: "ElevenLabs uses your own key and plan. Local voices are coming soon. The library has a few sound effects and plays music from your own folder."
				})]
			}),
			status && /* @__PURE__ */ jsxs("div", {
				className: "ed-status",
				children: [/* @__PURE__ */ jsx(StatusLine, {
					text: status.text,
					problem: status.problem
				}), /* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "x",
					"aria-label": "Dismiss",
					onClick: () => setStatus(null)
				})]
			}),
			/* @__PURE__ */ jsxs(Panel, {
				as: "section",
				className: "set-card",
				"aria-labelledby": "set-narr",
				children: [
					/* @__PURE__ */ jsx("h3", {
						id: "set-narr",
						className: "h2 set-title",
						children: "Narration"
					}),
					/* @__PURE__ */ jsx(Row, {
						name: "Voice from",
						desc: conf.narration === "local" ? "Local voices are coming soon: Motioncut cannot install them yet. Pick ElevenLabs, or Off for no narration." : conf.narration === "elevenlabs" ? "Narration uses your ElevenLabs key and plan." : "Videos have no narration.",
						children: /* @__PURE__ */ jsx(Segmented, {
							label: "Narration",
							value: conf.narration,
							options: NARRATION,
							onChange: (v) => save({ narration: v })
						})
					}),
					conf.narration !== "off" && /* @__PURE__ */ jsxs(Fragment, { children: [
						/* @__PURE__ */ jsx(Row, {
							name: "Default voice",
							desc: provider === "elevenlabs" && !el.hasKey ? "Add your ElevenLabs key to list its voices." : "Agents use this unless you ask for another.",
							children: /* @__PURE__ */ jsx(Select, {
								label: "Default voice",
								hideLabel: true,
								value: (provider === "elevenlabs" ? conf.elevenlabsVoice : conf.localVoice) ?? "",
								options: voiceOptions,
								onChange: (v) => save(provider === "elevenlabs" ? { elevenlabsVoice: v } : { localVoice: v })
							})
						}),
						/* @__PURE__ */ jsx(Row, {
							name: "Speed",
							desc: /* @__PURE__ */ jsxs("span", {
								className: "mono",
								children: [conf.speed.toFixed(2), "×"]
							}),
							children: /* @__PURE__ */ jsx(Slider, {
								label: "Speed",
								min: .7,
								max: 1.2,
								step: .05,
								value: conf.speed,
								onChange: (v) => save({ speed: v }, 300)
							})
						}),
						provider === "elevenlabs" && /* @__PURE__ */ jsx(Row, {
							name: "Stability",
							desc: /* @__PURE__ */ jsxs("span", {
								className: "mono",
								children: [Math.round(conf.stability * 100), "%"]
							}),
							children: /* @__PURE__ */ jsx(Slider, {
								label: "Stability",
								min: 0,
								max: 1,
								step: .05,
								value: conf.stability,
								onChange: (v) => save({ stability: v }, 300)
							})
						})
					] })
				]
			}),
			/* @__PURE__ */ jsxs(Panel, {
				as: "section",
				className: "set-card",
				"aria-labelledby": "set-music",
				children: [
					/* @__PURE__ */ jsx("h3", {
						id: "set-music",
						className: "h2 set-title",
						children: "Music and sound"
					}),
					/* @__PURE__ */ jsx(Row, {
						name: "Music from",
						desc: conf.music === "elevenlabs" ? read.musicNote : conf.music === "library" ? "No music comes with Motioncut yet. The library plays tracks from your music folder below." : "Videos have no music.",
						children: /* @__PURE__ */ jsx(Segmented, {
							label: "Music",
							value: conf.music,
							options: SOURCES,
							onChange: (v) => save({ music: v })
						})
					}),
					/* @__PURE__ */ jsx(Row, {
						name: "Sound effects from",
						desc: conf.sfx === "library" ? "Eight short sounds come with Motioncut and work offline." : void 0,
						children: /* @__PURE__ */ jsx(Segmented, {
							label: "Sound effects",
							value: conf.sfx,
							options: SOURCES,
							onChange: (v) => save({ sfx: v })
						})
					}),
					/* @__PURE__ */ jsx(Row, {
						name: "Your music folder",
						desc: read.musicFolderMissing && conf.musicFolder ? /* @__PURE__ */ jsxs("span", { children: [/* @__PURE__ */ jsx("b", { children: "This folder is not on this Mac right now." }), " Its tracks are skipped until it is back."] }) : "Optional. A full path; its tracks join the library.",
						children: /* @__PURE__ */ jsx(MusicFolder, {
							value: conf.musicFolder,
							onSave: (v) => save({ musicFolder: v })
						})
					})
				]
			}),
			/* @__PURE__ */ jsxs(Panel, {
				as: "section",
				className: "set-card",
				"aria-labelledby": "set-key",
				children: [/* @__PURE__ */ jsx("h3", {
					id: "set-key",
					className: "h2 set-title",
					children: "ElevenLabs"
				}), el.hasKey ? /* @__PURE__ */ jsx(Row, {
					name: el.memoryOnly ? "Key loaded" : "Key saved",
					desc: account ? `${account.plan} plan · ${account.charsLeft.toLocaleString()} characters left` : el.memoryOnly ? "Held in memory until Kiro Crew restarts. It is never shown again." : "Stored on this Mac. It is never shown again.",
					children: /* @__PURE__ */ jsx("div", {
						className: "row",
						children: confirmRemove ? /* @__PURE__ */ jsxs(Fragment, { children: [
							/* @__PURE__ */ jsx("span", {
								className: "small muted",
								children: el.memoryOnly ? "Forget the key now?" : "Remove the key from this Mac?"
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "primary",
								disabled: keyBusy,
								onClick: () => void removeKey(),
								children: "Remove"
							}),
							/* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								disabled: keyBusy,
								onClick: () => setConfirmRemove(false),
								children: "Keep"
							})
						] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Button, {
							disabled: keyBusy,
							onClick: () => void testKey(),
							children: "Test"
						}), /* @__PURE__ */ jsx(Button, {
							kind: "quiet",
							disabled: keyBusy,
							onClick: () => setConfirmRemove(true),
							children: "Remove"
						})] })
					})
				}) : /* @__PURE__ */ jsxs("div", {
					className: "set-row key-row",
					children: [
						/* @__PURE__ */ jsxs("form", {
							className: "key-form",
							onSubmit: (e) => {
								e.preventDefault();
								saveKey();
							},
							children: [/* @__PURE__ */ jsx(PasswordField, {
								label: "API key",
								value: key,
								placeholder: "Paste your ElevenLabs key",
								disabled: !el.canSave || keyBusy,
								onChange: (e) => setKey(e.target.value)
							}), /* @__PURE__ */ jsx(Button, {
								kind: "primary",
								type: "submit",
								disabled: !el.canSave || keyBusy || !key.trim(),
								children: keyBusy ? "Checking" : "Check and save"
							})]
						}),
						!el.canSave ? /* @__PURE__ */ jsx(StatusLine, { text: el.reason || "This Kiro Crew cannot store keys yet." }) : el.memoryOnly ? /* @__PURE__ */ jsx("p", {
							className: "faint small",
							children: el.note || "The key is tested first, then kept in memory only. Paste it again after Kiro Crew restarts."
						}) : /* @__PURE__ */ jsx("p", {
							className: "faint small",
							children: "The key is tested first, then kept in the app's private folder. Agents never see it."
						}),
						needKey && /* @__PURE__ */ jsx(StatusLine, {
							problem: true,
							text: el.memoryOnly ? "ElevenLabs is picked above but no key is loaded since Kiro Crew started. Those jobs will stop until you paste it." : "ElevenLabs is picked above but no key is saved. Those jobs will stop until you add one."
						})
					]
				})]
			})
		]
	});
}
function MusicFolder({ value, onSave }) {
	const [v, setV] = useState(value);
	useEffect(() => setV(value), [value]);
	return /* @__PURE__ */ jsxs("form", {
		className: "row",
		onSubmit: (e) => {
			e.preventDefault();
			onSave(v.trim());
		},
		children: [/* @__PURE__ */ jsx(Field, {
			label: "Music folder",
			className: "mono",
			value: v,
			placeholder: "/Users/you/Music/Motioncut",
			onChange: (e) => setV(e.target.value)
		}), /* @__PURE__ */ jsx(Button, {
			type: "submit",
			disabled: v.trim() === value,
			children: "Save"
		})]
	});
}
// src/theme/app.css?inline
var app_default = "/* Motioncut's own CSS, direction D2 · Native+. Every rule is scoped under .mc so\n   nothing leaks into the host page. Colours come only from the variables that\n   tokens.ts writes. Upright sans type only, and no blur shadows. */\n\n@font-face {\n  font-family: 'Urbanist';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('data:font/woff2;base64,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') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n\n.mc, .mc * { box-sizing: border-box; }\n.mc {\n  background: var(--page); color: var(--ink);\n  font-family: var(--font); font-size: var(--t-body); font-weight: var(--w-body);\n  line-height: 1.45; -webkit-font-smoothing: antialiased;\n  font-variant-numeric: tabular-nums; letter-spacing: -.003em;\n  /* Fill the host's area and grow with the content, in a block, row or column\n     parent alike, so the page colour never stops partway down a long page. */\n  min-height: 100%; width: 100%; flex: 1 0 auto; align-self: flex-start;\n  /* Kiro Crew renders the page inside its own window, not an iframe, so the\n     narrow layouts below ask this container for its width, never the viewport. */\n  container: mc / inline-size;\n}\n.mc button { font: inherit; color: inherit; cursor: pointer; }\n.mc button:disabled { cursor: default; opacity: .55; }\n.mc :focus-visible { outline: none; box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--ring); border-radius: var(--r-sm); }\n.mc svg.i { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex: none; }\n.mc .mono { font-family: var(--font-mono); font-size: .92em; font-variant-numeric: tabular-nums slashed-zero; }\n.mc .muted { color: var(--ink-2); }\n.mc .faint { color: var(--ink-3); }\n.mc .row { display: flex; align-items: center; gap: 10px; }\n.mc .grow { flex: 1; min-width: 0; }\n.mc .trunc { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .small { font-size: var(--t-small); }\n.mc .micro { font-size: var(--t-micro); }\n.mc .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n\n/* ---------- page ---------- */\n.mc .page { padding: 28px 32px 64px; min-width: 0; max-width: 1400px; margin: 0 auto; }\n.mc .page-home { max-width: 1180px; }\n.mc .page-work { padding-top: 18px; }\n.mc .page-head { display: flex; align-items: flex-end; gap: 14px; margin-bottom: 22px; }\n.mc .brand { width: 36px; height: 36px; border-radius: 9px; flex: none; display: block; align-self: center; }\n.mc .page-head h1 { font-family: var(--font-display); font-weight: var(--w-display); font-size: var(--t-display); line-height: 1; letter-spacing: -.025em; margin: 0; }\n.mc .page-head p { margin: 8px 0 0; color: var(--ink-2); font-size: var(--t-small); }\n.mc .crumb { display: inline-flex; align-items: center; gap: 4px; }\n\n/* ---------- atoms ---------- */\n.mc .panel { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); }\n.mc .h2 { font-family: var(--font-display); font-weight: var(--w-head); font-size: var(--t-h2); margin: 0; letter-spacing: -.015em; }\n.mc .h1 { font-family: var(--font-display); font-weight: var(--w-head); font-size: var(--t-h1); margin: 0; letter-spacing: -.015em; }\n.mc .label { font-size: var(--t-micro); font-weight: 600; color: var(--ink-3); letter-spacing: .1px; }\n\n.mc .btn { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); background: var(--surface); padding: 7px 13px; border-radius: var(--r-sm); font-weight: 600; font-size: var(--t-small); white-space: nowrap; box-shadow: inset 0 1px 0 var(--hi); transition: background var(--dur) ease, border-color var(--dur) ease, transform var(--dur) ease; }\n/* A link styled as a button. Its label sets the baseline (an icon first would), so it lines up with plain buttons. */\n.mc a.btn { color: inherit; text-decoration: none; align-items: baseline; }\n.mc a.btn > svg { align-self: center; }\n.mc .btn:hover:not(:disabled) { border-color: var(--line-strong); background: var(--sunk); }\n.mc .btn:active:not(:disabled) { transform: translateY(.5px); }\n.mc .btn.primary { background: var(--accent); color: var(--accent-ink); border-color: transparent; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 0 var(--primary-drop); }\n.mc .btn.primary:hover:not(:disabled) { background: var(--accent-hover); }\n.mc .btn.ghost { border-color: transparent; background: transparent; color: var(--ink-2); box-shadow: none; }\n.mc .btn.ghost:hover:not(:disabled) { background: var(--sunk); color: var(--ink); }\n.mc .btn.icon { padding: 7px; }\n\n.mc .seg-ui { display: inline-flex; background: var(--sunk); border-radius: var(--r-sm); padding: 3px; gap: 2px; box-shadow: inset 0 0 0 1px var(--line); }\n.mc .seg-ui button { border: 0; background: transparent; padding: 4px 9px; border-radius: calc(var(--r-sm) - 3px); font-size: var(--t-micro); font-weight: 700; color: var(--ink-2); transition: color var(--dur) ease, background var(--dur) ease; }\n.mc .seg-ui button[aria-pressed=true], .mc .seg-ui button[aria-checked=true] { background: var(--surface); color: var(--ink); box-shadow: 0 0 0 1px var(--line-strong), inset 0 1px 0 var(--hi); }\n\n.mc .tabs { display: flex; gap: 14px; border-bottom: 1px solid var(--line-strong); }\n.mc .tabs button { border: 0; background: transparent; padding: 0 0 8px; font-weight: 700; font-size: var(--t-small); color: var(--ink-3); margin-bottom: -1px; border-radius: 0; transition: color var(--dur) ease; }\n.mc .tabs button:focus-visible { box-shadow: none; color: var(--ink); text-decoration: underline 2px var(--ring); text-underline-offset: 5px; }\n.mc .tabs button[aria-selected=true] { color: var(--ink); background: linear-gradient(90deg, var(--accent) 3px, transparent 3px) left bottom / 5px 2px repeat-x; }\n\n.mc .field { border: 1px solid var(--line-strong); border-radius: var(--r-sm); padding: 8px 10px; font-size: var(--t-small); background: var(--surface); color: var(--ink); width: 100%; font-family: inherit; }\n.mc textarea.field { resize: vertical; min-height: 56px; line-height: 1.45; }\n.mc select.field { appearance: none; background-image: none; }\n.mc .select-wrap { position: relative; }\n.mc .select-wrap svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--ink-2); }\n.mc .pass { display: flex; gap: 6px; }\n.mc .slider { width: 100%; accent-color: var(--accent); }\n\n.mc .status-line { font-size: var(--t-small); color: var(--ink-2); margin: 0; }\n.mc .status-line[data-tone=problem] { color: var(--ink); font-weight: 600; }\n\n.mc .bar { height: 4px; border-radius: 4px; background: var(--sunk); overflow: hidden; }\n.mc .bar > i { display: block; height: 100%; background: var(--accent); border-radius: inherit; transform-origin: left; }\n\n/* ---------- dither canvases ---------- */\n.mc canvas.px { display: block; width: 100%; image-rendering: pixelated; }\n.mc .px-prog { height: 8px; grid-column: 1 / -1; }\n\n/* ---------- setup card ---------- */\n.mc .setup { margin-bottom: 28px; overflow: hidden; }\n.mc .setup-head { display: flex; align-items: center; gap: 14px; padding: 16px var(--pad) 14px; }\n.mc .setup-head p { margin: 4px 0 0; }\n.mc .setup-steps { display: flex; gap: 4px; }\n.mc .setup-steps i { display: block; width: 20px; height: 6px; border-radius: 2px; background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line-strong); }\n.mc .setup-steps i.on { background: var(--accent); box-shadow: none; }\n.mc .setup-steps i.run { background: color-mix(in srgb, var(--accent) 40%, var(--sunk)); box-shadow: none; }\n/* Two columns of rows; the 1 px gap shows the line colour between cells. */\n.mc .setup-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; background: var(--line); border-top: 1px solid var(--line); }\n.mc .setup-grid > .setup-row { background: var(--surface); border-top: 0; }\n.mc .setup-grid > .setup-row:last-child:nth-child(odd) { grid-column: 1 / -1; }\n.mc .setup-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 16px; padding: 14px var(--pad); border-top: 1px solid var(--line); align-content: start; }\n.mc .setup-row .name { font-weight: 700; }\n.mc .setup-row .desc { color: var(--ink-2); font-size: var(--t-small); grid-column: 1; }\n.mc .setup-row .act { grid-row: 1 / span 2; grid-column: 2; align-self: center; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }\n.mc .setup-row .size { font-size: var(--t-small); color: var(--ink-3); font-variant-numeric: tabular-nums; }\n.mc .setup-row .done { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; }\n.mc .setup-row .prog { grid-column: 1 / -1; margin-top: 8px; display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; align-items: center; font-size: var(--t-micro); color: var(--ink-2); }\n.mc .setup-foot { background: var(--sunk); border-top: 1px solid var(--line); padding: 12px var(--pad) 14px; }\n.mc .setup-foot .label { display: block; margin-bottom: 6px; text-transform: uppercase; letter-spacing: .06em; font-size: 11px; }\n.mc .setup-foot .setup-row { padding: 0; border-top: 0; }\n.mc .setup-foot .setup-row + .setup-row { margin-top: 12px; }\n.mc .setup-row.opt .name { font-weight: 600; }\n.mc .setup-note { padding: 0 var(--pad) 12px; }\n.mc .ready { display: flex; align-items: center; gap: 12px; padding: 12px var(--pad); margin-bottom: 28px; position: relative; overflow: hidden; }\n.mc .ready > *:not(canvas) { position: relative; }\n.mc .ready .t { font-weight: 700; }\n.mc .ready .sep { color: var(--ink-3); }\n.mc .px-ready { position: absolute; right: 0; top: 0; bottom: 0; width: 40%; height: 100%; opacity: var(--ready-opacity); }\n\n/* ---------- home ---------- */\n.mc .hero { position: relative; border-radius: var(--r-lg); overflow: hidden; margin-bottom: 36px; padding: 24px 22px 22px; display: flex; flex-direction: column; gap: 20px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }\n.mc .px-hero { position: absolute; inset: 0; height: 100%; }\n.mc .hero-txt { position: relative; color: #fff; }\n.mc .hero-t { font: 800 26px/1.1 var(--font-display); letter-spacing: -.02em; margin: 0; }\n.mc .hero-d { font-size: var(--t-small); opacity: .85; margin: 6px 0 0; }\n\n.mc .start { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }\n.mc .start button { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; text-align: left; border: 1px solid transparent; background: var(--surface); border-radius: var(--r-md); padding: 16px 16px 15px; min-height: 0; box-shadow: 0 1px 0 rgba(0,0,0,.12); transition: transform var(--dur) ease, box-shadow var(--dur) ease; }\n.mc .start button:hover { transform: translateY(-2px); box-shadow: 0 6px 0 -2px rgba(0,0,0,.14); }\n.mc .start .txt { display: flex; flex-direction: column; gap: 3px; }\n.mc .start .k { font-family: var(--font-display); font-weight: var(--w-head); font-size: calc(var(--t-h2) + 3px); letter-spacing: -.015em; }\n.mc .start .d { color: var(--ink-2); font-size: var(--t-small); max-width: 34ch; }\n.mc .start .ic { width: 32px; height: 32px; border-radius: var(--r-sm); display: grid; place-items: center; background: var(--sunk); color: var(--ink-2); }\n.mc .start .go { position: absolute; top: 16px; right: 14px; color: var(--ink-3); transition: transform var(--dur) ease, color var(--dur) ease; }\n.mc .start button:hover .go { transform: translateX(2px); color: var(--ink); }\n\n.mc .sec-head { display: flex; align-items: center; gap: 10px; margin: 0 0 12px; min-height: 32px; }\n.mc .sec-head .h2 { font-size: calc(var(--t-h2) + 2px); }\n.mc .sec-head .btn { margin-left: auto; }\n.mc .grid-proj { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: var(--gap); margin-bottom: 36px; }\n.mc .proj { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); overflow: hidden; box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); text-align: left; padding: 0; display: block; width: 100%; transition: transform var(--dur) ease, border-color var(--dur) ease; }\n.mc button.proj:hover { transform: translateY(-1px); border-color: var(--line-strong); }\n.mc .poster { aspect-ratio: 16/10; position: relative; overflow: hidden; display: grid; place-items: center; background: var(--sunk); }\n.mc .poster .ratio-frame { position: relative; height: 78%; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,.12); }\n.mc .proj .meta { padding: 12px 14px 14px; }\n.mc .proj .t { font-weight: 700; margin-bottom: 3px; }\n.mc .proj .m { color: var(--ink-2); font-size: var(--t-micro); display: flex; gap: 8px; flex-wrap: wrap; }\n.mc .proj .m span + span::before { content: \"·\"; margin-right: 8px; color: var(--ink-3); }\n.mc .proj .r { color: var(--ink-3); font-size: var(--t-micro); margin-top: 4px; }\n.mc .proj-wrap { position: relative; }\n.mc .proj-menu { position: absolute; top: 6px; right: 6px; z-index: 2; opacity: 0; transition: opacity var(--dur) ease; }\n.mc .proj-menu .btn { background: var(--surface); box-shadow: 0 0 0 1px var(--line); padding: 4px; }\n.mc .proj-wrap:hover .proj-menu, .mc .proj-wrap:focus-within .proj-menu { opacity: 1; }\n@media (hover: none) { .mc .proj-menu { opacity: 1; } }\n\n.mc .grid-style { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: var(--gap); }\n.mc .style { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden; box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); transition: transform var(--dur) ease, border-color var(--dur) ease; }\n.mc .style:hover { transform: translateY(-1px); border-color: var(--line-strong); }\n.mc .style .sample { aspect-ratio: 16/9; position: relative; overflow: hidden; font-size: 12px; }\n.mc .style .sample video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .style .n { padding: 11px 14px 13px; font-weight: 700; font-size: var(--t-body); display: flex; gap: 6px; align-items: baseline; }\n.mc .style .n small { white-space: nowrap; font-weight: 500; color: var(--ink-3); margin-left: auto; font-size: var(--t-micro); }\n\n.mc .empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 28px 24px; gap: 6px; }\n.mc .empty p { margin: 0 0 10px; color: var(--ink-2); font-size: var(--t-small); max-width: 28ch; }\n.mc canvas.px-mark { width: 72px; height: 52px; margin-bottom: 10px; }\n.mc .states { margin-bottom: 36px; }\n/* Home's empty projects: one full-width row (mark, words, button), not a centred card. */\n.mc .states .empty { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto auto; column-gap: 18px; row-gap: 2px; align-items: center; text-align: left; padding: 18px 20px; background: transparent; border: 1px dashed var(--line-strong); box-shadow: none; }\n.mc .states .empty canvas.px-mark { grid-row: 1 / span 2; width: 56px; height: 40px; margin: 0; }\n.mc .states .empty h3 { grid-column: 2; align-self: end; }\n.mc .states .empty p { grid-column: 2; align-self: start; margin: 0; max-width: none; }\n.mc .states .empty .btn { grid-column: 3; grid-row: 1 / span 2; }\n.mc .skel-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap); margin-bottom: 36px; }\n.mc .px-skel { position: absolute; inset: 0; height: 100%; }\n.mc .skel .meta { display: flex; flex-direction: column; gap: 7px; padding-top: 14px; }\n.mc .sk { display: block; height: 9px; border-radius: 3px; background: var(--sunk); }\n.mc .sk:first-child { height: 11px; }\n\n/* sample and poster art (fake video stills; colours belong to the video) */\n.mc .art { position: absolute; inset: 0; }\n.mc .art .bars { position: absolute; left: 12%; right: 12%; bottom: 16%; top: 34%; display: flex; align-items: flex-end; gap: 7%; }\n.mc .art .bars i { flex: 1; border-radius: 2px 2px 0 0; }\n.mc .art .big { position: absolute; left: 10%; top: 24%; font: 900 2.1em/1 var(--font-display); letter-spacing: -1px; }\n.mc .art .ttl { position: absolute; left: 10%; top: 12%; font: 800 .62em/1.15 var(--font-display); max-width: 70%; }\n.mc .art .line { position: absolute; inset: 30% 10% 18% 10%; }\n.mc .art .mv { transition: transform 1.2s cubic-bezier(.2,.7,.2,1); }\n.mc .style:hover .art .mv { transform: translateX(18%); }\n.mc .art .grow-y { transform-origin: bottom; transform: scaleY(.55); transition: transform 1s cubic-bezier(.2,.7,.2,1); }\n.mc .style:hover .art .grow-y { transform: scaleY(1); }\n\n/* ---------- editor ---------- */\n.mc .ed { display: grid; grid-template-columns: 248px minmax(0,1fr) 268px; gap: var(--gap); }\n.mc .ed-top { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px var(--pad); flex-wrap: wrap; }\n.mc .ed-top .title { font-family: var(--font-display); font-weight: var(--w-head); font-size: calc(var(--t-h2) + 2px); letter-spacing: -.015em; margin: 0; }\n.mc .chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px; background: var(--lilac); color: var(--lilac-ink); font-size: var(--t-micro); font-weight: 700; border: 0; }\n.mc .chip i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }\n\n.mc .scenes { padding: 12px; display: flex; flex-direction: column; gap: 8px; max-height: 560px; overflow: auto; }\n.mc .scenes ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n.mc .scene { display: grid; grid-template-columns: 62px 1fr; gap: 9px; padding: 7px; border-radius: var(--r-md); border: 1px solid transparent; cursor: grab; position: relative; text-align: left; background: transparent; width: 100%; transition: transform var(--dur) ease, border-color var(--dur) ease, background var(--dur) ease; }\n.mc .scene:hover:not(.sel) { background: var(--sunk); }\n.mc .scene.drag-over { border-color: var(--line-strong); border-style: dashed; }\n.mc .scene .still { aspect-ratio: 16/9; border-radius: 5px; position: relative; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); padding: 14% 10% 0; }\n.mc .scene .still .rule { position: absolute; left: 10%; bottom: 16%; width: 26%; height: 7%; border-radius: 1px; }\n.mc .scene .still b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 6.5px; line-height: 1.15; font-weight: 800; letter-spacing: -.01em; }\n.mc .busy { position: relative; border-radius: var(--r-md); overflow: hidden; padding: 9px 10px; font-size: var(--t-micro); font-weight: 700; color: var(--ink); min-height: 36px; display: flex; align-items: center; }\n.mc .busy .px-build { opacity: .4; }\n.mc .busy span { position: relative; background: var(--surface); padding: 3px 7px; border-radius: 5px; box-shadow: 0 0 0 1px var(--line); }\n.mc .scene .s-t { font-size: var(--t-micro); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.mc .scene .s-m { font-size: 11px; color: var(--ink-3); margin-top: 2px; font-variant-numeric: tabular-nums; }\n.mc .scene.sel { background: color-mix(in srgb, var(--lilac) 70%, var(--surface)); border-color: color-mix(in srgb, var(--accent) 30%, transparent); }\n.mc .scene.sel::before, .mc .scene.sel::after { content: \"\"; position: absolute; width: 3px; height: 3px; background: var(--accent); }\n.mc .scene.sel::before { top: 3px; left: 3px; box-shadow: 3px 0 0 color-mix(in srgb, var(--accent) 35%, transparent), 0 3px 0 color-mix(in srgb, var(--accent) 35%, transparent); }\n.mc .scene.sel::after { bottom: 3px; right: 3px; box-shadow: -3px 0 0 color-mix(in srgb, var(--accent) 35%, transparent), 0 -3px 0 color-mix(in srgb, var(--accent) 35%, transparent); }\n.mc .scene.building { border-color: var(--line); }\n.mc .scene.building .s-m { color: var(--ink-2); font-weight: 700; }\n.mc .scene.built .s-m { color: var(--ink-3); font-weight: 500; transition: color 180ms ease; }\n.mc .px-build { position: absolute; inset: 0; height: 100%; }\n\n.mc .preview { display: flex; flex-direction: column; padding: 12px; min-width: 0; }\n.mc .stage { position: relative; flex: 1; display: grid; place-items: center; border-radius: var(--r-md); background: var(--sunk); padding: 18px; min-height: 300px; }\n.mc .frame { position: relative; width: 100%; max-width: 720px; border-radius: 6px; overflow: hidden; box-shadow: 0 2px 10px var(--frame-shadow); container-type: inline-size; }\n.mc .frame { background: var(--surface); }\n.mc .player-host, .mc .guides, .mc .notes-layer { position: absolute; inset: 0; }\n.mc .frame hyperframes-player { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n.mc .no-player { position: absolute; inset: 0; display: grid; place-items: center; align-content: center; gap: 10px; text-align: center; padding: 0 12%; font-size: var(--t-small); color: var(--ink-2); background: var(--sunk); }\n.mc .no-player .px-mark { width: 40px; height: 40px; }\n.mc .guides { pointer-events: none; display: grid; place-items: center; }\n/* Drawn over the video, so fixed colours with a contrasting edge: readable on light and dark frames, in either theme. */\n.mc .guides .safe { position: absolute; inset: 5% 5%; border: 1px dashed rgba(255,255,255,.75); border-radius: 2px; box-shadow: 0 0 0 1px rgba(0,0,0,.22), inset 0 0 0 1px rgba(0,0,0,.22); }\n.mc .guides .safe::after { content: \"\"; position: absolute; inset: 5% 6%; border: 1px dashed rgba(255,255,255,.5); box-shadow: 0 0 0 1px rgba(0,0,0,.14); }\n.mc .guides .crop { position: relative; box-shadow: 0 0 0 999px rgba(20,16,28,.45); border: 1.5px solid #fff; outline: 1px solid rgba(0,0,0,.5); }\n.mc .guides .crop span { position: absolute; left: 6px; top: 6px; font: 800 11px/1 var(--font-display); color: #16131c; background: #fff; padding: 3px 6px; border-radius: 4px; box-shadow: 0 0 0 1px rgba(0,0,0,.35); }\n.mc .frame.commenting { cursor: crosshair; }\n.mc .pin { position: absolute; width: 26px; height: 26px; border: 0; padding: 0; border-radius: 50% 50% 50% 2px; background: #16131c; color: #fff; font: 800 12px/26px var(--font-display); text-align: center; transform: translate(-4px,-26px); box-shadow: 0 0 0 2px #fff, 0 2px 8px rgba(0,0,0,.4); }\n.mc .pin.draft { background: #E0A400; color: #16131c; }\n.mc .ring { position: absolute; aspect-ratio: 1; transform: translateY(-50%); border: 2.5px solid #E0A400; border-radius: 50%; pointer-events: none; box-shadow: 0 0 0 1px rgba(0,0,0,.45), inset 0 0 0 1px rgba(0,0,0,.45); }\n.mc .transport { display: flex; align-items: center; gap: 8px; padding-top: 10px; }\n.mc .transport .tc { font-family: var(--font-mono); font-size: 13px; font-variant-numeric: tabular-nums slashed-zero; letter-spacing: -.02em; }\n.mc .transport .tools { margin-left: auto; display: flex; gap: 4px; }\n.mc .transport .tools .btn[aria-pressed=true] { background: var(--sunk); color: var(--ink); }\n.mc .scrub { flex: 1; position: relative; height: 4px; border-radius: 4px; background: var(--sunk); margin: 0 6px; cursor: pointer; }\n.mc .scrub i { position: absolute; inset: 0 auto 0 0; background: var(--accent); border-radius: inherit; }\n\n.mc .insp { padding: 14px var(--pad); display: flex; flex-direction: column; gap: 16px; }\n.mc .grp { display: flex; flex-direction: column; gap: 8px; }\n.mc .vars { display: grid; grid-template-columns: 1fr; gap: 6px; }\n.mc .var { display: flex; align-items: center; gap: 8px; font-size: var(--t-micro); padding: 6px 8px; border-radius: var(--r-sm); background: var(--sunk); }\n.mc .var .sw { width: 16px; height: 16px; border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }\n.mc .var .v { margin-left: auto; color: var(--ink-3); font-family: var(--font-mono); font-size: 10.5px; }\n.mc .timing { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }\n.mc .timing .field { padding: 6px 8px; position: relative; text-align: left; }\n.mc .timing .field span:first-child { display: block; font-size: 10.5px; color: var(--ink-3); }\n.mc .timing .num input { border: 0; padding: 0; width: 100%; background: transparent; color: var(--ink); font: 600 var(--t-small)/1.3 var(--font-mono); font-variant-numeric: tabular-nums slashed-zero; -moz-appearance: textfield; }\n.mc .timing .num input::-webkit-inner-spin-button { display: none; }\n.mc .timing .num i { position: absolute; right: 8px; bottom: 7px; font-style: normal; font-size: 10.5px; color: var(--ink-3); }\n.mc .timing .num:focus-within { border-color: var(--accent); }\n.mc .timing .link { font-weight: 600; color: var(--ink-2); }\n.mc .timing .link:hover { background: var(--sunk); }\n.mc .insp { max-height: 620px; overflow: auto; }\n.mc .insp .hint { padding: 10px 12px; border-radius: var(--r-sm); background: var(--sunk); font-size: var(--t-small); color: var(--ink-2); display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }\n.mc .insp .hint p { margin: 0; }\n.mc .insp .hint .btn { margin-left: -8px; }\n.mc .tspot { display: flex; flex-direction: column; gap: 3px; }\n.mc .tspot textarea.field { min-height: 0; resize: none; padding: 6px 8px; }\n.mc .var-groups { display: flex; flex-direction: column; gap: 4px; }\n.mc .vgroup { border-top: 1px solid var(--line); padding: 8px 0 4px; }\n.mc .vgroup:first-child { border-top: 0; padding-top: 0; }\n.mc .vgroup summary { list-style: none; display: flex; align-items: center; gap: 6px; cursor: pointer; padding: 2px 0 6px; }\n.mc .vgroup summary::-webkit-details-marker { display: none; }\n.mc .vgroup summary::before { content: \"\"; width: 5px; height: 5px; border-right: 1.5px solid var(--ink-3); border-bottom: 1.5px solid var(--ink-3); transform: rotate(-45deg); transition: transform var(--dur) ease; margin-right: 2px; }\n.mc .vgroup[open] summary::before { transform: rotate(45deg); }\n.mc .swatches { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }\n.mc .swatch { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 5px; border-radius: var(--r-sm); background: var(--sunk); cursor: pointer; font-size: 10.5px; color: var(--ink-2); min-width: 0; }\n.mc .swatch .sw { height: 22px; border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }\n.mc .swatch .n { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .swatch:focus-within { box-shadow: 0 0 0 2px var(--ring); }\n.mc .vlist { display: flex; flex-direction: column; gap: 6px; }\n.mc .vrow { display: grid; grid-template-columns: minmax(0, 1fr) 96px; align-items: center; gap: 8px; font-size: var(--t-micro); color: var(--ink-2); }\n.mc .vrow .field { padding: 5px 7px; font-size: var(--t-micro); }\n.mc .vrow input[type=number].field { font-family: var(--font-mono); }\n.mc .switch { appearance: none; justify-self: end; width: 32px; height: 18px; border-radius: 999px; background: var(--line-strong); position: relative; cursor: pointer; transition: background var(--dur) ease; margin: 0; }\n.mc .switch::after { content: \"\"; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--surface); transition: transform var(--dur) ease; }\n.mc .switch:checked { background: var(--accent); }\n.mc .switch:checked::after { transform: translateX(14px); }\n\n.mc .tl { grid-column: 1 / -1; padding: 12px 14px 14px; overflow: hidden; }\n.mc .tl-head { display: flex; align-items: center; gap: 12px; padding: 0 2px 12px; flex-wrap: wrap; }\n.mc .tl-title { font-family: var(--font-display); font-weight: var(--w-head); font-size: var(--t-body); }\n.mc .tl-time { font-size: 12px; color: var(--ink-3); }\n.mc .tl-time b { color: var(--ink); font-weight: 600; }\n.mc .tl-chip { display: inline-flex; align-items: center; gap: 8px; max-width: 30ch; padding: 3px 4px 3px 10px; border-radius: 999px; font-size: 11.5px; background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .tl-chip i { font-style: normal; padding: 1px 7px; border-radius: 999px; background: var(--surface); color: var(--ink-2); }\n.mc .tl-group { display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: 10px; background: var(--sunk); }\n.mc .tl-group .btn { padding: 5px 10px; border-radius: 7px; font-size: var(--t-small); }\n.mc .tl-group .btn:not(:disabled):hover { background: var(--surface); }\n.mc .tl-group .btn .i { width: 15px; height: 15px; }\n.mc .tl-zoom .btn { padding: 5px; }\n.mc .tl-zoom .slider { width: 84px; margin: 0 2px; }\n.mc .tl-fit { border: 0; background: transparent; color: var(--ink-2); font: 600 var(--t-micro)/1 var(--font); padding: 6px 8px; border-radius: 7px; cursor: pointer; }\n.mc .tl-fit:not(:disabled):hover { background: var(--surface); color: var(--ink); }\n.mc .tl-fit:disabled { opacity: .4; cursor: default; }\n\n.mc .tl-scroll { overflow-x: auto; overflow-y: hidden; border-radius: 10px; background: var(--sunk); }\n.mc .tl-body { display: grid; grid-template-columns: var(--tl-names, 132px) 1fr; position: relative; min-width: 100%; }\n.mc .tl-names { display: flex; flex-direction: column; position: sticky; left: 0; z-index: 4; background: var(--sunk); border-right: 1px solid var(--line); }\n.mc .tl-names div { height: 52px; display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--ink); font-weight: 600; padding: 0 14px; border-top: 1px solid var(--line); min-width: 0; }\n.mc .tl-names div .i { width: 16px; height: 16px; color: var(--ink-2); flex: none; }\n.mc .tl-names div.rul { height: 30px; border-top: 0; }\n.mc .tl-names div.inner { height: 40px; font-weight: 500; font-size: 12px; color: var(--ink-2); padding-left: 22px; }\n.mc .tl-names div.inner::before { content: \"\"; width: 8px; height: 12px; margin-top: -10px; border-left: 1.5px solid var(--line-strong); border-bottom: 1.5px solid var(--line-strong); border-bottom-left-radius: 4px; flex: none; }\n.mc .tl-lanes { position: relative; cursor: text; padding-right: 8px; }\n.mc .ruler { height: 30px; position: relative; font: 500 10.5px/1 var(--font-mono); color: var(--ink-3); font-variant-numeric: slashed-zero; }\n.mc .ruler span { position: absolute; top: 7px; transform: translateX(-50%); }\n.mc .ruler span::after { content: \"\"; position: absolute; left: 50%; top: 16px; height: 7px; border-left: 1px solid var(--ink-3); }\n.mc .ruler span.start { transform: none; padding-left: 4px; }\n.mc .ruler span.start::after { left: 0; }\n.mc .ruler i { position: absolute; bottom: 0; height: 4px; border-left: 1px solid var(--line-strong); }\n.mc .lane { height: 52px; position: relative; border-top: 1px solid var(--line); }\n.mc .lane.inner { background: color-mix(in srgb, var(--surface) 30%, transparent); }\n.mc .lane.inner { height: 40px; }\n\n.mc .clip { --c: var(--ink-2); --cb: var(--surface); position: absolute; top: 7px; bottom: 7px; border-radius: 8px; padding: 0 12px 0 14px; display: flex; align-items: center; gap: 8px; overflow: hidden; white-space: nowrap; border: 0; cursor: grab; touch-action: none; min-width: 6px; text-align: left;\n  background: linear-gradient(180deg, color-mix(in srgb, var(--cb) 100%, white 6%), var(--cb)); color: var(--ink); font-size: 12.5px; font-weight: 600; box-shadow: inset 3px 0 0 var(--c), inset 0 0 0 1px color-mix(in srgb, var(--c) 30%, transparent); transition: box-shadow var(--dur) ease, filter var(--dur) ease; }\n.mc .clip:hover { filter: brightness(1.08); }\n.mc .clip .c-name { flex: 1; min-width: 0; }\n.mc .clip .c-dur { flex: none; font-size: 10.5px; font-weight: 500; padding: 2px 6px; border-radius: 5px; background: color-mix(in srgb, var(--ink) 8%, transparent); color: color-mix(in srgb, var(--ink) 65%, transparent); }\n.mc .clip.c-g { --c: var(--green-ink); --cb: var(--green); }\n.mc .clip.c-y { --c: var(--yellow-ink); --cb: var(--yellow); }\n.mc .clip.c-b { --c: var(--blue-ink); --cb: var(--blue); }\n.mc .clip.c-l { --c: var(--lilac-ink); --cb: var(--lilac); }\n.mc .clip.c-n { --c: var(--ink-3); --cb: var(--surface); font-weight: 500; color: var(--ink-2); }\n.mc .lane.inner .clip { top: 7px; bottom: 7px; font-size: 11.5px; border-radius: 7px; }\n.mc .lane.inner .clip:not(.c-n) { --cb: color-mix(in srgb, var(--cb) 50%, var(--sunk)); font-weight: 500; }\n.mc .clip.sel { box-shadow: inset 3px 0 0 var(--c), 0 0 0 2px var(--accent), 0 4px 14px color-mix(in srgb, var(--accent) 30%, transparent); z-index: 2; }\n.mc .clip.dragging { cursor: grabbing; opacity: .9; z-index: 3; box-shadow: inset 3px 0 0 var(--c), 0 0 0 2px var(--accent), 0 6px 16px var(--frame-shadow); }\n.mc .clip .edge { position: absolute; top: 0; right: 0; bottom: 0; width: 12px; cursor: ew-resize; }\n.mc .clip .edge::after { content: \"\"; position: absolute; right: 4px; top: 50%; width: 3px; height: 16px; margin-top: -8px; border-radius: 2px; background: color-mix(in srgb, var(--ink) 45%, transparent); opacity: 0; transition: opacity var(--dur) ease; }\n.mc .clip.sel .edge::after, .mc .clip:hover .edge::after { opacity: 1; }\n\n@container mc (max-width: 1100px) { .mc .clip .c-dur { display: none; } }\n.mc .wave { position: absolute; top: 6px; bottom: 6px; left: 0; right: 0; display: flex; align-items: center; gap: 2px; }\n.mc .wave i { flex: 1; background: var(--blue-ink); opacity: .5; border-radius: 2px; }\n.mc .beats { position: absolute; inset: 0; pointer-events: none; }\n.mc .beats i { position: absolute; top: 0; bottom: 0; border-left: 1px solid var(--line-strong); }\n.mc .cut { position: absolute; top: 30px; bottom: 0; border-left: 1px dashed var(--ink-3); opacity: .35; pointer-events: none; }\n.mc .playhead { position: absolute; top: 0; bottom: 0; width: 0; border-left: 2px solid var(--accent); z-index: 3; pointer-events: none; }\n.mc .playhead::after { content: \"\"; position: absolute; top: 26px; left: -6px; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 2px var(--sunk); }\n.mc .playhead span { position: absolute; top: 5px; left: 0; transform: translateX(-50%); padding: 3px 6px; border-radius: 5px; background: var(--accent); color: var(--accent-ink); font-size: 10px; font-weight: 600; white-space: nowrap; box-shadow: 0 2px 6px var(--frame-shadow); }\n\n.mc .drawer { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap); align-items: start; }\n.mc .tray, .mc .queue { padding: 14px var(--pad); }\n.mc .note { display: grid; grid-template-columns: 28px 1fr auto; gap: 10px; align-items: start; padding: 10px 0; border-top: 1px solid var(--line-strong); }\n.mc .note:first-of-type { border-top: 0; }\n.mc .note .num { width: 24px; height: 24px; border-radius: 50% 50% 50% 2px; background: var(--ink); color: var(--page); font: 800 11px/24px var(--font-display); text-align: center; }\n.mc .note .w { font-size: var(--t-small); }\n.mc .note .at { font-size: 11px; color: var(--ink-3); font-family: var(--font-mono); font-variant-numeric: slashed-zero; }\n.mc .note .thumb { width: 54px; aspect-ratio: 16/9; border-radius: 4px; position: relative; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line-strong); background: var(--sunk); display: grid; place-items: center; }\n.mc .note .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .note-body { border: 0; background: transparent; padding: 0; text-align: left; min-width: 0; border-radius: var(--r-sm); }\n.mc .note-body:hover .w { text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 3px; }\n.mc .note-side { display: flex; align-items: center; gap: 2px; }\n.mc .note .reply { font-size: var(--t-micro); color: var(--ink-2); margin-top: 3px; padding-left: 8px; border-left: 2px solid var(--green); }\n.mc .note .num.ok { background: var(--green); color: var(--green-ink); }\n.mc .note.draft .field { padding: 6px 9px; }\n.mc .note.draft .num { background: var(--accent); color: var(--accent-ink); }\n.mc .done-notes { border-top: 1px solid var(--line-strong); padding-top: 6px; margin-top: 4px; }\n.mc .done-notes .btn { margin-left: -8px; }\n.mc .done-notes .note { border-top: 0; padding: 6px 0; }\n.mc .ed-status { grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; padding: 0 4px; }\n.mc .ed-missing { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }\n.mc .ed-top .title { min-width: 0; max-width: 32ch; }\n.mc .job { padding: 12px 0; border-top: 1px solid var(--line-strong); }\n.mc .job:first-of-type { border-top: 0; }\n.mc .job .top { display: flex; align-items: baseline; gap: 8px; }\n.mc .job .top b { font-weight: 700; }\n.mc .job .opts { display: flex; gap: 6px; margin: 10px 0 12px; flex-wrap: wrap; align-items: center; }\n.mc .job .rep { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; font-size: var(--t-micro); }\n.mc .r-fact { color: var(--ink-2); font-size: 11.5px; padding: 3px 8px; border-radius: 6px; background: var(--sunk); }\n.mc .r-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px 3px 4px; border-radius: 999px; font-size: 11.5px; font-weight: 600; cursor: help; }\n.mc .r-chip i { width: 16px; height: 16px; border-radius: 50%; display: grid; place-items: center; font: 800 10px/1 var(--font); }\n.mc .r-chip.ok { background: var(--green); color: var(--green-ink); }\n.mc .r-chip.ok i { background: var(--green-ink); color: var(--green); }\n.mc .r-chip.warn { background: var(--yellow); color: var(--yellow-ink); }\n.mc .r-chip.warn i { background: var(--yellow-ink); color: var(--yellow); }\n.mc .r-chip.info { background: var(--sunk); color: var(--ink-2); font-weight: 500; }\n.mc .r-chip.info i { background: var(--line-strong); color: var(--ink); }\n\n/* ---------- dialog and menu ---------- */\n.mc-layer { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; background: rgba(15,12,20,.38); }\n/* The dialog's theme wrapper is a .mc too: undo the page fill so the overlay can centre it. */\n.mc-layer > .mc { width: auto; min-height: 0; flex: none; align-self: center; justify-self: center; background: transparent; container-type: normal; }\n.mc .dialog { width: min(440px, calc(100vw - 32px)); padding: 18px var(--pad); display: flex; flex-direction: column; gap: 12px; }\n.mc .dialog .foot { display: flex; justify-content: flex-end; gap: 8px; }\n.mc .dialog.wide { width: min(820px, calc(100vw - 32px)); max-height: calc(100vh - 48px); overflow: auto; }\n.mc .pick-style { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }\n.mc .pick-style > * { min-width: 0; }\n.mc button.style.pick-tile { display: block; width: 100%; min-width: 0; padding: 0; border: 1px solid var(--line); background: var(--surface); font: inherit; color: inherit; text-align: left; cursor: pointer; }\n.mc button.style.pick-tile:hover:not(:disabled) { border-color: var(--accent); }\n.mc button.style.pick-tile:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n.mc button.style.pick-tile:disabled { cursor: default; opacity: .6; }\n.mc .style.pick-tile .n { min-width: 0; padding: 9px 12px 11px; }\n.mc .menu { position: relative; display: inline-block; }\n.mc .menu-list { position: absolute; right: 0; top: calc(100% + 4px); min-width: 180px; padding: 4px; z-index: 50; display: flex; flex-direction: column; }\n.mc .menu-list button { border: 0; background: transparent; text-align: left; padding: 7px 10px; border-radius: 6px; font-size: var(--t-small); }\n.mc .menu-list button:hover, .mc .menu-list button:focus-visible { background: var(--sunk); }\n\n/* ---------- side panel tab ---------- */\n.mc.panel-tab { padding: 14px; }\n.mc .vtab { display: flex; flex-direction: column; gap: 12px; }\n.mc .vtab-head { display: flex; align-items: baseline; gap: 8px; }\n.mc .vtab-head .h2 { flex: 1; min-width: 0; }\n.mc .vtab .preview { padding: 8px; }\n.mc .vtab .stage { min-height: 0; padding: 8px; }\n.mc .vtab .transport { gap: 4px; }\n.mc .vtab .transport .tc.faint { display: none; }\n.mc .vtab-job { display: grid; gap: 6px; }\n.mc .vtab-scenes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n.mc .vtab-scenes li { display: grid; grid-template-columns: 22px 1fr auto; gap: 8px; align-items: center; padding: 7px 2px; border-top: 1px solid var(--line); font-size: var(--t-small); }\n.mc .vtab-scenes li:first-child { border-top: 0; }\n.mc .vtab-scenes .n { color: var(--ink-3); font-size: 11px; }\n.mc .vtab-acts { display: flex; gap: 6px; flex-wrap: wrap; }\n.mc .vtab-offers ul { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; }\n.mc .vtab-offers li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 7px 0; border-top: 1px solid var(--line); font-size: var(--t-small); }\n.mc .vtab-offers li small { margin-left: 6px; }\n\n/* ---------- shared screen bits ---------- */\n.mc .page-head .head-act { margin-left: auto; align-self: center; }\n.mc .crumb-row { margin: -6px 0 10px -8px; }\n.mc .pane-head { display: flex; align-items: center; gap: 10px; min-height: 26px; margin-bottom: 10px; }\n.mc .pane-head .tabs { margin-left: auto; border-bottom: 0; }\n.mc .check { display: flex; gap: 10px; align-items: flex-start; font-size: var(--t-small); cursor: pointer; }\n.mc .check input { accent-color: var(--accent); margin: 3px 0 0; }\n.mc .check small { display: block; font-size: var(--t-micro); margin-top: 2px; }\n.mc .style { position: relative; }\n.mc .style-menu { position: absolute; top: 6px; right: 6px; z-index: 2; opacity: 0; transition: opacity var(--dur) ease; }\n.mc .style-menu .btn { background: var(--surface); box-shadow: 0 0 0 1px var(--line); padding: 4px; }\n.mc .style:hover .style-menu, .mc .style:focus-within .style-menu { opacity: 1; }\n\n/* ---------- settings ---------- */\n.mc .settings { max-width: 780px; display: flex; flex-direction: column; gap: var(--gap); }\n.mc .set-head p { margin: 6px 0 0; }\n.mc .set-card { padding: 4px 0; }\n.mc .set-title { padding: 14px var(--pad) 10px; }\n.mc .set-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 6px 24px; align-items: center; padding: 14px var(--pad); border-top: 1px solid var(--line); }\n.mc .set-row .name { font-weight: 700; }\n.mc .set-row .desc { color: var(--ink-2); font-size: var(--t-small); margin-top: 2px; }\n.mc .set-c { display: flex; justify-content: flex-end; min-width: 0; }\n.mc .set-c > * { max-width: 100%; }\n.mc .set-c .select-wrap, .mc .set-c .slider, .mc .set-c form { width: 100%; }\n.mc .set-c .grp { flex: 1; min-width: 0; }\n.mc .set-c .grp > .label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n.mc .set-row.key-row { grid-template-columns: 1fr; gap: 10px; }\n.mc .key-form { display: flex; gap: 10px; align-items: flex-end; }\n.mc .key-form .grp { flex: 1; }\n\n/* ---------- learn a style ---------- */\n.mc .learn-drop { max-width: 880px; }\n.mc .drop { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 56px 32px 44px; border: 1.5px dashed var(--line-strong); box-shadow: none; transition: border-color var(--dur) ease, background var(--dur) ease; }\n.mc .drop.over { border-color: var(--accent); background: color-mix(in srgb, var(--lilac) 45%, var(--surface)); }\n.mc .drop > p { margin: 0; max-width: 46ch; color: var(--ink-2); }\n.mc .drop > p.faint { color: var(--ink-3); }\n.mc .drop .row { margin: 8px 0 4px; }\n.mc .drop canvas.px-mark { margin-bottom: 4px; }\n\n.mc .learn { display: grid; grid-template-columns: minmax(0, 1fr) 304px; gap: var(--gap); align-items: start; }\n.mc .learn > .ed-top, .mc .learn > .learn-job, .mc .learn > .ed-status, .mc .learn > .status-line { grid-column: 1 / -1; }\n.mc .learn-main { display: flex; flex-direction: column; gap: var(--gap); min-width: 0; }\n.mc .learn-views { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--gap); align-items: start; }\n.mc .learn.has-ref .learn-views { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }\n.mc .learn-job { padding: 12px var(--pad); display: grid; gap: 8px; }\n.mc .ref { padding: 12px; min-width: 0; }\n.mc .ref-frame { position: relative; aspect-ratio: 16/9; border-radius: 6px; overflow: hidden; background: var(--sunk); box-shadow: 0 2px 10px var(--frame-shadow); }\n.mc .ref-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .tc-tag { position: absolute; left: 8px; bottom: 8px; background: var(--surface); color: var(--ink); border-radius: 5px; padding: 2px 6px; font-size: 11px; box-shadow: 0 0 0 1px var(--line); }\n.mc .thumbs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }\n.mc .thumbs button { padding: 0; border: 0; border-radius: 4px; overflow: hidden; aspect-ratio: 16/9; background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line); opacity: .72; transition: opacity var(--dur) ease; }\n.mc .thumbs button:hover { opacity: 1; }\n.mc .thumbs button[aria-selected=true] { opacity: 1; box-shadow: 0 0 0 2px var(--accent); }\n.mc .thumbs img { width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .ref-empty { aspect-ratio: 16/9; border-radius: 6px; background: var(--sunk); display: grid; place-items: center; align-content: center; gap: 4px; text-align: center; padding: 0 14%; }\n.mc .ref-empty p { margin: 0; }\n.mc .facts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px 12px; margin: 14px 0 2px; padding-top: 12px; border-top: 1px solid var(--line); }\n.mc .facts dt { font-size: 11px; color: var(--ink-3); font-weight: 600; }\n.mc .facts dd { margin: 2px 0 0; font-weight: 700; font-size: var(--t-small); font-variant-numeric: tabular-nums; }\n.mc .facts .wide { grid-column: 1 / -1; }\n.mc .facts .chips { display: flex; gap: 4px; margin-top: 4px; }\n.mc .facts .chips i { width: 22px; height: 14px; border-radius: 3px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }\n.mc .learn > .ed-top .chip { min-width: 0; max-width: 100%; }\n.mc .learn-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-left: auto; }\n.mc .learn > .ed-status .status-line { flex: 1; min-width: 0; }\n.mc .learn-drop .drop .row { align-items: center; flex-wrap: wrap; justify-content: center; }\n\n/* The draft's sample sits on a stage: a dot grid in the brand's pixel colour, the video lifted off it. */\n.mc .stage-pane { min-width: 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); overflow: hidden; }\n.mc .stage-pane .pane-head { padding: 12px 14px 0; margin-bottom: 0; }\n.mc .stage-pane .preview { border: 0; box-shadow: none; background: transparent; padding: 10px 12px 12px; }\n/* Every video sits on the same stage: a dot grid in the brand's pixel colour. */\n.mc .stage {\n  background-color: var(--px-bg);\n  background-image: radial-gradient(var(--px-faint) 1.3px, transparent 1.6px);\n  background-size: 12px 12px; background-position: 6px 6px;\n  box-shadow: inset 0 0 0 1px var(--line);\n}\n.mc .stage-pane .stage { min-height: 0; padding: clamp(14px, 3.2cqi, 36px); }\n.mc .stage .frame { box-shadow: 0 0 0 1px var(--line-strong), 10px 10px 0 -2px color-mix(in srgb, var(--accent) 30%, transparent); }\n.mc .live { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px 2px 7px; border-radius: 999px; background: var(--green); color: var(--green-ink); font-size: 11px; font-weight: 700; letter-spacing: .02em; }\n.mc .live i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: mc-live 1.8s ease-in-out infinite; }\n@keyframes mc-live { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }\n\n/* Copied from: paint chips fanned out, the base style's name, its type and pace in one line. */\n.mc .origin { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px 16px; padding: 14px 16px; border-radius: var(--r-lg); border: 1px dashed var(--line-strong); background: var(--surface); }\n.mc .origin-chips { display: flex; padding-left: 8px; }\n.mc .origin-chips i { width: 30px; height: 30px; border-radius: 50%; margin-left: -9px; box-shadow: 0 0 0 3px var(--surface), inset 0 0 0 1px rgba(0,0,0,.12); }\n.mc .origin-txt { min-width: 0; }\n.mc .origin-txt p { margin: 0; }\n.mc .origin-k { font-family: var(--font-display); font-weight: var(--w-head); font-size: calc(var(--t-h2) + 1px); letter-spacing: -.01em; }\n.mc .origin-k b { color: var(--accent); }\n.mc .origin-tip { grid-column: 1 / -1; margin: 4px 0 0; padding-top: 10px; border-top: 1px solid var(--line); }\n\n/* Token editor: numbered sections, swatch rows with their hex, sliders with a value badge. */\n.mc .tokens { max-height: none; position: sticky; top: 16px; gap: 0; padding: 0; }\n.mc .tk-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 14px var(--pad) 12px; border-bottom: 1px solid var(--line); }\n.mc .tk-sec { display: flex; flex-direction: column; gap: 14px; padding: 14px var(--pad) 16px; border-bottom: 1px solid var(--line); }\n.mc .tk-sec:last-of-type { border-bottom: 0; }\n.mc .tk-t { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: var(--t-micro); font-weight: 700; color: var(--ink-2); letter-spacing: .06em; text-transform: uppercase; }\n.mc .tk-t .mono { color: var(--accent); font-size: 11px; letter-spacing: 0; }\n.mc .tk-note { margin: 0; padding: 0 var(--pad) 14px; }\n.mc .tokens .swatches { display: flex; flex-direction: column; gap: 2px; margin: -4px -8px; }\n.mc .tokens .swatch { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 5px 8px; background: transparent; font-size: var(--t-small); color: var(--ink); border-radius: var(--r-sm); transition: background var(--dur) ease; }\n.mc .tokens .swatch:hover { background: var(--sunk); }\n.mc .tokens .swatch .sw { width: 26px; height: 26px; border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.14), 0 0 0 1px var(--line); transition: transform var(--dur) ease; }\n.mc .tokens .swatch:hover .sw { transform: scale(1.08); }\n.mc .tokens .swatch .hex { font-size: 11px; color: var(--ink-3); }\n.mc .tokens .slide { position: relative; }\n.mc .tokens .slide .v { position: absolute; right: 0; top: -1px; font-size: 11px; color: var(--ink); background: var(--sunk); border-radius: 6px; padding: 1px 7px; box-shadow: inset 0 0 0 1px var(--line); }\n.mc .tokens .slide .slide-note { margin: 6px 0 0; }\n\n/* Screens arrive in a short stagger, once. */\n@keyframes mc-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }\n.mc .learn > *, .mc .learn-views > *, .mc .page-home > * { animation: mc-rise .32s cubic-bezier(.2,.7,.2,1) both; }\n.mc .learn > :nth-child(2), .mc .learn-views > :nth-child(2) { animation-delay: .05s; }\n.mc .learn > :nth-child(3) { animation-delay: .1s; }\n.mc .learn > :nth-child(4) { animation-delay: .15s; }\n.mc .page-home > :nth-child(2) { animation-delay: .04s; }\n.mc .page-home > :nth-child(3) { animation-delay: .08s; }\n.mc .page-home > :nth-child(4) { animation-delay: .12s; }\n.mc .page-home > :nth-child(n+5) { animation-delay: .16s; }\n.mc .save-form { display: grid; gap: 12px; }\n.mc .save-form .status-line { margin: 0; }\n\n/* style tiles: poster stills, stand-ins and unsaved drafts */\n.mc .style .sample > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .art-blank { background: var(--sunk); background-image: radial-gradient(color-mix(in srgb, var(--ink-3) 35%, transparent) 1px, transparent 1.4px); background-size: 14px 14px; }\n.mc .art-pal .card { position: absolute; left: 12%; top: 18%; width: 76%; height: 64%; border-radius: 6px; padding: 7% 8%; display: flex; flex-direction: column; gap: 7%; box-shadow: 0 2px 8px rgba(0,0,0,.12); }\n.mc .art-pal .card i { display: block; height: 7%; border-radius: 2px; }\n.mc .drafts { display: grid; gap: 8px; margin-bottom: var(--gap); }\n.mc .draft-tile { border-style: dashed; }\n.mc .draft-open { all: unset; display: block; width: 100%; cursor: pointer; border-radius: inherit; }\n.mc .draft-open:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }\n.mc .draft-tile .n { min-width: 0; }\n\n/* ---------- editor: preview tools, files, timeline zoom ---------- */\n.mc .toolbar { position: absolute; left: 12px; bottom: 12px; display: flex; align-items: center; gap: 10px; pointer-events: none; max-width: calc(100% - 24px); }\n.mc .tool-set { pointer-events: auto; display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: color-mix(in srgb, var(--surface) 92%, transparent); box-shadow: 0 0 0 1px var(--line-strong), 0 4px 14px var(--frame-shadow); backdrop-filter: blur(6px); }\n.mc .tool-set .btn { padding: 6px; border-radius: 7px; }\n.mc .tool-sep { width: 1px; align-self: stretch; margin: 4px 3px; background: var(--line-strong); }\n.mc .tool-set .btn[aria-label=\"Safe-area guides\"][aria-pressed=true] { background: var(--sunk); color: var(--ink); }\n.mc .tool-set .btn[aria-pressed=true] { background: var(--accent); color: var(--accent-ink); }\n.mc .tool-hint { font-size: var(--t-micro); color: var(--ink-2); background: color-mix(in srgb, var(--surface) 85%, transparent); padding: 4px 8px; border-radius: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .stage { padding-bottom: 58px; }\n.mc .notes-layer.tool-select { cursor: default; }\n.mc .notes-layer.tool-draw { cursor: crosshair; }\n/* Drawn over the video, so fixed colours with a contrasting edge. */\n.mc .pick { position: absolute; pointer-events: none; border: 1.5px dashed #7DD3FC; border-radius: 3px; box-shadow: 0 0 0 1px rgba(0,0,0,.35); }\n.mc .pick.sel { border: 2px solid #E0A400; }\n.mc .pick span { position: absolute; left: -2px; bottom: 100%; margin-bottom: 3px; font: 700 10.5px/1 var(--font-mono); color: #16131c; background: #7DD3FC; padding: 3px 5px; border-radius: 4px; white-space: nowrap; }\n.mc .pick.sel span { background: #E0A400; }\n.mc .pick[style*=\"top: -\"] span, .mc .pick[style*=\"top: 0\"] span { bottom: auto; top: 100%; margin: 3px 0 0; }\n.mc .marks { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }\n.mc .marks polyline { fill: none; stroke: #E0A400; stroke-width: 3.5; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 1px rgba(0,0,0,.6)); opacity: .85; }\n.mc .marks polyline.live { opacity: 1; }\n.mc .tspot.focus textarea.field { box-shadow: 0 0 0 2px #E0A400; }\n.mc .stage { user-select: none; -webkit-user-select: none; }\n.mc .frame-box { position: relative; width: 100%; }\n.mc .frame-box > .frame { z-index: 0; }\n.mc .composer { position: absolute; z-index: 5; width: min(300px, 80%); display: flex; flex-direction: column; gap: 8px; padding: 10px; border-radius: 12px; background: var(--surface); color: var(--ink); box-shadow: 0 0 0 1px var(--line-strong), 0 12px 32px rgba(0,0,0,.35); user-select: text; -webkit-user-select: text; animation: mc-pop .14s ease-out; }\n.mc .composer textarea.field { resize: none; min-height: 52px; padding: 8px 10px; font-size: var(--t-small); }\n.mc .c-meta { display: flex; align-items: center; gap: 8px; font-size: var(--t-micro); color: var(--ink-2); flex-wrap: wrap; }\n.mc .c-chip { display: inline-flex; align-items: center; gap: 4px; border: 0; border-radius: 999px; padding: 2px 6px 2px 8px; background: color-mix(in srgb, #E0A400 22%, transparent); color: var(--ink); font: 600 10.5px/1.4 var(--font-mono); cursor: pointer; }\n.mc .c-chip .i { width: 11px; height: 11px; }\n.mc .c-foot { display: flex; align-items: center; gap: 6px; }\n.mc .c-foot .btn { padding: 5px 10px; }\n.mc .tool-send { pointer-events: auto; margin-left: auto; padding: 6px 12px; }\n.mc .toolbar { right: 12px; }\n@keyframes mc-pop { from { opacity: 0; transform: translateY(4px) scale(.98); } to { opacity: 1; transform: none; } }\n\n.mc .files { position: relative; gap: 8px; }\n.mc .scenes .tabs { margin: 0; }\n.mc .f-bar { display: flex; gap: 6px; align-items: center; }\n.mc .f-bar .btn { padding: 7px; flex: none; }\n.mc .f-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; padding: 0 8px; height: 32px; border-radius: var(--r-md); background: var(--sunk); color: var(--ink-3); }\n.mc .f-search input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--ink); font: inherit; font-size: var(--t-small); outline: none; }\n.mc .f-search .i { width: 15px; height: 15px; flex: none; }\n.mc .f-head { gap: 6px; align-items: center; }\n.mc .f-head > .small { white-space: nowrap; }\n.mc .f-head .seg-ui button { padding: 3px 7px; font-size: var(--t-micro); white-space: nowrap; }\n.mc .f-tree, .mc .f-tree ul { list-style: none; margin: 0; padding: 0; }\n.mc .f-tree { flex: 1; min-height: 120px; overflow: auto; margin: 0 -6px; }\n.mc .f-row { width: 100%; display: flex; align-items: center; gap: 7px; padding: 5px 6px; border: 0; border-radius: 7px; background: transparent; color: var(--ink); text-align: left; font-size: var(--t-small); cursor: pointer; min-width: 0; }\n.mc .f-row:hover { background: var(--sunk); }\n.mc .f-row.sel { background: color-mix(in srgb, var(--accent) 16%, transparent); }\n.mc .f-row .i { width: 15px; height: 15px; flex: none; color: var(--ink-2); }\n.mc .f-dir.target .f-name { color: var(--accent); }\n.mc .f-chev { display: inline-flex; width: 12px; flex: none; transition: transform var(--dur) ease; }\n.mc .f-chev .i { width: 12px; height: 12px; }\n.mc .f-chev.open { transform: rotate(90deg); }\n.mc .f-name { flex: 1; min-width: 0; }\n.mc .f-meta { flex: none; font-size: 10.5px; color: var(--ink-3); }\n.mc .f-thumb { width: 34px; height: 22px; flex: none; border-radius: 4px; overflow: hidden; background: var(--sunk); display: grid; place-items: center; }\n.mc .f-thumb img, .mc .f-thumb video { width: 100%; height: 100%; object-fit: cover; display: block; }\n.mc .f-thumb audio { display: none; }\n.mc .f-empty { padding: 4px 0; }\n.mc .f-pick { display: flex; flex-direction: column; gap: 6px; padding: 8px; border-radius: var(--r-md); background: var(--sunk); }\n.mc .f-pick .btn { padding: 5px 9px; }\n.mc .f-ask { display: flex; align-items: center; justify-content: center; gap: 6px; border: 0; border-top: 1px solid var(--line); background: transparent; color: var(--accent); font: inherit; font-size: var(--t-small); font-weight: 600; padding: 10px 0 2px; cursor: pointer; }\n.mc .f-ask .i { width: 15px; height: 15px; }\n.mc .files.drop { box-shadow: 0 0 0 2px var(--accent); }\n.mc .f-drop { position: absolute; inset: 0; display: grid; place-items: center; border-radius: inherit; background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent); font-weight: 700; pointer-events: none; }\n\n\n/* ---------- inspector: Element tab ---------- */\n.mc .el-tab { display: flex; flex-direction: column; gap: 14px; margin-top: 12px; }\n.mc .el-empty { margin-top: 14px; padding: 16px; border-radius: 10px; border: 1px dashed var(--line-strong); }\n.mc .el-empty p { margin: 0 0 6px; font-size: var(--t-small); }\n.mc .el-head { display: flex; align-items: center; gap: 10px; min-width: 0; }\n.mc .el-kind { width: 34px; height: 34px; flex: none; border-radius: 9px; display: grid; place-items: center; background: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent); }\n.mc .el-kind .i { width: 17px; height: 17px; }\n.mc .el-kind.k-image { background: var(--blue); color: var(--blue-ink); }\n.mc .el-kind.k-text { background: var(--yellow); color: var(--yellow-ink); }\n.mc .el-title { display: flex; flex-direction: column; min-width: 0; }\n.mc .el-title b { font-size: var(--t-body); font-weight: 700; }\n.mc .el-title span { font-size: 11px; color: var(--ink-3); }\n.mc .el-actions { display: flex; gap: 6px; }\n.mc .el-actions .btn { padding: 6px 10px; font-size: var(--t-small); }\n.mc .el-sec { display: flex; flex-direction: column; gap: 8px; padding-top: 12px; border-top: 1px solid var(--line); }\n.mc .el-sec h3 { margin: 0; font: 600 var(--t-small)/1.2 var(--font); display: flex; gap: 6px; align-items: baseline; min-width: 0; }\n.mc .el-sec h3 span { font-weight: 400; font-size: 11px; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .el-fields { display: flex; flex-direction: column; gap: 10px; }\n.mc .el-field { display: flex; flex-direction: column; gap: 4px; padding: 6px; margin: -6px; border-radius: 9px; transition: background var(--dur) ease; }\n.mc .el-field.inline { flex-direction: row; align-items: center; justify-content: space-between; }\n.mc .el-field.mark { background: color-mix(in srgb, #E0A400 14%, transparent); box-shadow: inset 0 0 0 1px color-mix(in srgb, #E0A400 55%, transparent); }\n.mc .el-fname { font-size: 11.5px; font-weight: 600; color: var(--ink-2); display: flex; align-items: center; gap: 6px; }\n.mc .el-fname i { font-style: normal; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: #16131c; background: #E0A400; padding: 1px 5px; border-radius: 4px; }\n.mc .el-field .field { width: 100%; font-size: var(--t-small); padding: 7px 9px; resize: none; }\n.mc .el-field textarea.field { height: auto; min-height: 0; line-height: 1.4; }\n.mc .el-pic { display: flex; align-items: center; gap: 8px; }\n.mc .el-thumb { width: 40px; height: 30px; flex: none; border-radius: 6px; overflow: hidden; display: grid; place-items: center; background: var(--sunk); color: var(--ink-3); }\n.mc .el-thumb img { width: 100%; height: 100%; object-fit: contain; }\n\n/* ---------- inspector: Style tab ---------- */\n.mc .style-tab { display: flex; flex-direction: column; gap: 2px; margin-top: 10px; }\n.mc .st-intro { display: flex; align-items: flex-start; gap: 8px; padding: 2px 0 8px; }\n.mc .st-intro p { margin: 0; flex: 1; font-size: var(--t-micro); line-height: 1.45; color: var(--ink-2); }\n.mc .st-intro b { color: var(--ink); font-weight: 600; }\n.mc .st-state { flex: none; font-size: 11px; color: var(--ink-3); min-height: 1em; }\n.mc .st-state.saved { color: var(--green-ink); }\n.mc .st-state.refused { color: var(--yellow-ink); }\n.mc .st-group { border-top: 1px solid var(--line); }\n.mc .st-head { width: 100%; display: flex; align-items: center; gap: 6px; padding: 10px 0; border: 0; background: transparent; color: var(--ink); font: 600 var(--t-small)/1.2 var(--font); text-align: left; cursor: pointer; }\n.mc .st-head:hover { color: var(--accent); }\n.mc .st-dots { margin-left: auto; display: flex; gap: 3px; }\n.mc .st-dots i { width: 10px; height: 10px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(127,127,127,.35); }\n.mc .st-note { margin: -4px 0 8px; font-size: 11px; color: var(--ink-3); }\n.mc .st-colours { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding-bottom: 12px; }\n.mc .st-colour { position: relative; display: flex; align-items: center; gap: 8px; padding: 5px; border-radius: 8px; cursor: pointer; min-width: 0; }\n.mc .st-colour:hover { background: var(--sunk); }\n.mc .st-colour .sw { width: 26px; height: 26px; flex: none; border-radius: 7px; box-shadow: inset 0 0 0 1px rgba(127,127,127,.35); }\n.mc .st-cname { display: flex; flex-direction: column; min-width: 0; }\n.mc .st-cname b { font-size: 11.5px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .st-cname span { font-size: 10px; color: var(--ink-3); }\n.mc .st-colour .sr, .mc .st-series .sr { position: absolute; inset: 0; opacity: 0; clip: auto; cursor: pointer; width: 100%; height: 100%; }\n.mc .st-colour:focus-within { box-shadow: 0 0 0 2px var(--ring); }\n.mc .st-series { display: flex; gap: 6px; padding-bottom: 12px; }\n.mc .st-colour.compact { padding: 0; flex: 1; }\n.mc .st-colour.compact .sw { width: 100%; height: 26px; }\n.mc .st-rows { display: flex; flex-direction: column; gap: 12px; padding-bottom: 14px; }\n.mc .st-row { display: grid; grid-template-columns: minmax(0, 1fr) 112px; align-items: center; gap: 10px; }\n.mc .st-row.wide { grid-template-columns: 1fr; gap: 6px; }\n.mc .st-row .switch { justify-self: end; }\n.mc .st-label { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n.mc .st-label b { font-size: 12px; font-weight: 600; }\n.mc .st-label span { font-size: 10.5px; color: var(--ink-3); line-height: 1.3; }\n.mc .st-select { width: 100%; height: 30px; padding: 0 8px; font-size: 12px; border-radius: 8px; }\n.mc .st-range { display: flex; align-items: center; gap: 8px; }\n.mc .st-range .slider { flex: 1; min-width: 0; }\n.mc .st-num { flex: none; width: 76px; display: flex; align-items: center; height: 28px; padding: 0 8px; border-radius: 8px; background: var(--sunk); box-shadow: inset 0 0 0 1px var(--line); }\n.mc .st-num input { width: 100%; min-width: 0; border: 0; background: transparent; color: var(--ink); font: 500 12px var(--font-mono); outline: none; -moz-appearance: textfield; }\n.mc .st-num input::-webkit-inner-spin-button { display: none; }\n.mc .st-num i { font-style: normal; font-size: 10.5px; color: var(--ink-3); margin-left: 3px; }\n.mc .st-num:focus-within { box-shadow: 0 0 0 2px var(--ring); }\n\n/* ---------- narrow (the app pane, not the window) ---------- */\n@container mc (max-width: 1100px) {\n  .mc .learn { grid-template-columns: minmax(0, 1fr); }\n  .mc .learn > .tokens { position: static; display: grid; grid-template-columns: 1fr 1fr; }\n  .mc .learn > .tokens > .tk-head { grid-column: 1 / -1; }\n  .mc .learn > .tokens > .tk-sec { border-bottom: 0; }\n  .mc .set-row { grid-template-columns: 1fr; }\n  .mc .set-c { justify-content: flex-start; }\n}\n\n@container mc (max-width: 1100px) {\n  /* The preview takes the full width; scenes and the inspector sit side by side under it. */\n  .mc .ed { grid-template-columns: minmax(0,1fr) minmax(0,1fr); }\n  .mc .ed > .ed-top, .mc .ed > .ed-status { order: 0; }\n  .mc .ed > .preview { grid-column: 1 / -1; order: 1; }\n  .mc .ed > .scenes, .mc .ed > .insp { order: 2; max-height: 440px; }\n  .mc .ed > .tl, .mc .ed > .drawer { order: 3; }\n  .mc .timing { grid-template-columns: 1fr 1fr; }\n  .mc .drawer { grid-template-columns: 1fr; }\n  .mc .page { padding: 20px 18px 48px; }\n  .mc .start { gap: 10px; }\n  .mc .start .d { max-width: none; }\n  .mc .tl-body { --tl-names: 96px; }\n  .mc .tool-hint { display: none; }\n  .mc .hide-n, .mc .transport .tc.faint { display: none; }\n  .mc .setup-grid { grid-template-columns: 1fr; }\n  .mc .setup-grid > .setup-row:last-child:nth-child(odd) { grid-column: auto; }\n  .mc .stage { min-height: 240px; padding: 12px; }\n}\n\n/* ---------- reduced motion ---------- */\n/* ---------- small (700 px) ---------- */\n@container mc (max-width: 700px) {\n  .mc .ed { grid-template-columns: minmax(0,1fr); }\n  .mc .learn.has-ref .learn-views { grid-template-columns: minmax(0, 1fr); }\n  .mc .learn > .tokens { grid-template-columns: 1fr; }\n  .mc .origin { grid-template-columns: minmax(0, 1fr); }\n  .mc .start { grid-template-columns: 1fr; }\n  .mc .states .empty { grid-template-columns: auto minmax(0, 1fr); }\n  .mc .states .empty .btn { grid-column: 1 / -1; grid-row: auto; justify-self: start; margin-top: 10px; }\n  .mc .page-head { flex-wrap: wrap; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .mc *, .mc *::before, .mc *::after { animation: none !important; transition: none !important; }\n}\n.mc .vtab .stage .frame { box-shadow: 0 0 0 1px var(--line-strong), 5px 5px 0 -1px color-mix(in srgb, var(--accent) 30%, transparent); }\n";
// src/theme/useMcTheme.ts
var STYLE_ID = "motioncut-css";
/** Put the app's own CSS in the document once (both bundles share the id). */
function ensureStyles() {
	if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
	const el = document.createElement("style");
	el.id = STYLE_ID;
	el.textContent = tokenCss() + app_default;
	document.head.appendChild(el);
}
/** The host's light or dark mode; the root writes it as `data-theme`. */
function useMcTheme() {
	const theme = useTheme();
	return modeOf((typeof document !== "undefined" ? document.documentElement.dataset.mode : void 0) || theme?.mode);
}
// src/App.tsx
function initialView() {
	const q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
	const id = q.get("project");
	if (id) return {
		name: "editor",
		id
	};
	if (q.get("draft")) return {
		name: "learn",
		draft: q.get("draft")
	};
	if (q.get("view") === "settings") return { name: "settings" };
	if (q.get("view") === "learn") return { name: "learn" };
	return { name: "home" };
}
/** Page root: the app's own CSS, the host theme, and Home, Editor, Settings, Learn a style. */
function App() {
	ensureStyles();
	const mode = useMcTheme();
	const [view, setView] = useState(initialView);
	const [saved, setSaved] = useState("");
	const home = () => setView({ name: "home" });
	useEffect(() => {
		requestAnimationFrame(refresh);
	}, [mode, view]);
	const work = view.name === "editor" || view.name === "learn" && !!view.draft;
	return /* @__PURE__ */ jsx("div", {
		className: "mc",
		"data-theme": mode,
		children: /* @__PURE__ */ jsxs("main", {
			className: `page${view.name === "home" ? " page-home" : ""}${work ? " page-work" : ""}`,
			children: [
				!work && /* @__PURE__ */ jsxs("header", {
					className: "page-head",
					children: [
						/* @__PURE__ */ jsx(BrandMark, {}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", { children: "Motioncut" }), /* @__PURE__ */ jsx("p", { children: "Explainer and infographic videos, made in chat, fixed by hand." })] }),
						view.name === "home" && /* @__PURE__ */ jsx(Button, {
							icon: "wave",
							className: "head-act",
							onClick: () => setView({ name: "settings" }),
							children: "Voice and music"
						})
					]
				}),
				saved && view.name === "home" && /* @__PURE__ */ jsx(StatusLine, { text: `Saved “${saved}”. It is in Styles below.` }),
				view.name === "home" && /* @__PURE__ */ jsx(Home, {
					theme: mode,
					onOpen: (id) => setView({
						name: "editor",
						id
					}),
					onSettings: () => setView({ name: "settings" }),
					onLearn: (draft) => {
						setSaved("");
						setView({
							name: "learn",
							draft
						});
					}
				}),
				view.name === "editor" && /* @__PURE__ */ jsx(Editor, {
					id: view.id,
					onBack: home
				}),
				view.name === "settings" && /* @__PURE__ */ jsx(Settings, { onBack: home }),
				view.name === "learn" && !view.draft && /* @__PURE__ */ jsx(LearnDrop, {
					onBack: home,
					onDraft: (draft) => setView({
						name: "learn",
						draft
					})
				}),
				view.name === "learn" && view.draft && /* @__PURE__ */ jsx(LearnDraft, {
					id: view.draft,
					theme: mode,
					onBack: home,
					onSaved: (n) => {
						setSaved(n);
						home();
					}
				}, view.draft)
			]
		})
	});
}
// src/index.tsx
/**
* The page bundle (`dist/index.mjs`). AppHost lazy-imports it and renders the
* default export. The host's permission-scoped client becomes the transport for
* every Motioncut call; it is set during render, before any child's first fetch.
*/
function MotioncutPage() {
	setTransport(useAppApi());
	return /* @__PURE__ */ jsx(App, {});
}
export { MotioncutPage as default };
