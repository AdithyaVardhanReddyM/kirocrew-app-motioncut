import * as sdk from "@kirocrew/app-sdk";
import { useAppApi, useChatLauncher, useTheme } from "@kirocrew/app-sdk";
import { createElement, forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import "react-dom";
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
			message: "Using local voices. Connect ElevenLabs in Settings.",
			progress: 0,
			optional: true,
			actions: []
		},
		{
			id: "local-voices",
			label: "Local voices",
			state: "optional",
			version: "",
			size_mb: 312,
			message: "Kokoro voice model, for narration without ElevenLabs.",
			progress: 0,
			optional: true,
			actions: ["install"]
		},
		{
			id: "captions",
			label: "Captions",
			state: "optional",
			version: "",
			size_mb: 148,
			message: "Whisper model for word timings on your own audio.",
			progress: 0,
			optional: true,
			actions: ["install"]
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
		style: "Desk Notes",
		lastRender: "Rendered Nov 18 · MP4 standard",
		art: "notes"
	},
	{
		id: "rain",
		title: "Ten words for rain",
		length: 24,
		ratio: "4:5",
		style: "Kinetic Type",
		lastRender: "Draft · 3 open notes",
		art: "type"
	}
];
/** The four built-in styles shipped in styles/ (spec 05). Only these are shown. */
var BUILTIN_STYLE_IDS = [
	"desk-notes",
	"product-walkthrough",
	"data-story",
	"kinetic-type"
];
var FAKE_STYLES = [
	{
		id: "desk-notes",
		name: "Desk Notes",
		builtIn: true,
		art: "notes"
	},
	{
		id: "product-walkthrough",
		name: "Product Walkthrough",
		builtIn: true,
		art: "ui"
	},
	{
		id: "data-story",
		name: "Data Story",
		builtIn: true,
		art: "bars"
	},
	{
		id: "kinetic-type",
		name: "Kinetic Type",
		builtIn: true,
		art: "type"
	}
];
var FAKE_PROJECT = {
	id: "solar",
	title: "Why solar got cheap",
	ratio: "16:9",
	style: {
		id: "data-story",
		name: "Data Story",
		swatch: "#3C6E47"
	},
	length: 48,
	bpm: 96,
	saved: true,
	scenes: [
		{
			id: "s1",
			text: "Solar got 90% cheaper in ten years.",
			length: 4,
			state: "ready",
			art: "title"
		},
		{
			id: "s2",
			text: "$0.38 a watt by 2014.",
			length: 6,
			state: "ready",
			art: "num"
		},
		{
			id: "s3",
			text: "Price per watt, 2010 to 2020.",
			length: 8,
			state: "ready",
			art: "bars"
		},
		{
			id: "s4",
			text: "Installs climbed as prices fell.",
			length: 9,
			state: "building",
			step: "Writing the chart",
			art: "line"
		},
		{
			id: "s5",
			text: "Where panels are made.",
			length: 7,
			state: "waiting"
		},
		{
			id: "s6",
			text: "“Cheaper than coal in most places.”",
			length: 9,
			state: "waiting"
		},
		{
			id: "s7",
			text: "Sources and thanks.",
			length: 5,
			state: "waiting"
		}
	],
	variables: [
		{
			name: "--ground",
			label: "Ground",
			value: "#FBFAF6",
			kind: "color"
		},
		{
			name: "--text",
			label: "Text",
			value: "#1C1C1C",
			kind: "color"
		},
		{
			name: "--accent",
			label: "Accent",
			value: "#3C6E47",
			kind: "color"
		},
		{
			name: "--series",
			label: "Series",
			value: "#9ED3A3",
			kind: "color"
		},
		{
			name: "--head-font",
			label: "Heading font",
			value: "Urbanist Black · 64",
			kind: "font"
		}
	],
	element: {
		name: "Bars",
		text: "The price of a watt fell every single year.",
		start: 10,
		length: 8,
		ease: "power3.out"
	},
	tracks: [
		{
			name: "Scenes",
			kind: "clips",
			clips: [
				{
					id: "c1",
					start: 0,
					end: 4,
					label: "1 Title",
					tone: "n",
					scene: "s1"
				},
				{
					id: "c2",
					start: 4,
					end: 10,
					label: "2 Number",
					tone: "n",
					scene: "s2"
				},
				{
					id: "c3",
					start: 10,
					end: 18,
					label: "3 Price per watt",
					tone: "g",
					scene: "s3"
				},
				{
					id: "c4",
					start: 18,
					end: 27,
					label: "4 Installs",
					tone: "n",
					scene: "s4"
				},
				{
					id: "c5",
					start: 27,
					end: 34,
					label: "5 Map",
					tone: "n",
					scene: "s5"
				},
				{
					id: "c6",
					start: 34,
					end: 43,
					label: "6 Quote",
					tone: "n",
					scene: "s6"
				},
				{
					id: "c7",
					start: 43,
					end: 48,
					label: "7 End",
					tone: "n",
					scene: "s7"
				}
			]
		},
		{
			name: "Headline",
			kind: "clips",
			clips: [
				{
					id: "h1",
					start: 0,
					end: 4,
					label: "Solar got 90%…",
					tone: "l"
				},
				{
					id: "h2",
					start: 10.2,
					end: 17.6,
					label: "The price of a watt…",
					tone: "l"
				},
				{
					id: "h3",
					start: 18.3,
					end: 26,
					label: "Installs climbed…",
					tone: "l"
				},
				{
					id: "h4",
					start: 34.4,
					end: 42.5,
					label: "Cheaper than coal…",
					tone: "l"
				}
			]
		},
		{
			name: "Bars",
			kind: "clips",
			clips: [{
				id: "b1",
				start: 11,
				end: 17.8,
				label: "Bars draw in",
				tone: "g"
			}, {
				id: "b2",
				start: 19,
				end: 26.5,
				label: "Line",
				tone: "g"
			}]
		},
		{
			name: "Labels",
			kind: "clips",
			clips: [{
				id: "l1",
				start: 12.5,
				end: 17.8,
				label: "Values count up",
				tone: "y"
			}, {
				id: "l2",
				start: 4.3,
				end: 9.6,
				label: "$0.38",
				tone: "y"
			}]
		},
		{
			name: "Narration",
			kind: "wave",
			clips: [{
				id: "n1",
				start: 0,
				end: 48,
				label: "Narration",
				tone: "b"
			}]
		},
		{
			name: "Music",
			kind: "music",
			clips: [{
				id: "m1",
				start: 0,
				end: 48,
				label: "Low Sun · library",
				tone: "n"
			}]
		}
	],
	cuts: [
		4,
		10,
		18,
		27,
		34,
		43
	],
	notes: [
		{
			id: "n1",
			text: "Make 2014 the hero bar. It's the turning point.",
			at: 13.4,
			scene: "s3",
			x: 33,
			y: 60
		},
		{
			id: "n2",
			text: "Circled: labels sit too close to the bars.",
			at: 15.1,
			scene: "s3",
			x: 70,
			y: 40,
			drawing: {
				x: 59,
				y: 39,
				w: 14,
				h: 20
			}
		},
		{
			id: "n3",
			text: "Hold the title half a second longer.",
			at: 3.2,
			scene: "s1",
			x: 50,
			y: 30
		}
	],
	renders: [{
		id: "r2",
		format: "mp4",
		quality: "high",
		fps: 60,
		state: "running",
		progress: .62,
		frame: 1786,
		frames: 2880,
		message: "Encoding · about 1 min left"
	}, {
		id: "r1",
		format: "mp4",
		quality: "standard",
		fps: 30,
		state: "done",
		progress: 1,
		message: "",
		when: "2 h ago",
		report: {
			length: "0:48",
			size: "14.2 MB",
			checks: "All clear",
			frozen: "1 stretch · 0:31"
		}
	}]
};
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
var RATIOS = [
	"16:9",
	"9:16",
	"1:1",
	"4:5"
];
var asRatio = (r) => RATIOS.includes(r) ? r : "16:9";
var styleName = (id) => id.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
function renderLine(r) {
	if (!r) return "Not rendered yet";
	if (typeof r === "string") return r;
	return ["Rendered", [r.format?.toUpperCase(), r.quality].filter(Boolean).join(" ")].filter(Boolean).join(" · ");
}
function fromCard(c) {
	return {
		id: c.id,
		title: c.title || c.id,
		length: c.duration ?? 0,
		ratio: asRatio(c.ratio),
		style: styleName(c.style ?? ""),
		lastRender: renderLine(c.lastRender)
	};
}
/** Fill the editor shape from spec 02's read; spec 03 adds variables, tracks and renders. */
function fromWire(id, w) {
	const meta = w.project ?? {};
	const hosts = (w.scenes ?? []).filter((h) => h.id);
	const scenes = hosts.map((h) => ({
		id: h.id,
		text: h.id,
		length: h.duration ?? 0,
		state: "ready"
	}));
	return {
		id,
		title: meta.title || id,
		ratio: asRatio(meta.ratio),
		style: {
			id: meta.style ?? "",
			name: styleName(meta.style ?? "") || "No style",
			swatch: "transparent"
		},
		slotKey: meta.chat?.slotKey || void 0,
		length: w.duration ?? 0,
		scenes,
		variables: [],
		tracks: scenes.length ? [{
			name: "Scenes",
			kind: "clips",
			clips: hosts.map((h, i) => ({
				id: `c-${h.id}`,
				start: h.start ?? 0,
				end: (h.start ?? 0) + (h.duration ?? 0),
				label: `${i + 1} ${h.id}`,
				tone: "n",
				scene: h.id
			}))
		}] : [],
		cuts: hosts.slice(1).map((h) => h.start ?? 0),
		notes: (w.openNotes ?? []).filter((n) => n.id && n.text).map((n) => ({
			id: n.id,
			text: n.text,
			at: n.at ?? 0,
			scene: n.scene ?? "",
			x: n.x ?? 50,
			y: n.y ?? 50
		})),
		renders: [],
		saved: true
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
	get: async (id) => {
		const a = await withFallback(`/projects/${encodeURIComponent(id)}`, () => ({
			...clone(FAKE_PROJECT),
			id
		}));
		return a.demo ? a : {
			demo: false,
			data: fromWire(id, a.data)
		};
	}
};
var editor = {
	render: (demo, id, body) => act(demo, `/projects/${encodeURIComponent(id)}/render`, body),
	cancelRender: (demo, id, job) => act(demo, `/projects/${encodeURIComponent(id)}/render`, { cancel: job }),
	notes: (demo, id, body) => act(demo, `/projects/${encodeURIComponent(id)}/notes`, body),
	variables: (demo, id, body) => act(demo, `/projects/${encodeURIComponent(id)}/variables`, body),
	timeline: (demo, id, body) => act(demo, `/projects/${encodeURIComponent(id)}/timeline`, body)
};
/** Built-ins are cut to the four shipped styles; learned styles all show. */
function shownStyles(list) {
	const order = BUILTIN_STYLE_IDS;
	return [...list.filter((s) => s.builtIn && order.includes(s.id)).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)), ...list.filter((s) => !s.builtIn)];
}
var styles = { list: async () => {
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
* `openChat({ agent })`, which starts the chat but returns no key.
*/
var AGENTS = {
	guided: "motioncut-director",
	quick: "motioncut-quick",
	style: "motioncut-stylist"
};
var createChat = "createChat" in sdk && typeof sdk.createChat === "function" ? sdk.createChat : void 0;
function useStartChat() {
	const { openChat } = useChatLauncher();
	return useCallback(async (mode, title) => {
		const agent = AGENTS[mode];
		if (!createChat) {
			openChat({ agent });
			return;
		}
		const made = await createChat({
			agent,
			title
		});
		const slotKey = made && (made.slotKey ?? made.key) || void 0;
		if (!slotKey) {
			openChat({ agent });
			return;
		}
		openChat({ slotKey });
	}, [openChat]);
}
/** Open the project's own chat, or a new director chat when it has none yet. */
function useOpenProjectChat() {
	const { openChat } = useChatLauncher();
	return useCallback((slotKey, message) => {
		if (slotKey) openChat(message ? {
			slotKey,
			message
		} : { slotKey });
		else openChat(message ? {
			agent: AGENTS.guided,
			message,
			autoSend: false
		} : { agent: AGENTS.guided });
	}, [openChat]);
}
// src/parts/icons.tsx
/** The lab's 24-px stroke icons. Each is decorative; its button carries the name. */
var PATHS = {
	chat: /* @__PURE__ */ jsx("path", { d: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" }),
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
	] })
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
forwardRef(function Field({ label, className = "", ...rest }, ref) {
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
var TextArea = forwardRef(function TextArea({ label, className = "", ...rest }, ref) {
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
forwardRef(function PasswordField({ label, className = "", ...rest }, ref) {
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
// src/theme/tokens.ts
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
		quietW: 620,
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
var clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
var smooth = (a, b, v) => {
	const x = clamp((v - a) / (b - a));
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
		accent: g("--accent")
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
			const m = smooth(.28, 1, Math.max(x / quietW, (h - y) / quietH));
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
			ctx.fillStyle = clamp(d) > bay(i, j) ? f < p - .08 ? C.accent : C.mid : C.faint;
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
			const v = clamp((p * 1.15 - rf + .1 * Math.sin(i * .7 + t * 1.3)) * 3);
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
		ctx.clearRect(0, 0, w, h);
		for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
			if ((i === 0 || i === cols - 1) && (j === 0 || j === rows - 1)) continue;
			const cx = (i + .5) / cols - .5, cy = (j + .5) / rows - .5;
			if (cx > -.12 && cx < .16 && Math.abs(cy) < .2 - (cx + .12) * .7) {
				ctx.fillStyle = C.accent;
				ctx.fillRect(i * P, j * P, S, S);
				continue;
			}
			ctx.fillStyle = .2 + .6 * (i / cols * .5 + (1 - j / rows) * .5) > bay(i, j) ? C.pale : C.faint;
			ctx.fillRect(i * P, j * P, S, S);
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
var live = null;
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
	if (!live || document.hidden || now - last < PIXELS.fpsIntervalMs) return;
	t += Math.min(.1, (now - last) / 1e3);
	last = now;
	draw(live, t, true);
}
/** Re-pick the one live canvas and redraw every still. Cheap; call after layout or theme changes. */
function refresh() {
	live = pickLive();
	for (const e of entries) draw(e, t, e === live);
	if (live && !raf) {
		last = performance.now();
		raf = requestAnimationFrame(loop);
	}
	if (!live && raf) {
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
		if (live === e) live = null;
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
// src/pages/format.ts
/** 48 → "0:48", 130 → "2:10". */
function clock(seconds) {
	const s = Math.max(0, Math.round(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** 14.2 → "00:14.20" (transport). */
function timecode(seconds) {
	const s = Math.max(0, seconds);
	const m = Math.floor(s / 60);
	return `${String(m).padStart(2, "0")}:${(s - m * 60).toFixed(2).padStart(5, "0")}`;
}
/** 13.4 → "0:13.40" (notes, timing). */
function stamp(seconds) {
	const s = Math.max(0, seconds);
	const m = Math.floor(s / 60);
	return `${m}:${(s - m * 60).toFixed(2).padStart(5, "0")}`;
}
// src/editor/Inspector.tsx
/** Text, the style's variables and timing for the selected scene or element. */
function Inspector({ project, scene, index, onText, onVariable }) {
	const [tab, setTab] = useState("scene");
	const el = project.element;
	const colors = project.variables.filter((v) => v.kind === "color");
	const fonts = project.variables.filter((v) => v.kind === "font");
	const text = tab === "element" && el ? el.text : tab === "scene" ? el?.text ?? scene?.text ?? "" : project.title;
	return /* @__PURE__ */ jsxs(Panel, {
		as: "aside",
		className: "insp",
		"aria-label": "Inspector",
		children: [
			/* @__PURE__ */ jsx(Tabs, {
				label: "Inspect",
				value: tab,
				onChange: setTab,
				options: [
					{
						value: "scene",
						label: `Scene ${index + 1}`
					},
					...el ? [{
						value: "element",
						label: el.name
					}] : [],
					{
						value: "video",
						label: "Video"
					}
				]
			}),
			/* @__PURE__ */ jsx(TextArea, {
				label: "Text",
				value: text,
				rows: 2,
				onChange: (e) => onText(e.target.value)
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grp",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "label",
						children: "Style variables"
					}),
					/* @__PURE__ */ jsx("div", {
						className: "vars",
						children: colors.map((v) => /* @__PURE__ */ jsxs("label", {
							className: "var",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "sw",
									style: { background: v.value }
								}),
								v.label,
								/* @__PURE__ */ jsx("span", {
									className: "v",
									children: v.value.replace("#", "")
								}),
								/* @__PURE__ */ jsx("input", {
									type: "color",
									className: "sr",
									value: v.value,
									"aria-label": `${v.label} colour`,
									onChange: (e) => onVariable(v.name, e.target.value.toUpperCase())
								})
							]
						}, v.name))
					}),
					fonts.map((f) => /* @__PURE__ */ jsx(Select, {
						label: f.label,
						hideLabel: true,
						value: f.value,
						onChange: (v) => onVariable(f.name, v),
						options: [
							f.value,
							"Urbanist Bold · 56",
							"Inter Bold · 56"
						].filter((x, i, a) => a.indexOf(x) === i).map((x) => ({
							value: x,
							label: x
						}))
					}, f.name))
				]
			}),
			el && tab !== "video" && /* @__PURE__ */ jsxs("div", {
				className: "grp",
				children: [/* @__PURE__ */ jsx("span", {
					className: "label",
					children: "Timing"
				}), /* @__PURE__ */ jsxs("div", {
					className: "timing",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "field",
							children: [/* @__PURE__ */ jsx("span", { children: "Start" }), /* @__PURE__ */ jsx("span", {
								className: "mono",
								children: stamp(el.start)
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "field",
							children: [/* @__PURE__ */ jsx("span", { children: "Length" }), /* @__PURE__ */ jsxs("span", {
								className: "mono",
								children: [el.length.toFixed(2), " s"]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "field",
							children: [/* @__PURE__ */ jsx("span", { children: "Ease" }), el.ease]
						})
					]
				})]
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
		default: return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: { background: "#FBFAF6" }
		});
	}
}
/** Kinetic Type's style sample says BIG, not the project word. */
function StyleArt({ art }) {
	if (art !== "type") return /* @__PURE__ */ jsx(Art, { art });
	return /* @__PURE__ */ jsx("div", {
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
			children: "BIG"
		})
	});
}
function SceneArt({ scene }) {
	if (scene.still) return /* @__PURE__ */ jsx("img", {
		src: scene.still,
		alt: "",
		style: {
			width: "100%",
			height: "100%",
			objectFit: "cover"
		}
	});
	switch (scene.art) {
		case "title": return /* @__PURE__ */ jsxs("div", {
			className: "art",
			style: { background: "#FBFAF6" },
			children: [/* @__PURE__ */ jsx("div", { style: {
				position: "absolute",
				left: "12%",
				top: "30%",
				width: "70%",
				height: "14%",
				background: "#1C1C1C",
				borderRadius: 2
			} }), /* @__PURE__ */ jsx("div", { style: {
				position: "absolute",
				left: "12%",
				top: "52%",
				width: "46%",
				height: "10%",
				background: "#9ED3A3",
				borderRadius: 2
			} })]
		});
		case "num": return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: {
				background: "#FBFAF6",
				display: "grid",
				placeItems: "center",
				fontFamily: "Urbanist, sans-serif",
				fontWeight: 900,
				fontSize: 13,
				color: "#3C6E47"
			},
			children: "$0.38"
		});
		case "bars": return /* @__PURE__ */ jsx(Art, { art: "bars" });
		case "line": return /* @__PURE__ */ jsx(Art, { art: "line" });
		default: return /* @__PURE__ */ jsx("div", {
			className: "art",
			style: { background: "#FBFAF6" }
		});
	}
}
/** The preview's stand-in composition (scene 3 of the sample project). */
function SampleComposition() {
	const data = [
		[
			"2010",
			"$2.10",
			92
		],
		[
			"2012",
			"$1.40",
			66
		],
		[
			"2014",
			"$0.38",
			34
		],
		[
			"2016",
			"$0.30",
			27
		],
		[
			"2018",
			"$0.24",
			22
		],
		[
			"2020",
			"$0.20",
			18
		]
	];
	const u = (n) => `${n}cqw`;
	return /* @__PURE__ */ jsxs("div", {
		style: {
			position: "absolute",
			inset: 0,
			padding: `${u(9)} ${u(9)} ${u(7)}`,
			background: "#FBFAF6",
			color: "#1C1C1C"
		},
		children: [
			/* @__PURE__ */ jsx("div", {
				style: {
					font: `800 ${u(2.2)}/1 Urbanist, sans-serif`,
					letterSpacing: u(.2),
					color: "#3C6E47"
				},
				children: "SOLAR · 2010 TO 2020"
			}),
			/* @__PURE__ */ jsx("h3", {
				style: {
					font: `900 ${u(4.6)}/1.05 Urbanist, sans-serif`,
					margin: `${u(1.2)} 0 0`,
					letterSpacing: u(-.1),
					maxWidth: "70%"
				},
				children: "The price of a watt fell every single year."
			}),
			/* @__PURE__ */ jsx("div", {
				style: {
					position: "absolute",
					left: u(9),
					right: u(9),
					bottom: u(9),
					height: u(22),
					display: "flex",
					alignItems: "flex-end",
					gap: u(2.4)
				},
				children: data.map(([y, v, h], i) => /* @__PURE__ */ jsxs("div", {
					style: {
						flex: 1,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: u(.8),
						height: "100%",
						justifyContent: "flex-end"
					},
					children: [
						/* @__PURE__ */ jsx("span", {
							style: { font: `800 ${u(1.7)}/1 Urbanist, sans-serif` },
							children: v
						}),
						/* @__PURE__ */ jsx("i", { style: {
							display: "block",
							width: "100%",
							height: `${h}%`,
							borderRadius: `${u(.6)} ${u(.6)} 0 0`,
							background: i >= 4 ? "#3C6E47" : "#9ED3A3"
						} }),
						/* @__PURE__ */ jsx("b", {
							style: {
								font: `700 ${u(1.6)}/1 Urbanist, sans-serif`,
								color: "#555"
							},
							children: y
						})
					]
				}, y))
			})
		]
	});
}
// src/editor/Notes.tsx
/** The chat message "Send to agent" posts: a header, then one block per note. */
function notesMessage(title, notes, scenes) {
	const sceneNo = (id) => scenes.findIndex((s) => s.id === id) + 1;
	const blocks = notes.map((n, i) => `${i + 1}. [${n.id}] at ${stamp(n.at)}, scene ${sceneNo(n.scene)}, spot ${Math.round(n.x)}% x ${Math.round(n.y)}%${n.drawing ? " (circled)" : ""}\n   ${n.text}`);
	return `Notes on "${title}" (${notes.length} open):\n\n${blocks.join("\n\n")}`;
}
function Notes({ notes, scenes, onText, onSend }) {
	const sceneNo = (id) => scenes.findIndex((s) => s.id === id) + 1;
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
						children: notes.length ? `${notes.length} open` : "None open"
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						icon: "send",
						disabled: !notes.length,
						onClick: onSend,
						children: "Send to agent"
					})
				]
			}),
			!notes.length && /* @__PURE__ */ jsx("p", {
				className: "status-line",
				children: "Use Comment or Draw on the preview to leave a note."
			}),
			notes.map((n, i) => /* @__PURE__ */ jsxs("div", {
				className: "note",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "num",
						"aria-hidden": "true",
						children: i + 1
					}),
					/* @__PURE__ */ jsxs("div", { children: [n.text === "" ? /* @__PURE__ */ jsx("input", {
						className: "field",
						autoFocus: true,
						placeholder: "What should change here?",
						"aria-label": `Note ${i + 1}`,
						onBlur: (e) => e.currentTarget.value.trim() && onText(n.id, e.currentTarget.value.trim()),
						onKeyDown: (e) => {
							if (e.key === "Enter" && !e.nativeEvent.isComposing && e.currentTarget.value.trim()) onText(n.id, e.currentTarget.value.trim());
						}
					}) : /* @__PURE__ */ jsx("div", {
						className: "w",
						children: n.text
					}), /* @__PURE__ */ jsxs("div", {
						className: "at",
						children: [
							stamp(n.at),
							" · Scene ",
							sceneNo(n.scene),
							n.drawing ? " · drawing" : ""
						]
					})] }),
					/* @__PURE__ */ jsx("div", {
						className: "thumb",
						"aria-hidden": "true",
						children: /* @__PURE__ */ jsx(Art, { art: sceneNo(n.scene) === 3 ? "bars" : void 0 })
					})
				]
			}, n.id))
		]
	});
}
// src/editor/Preview.tsx
var RATIO = {
	"16:9": "16/9",
	"9:16": "9/16",
	"1:1": "1/1",
	"4:5": "4/5"
};
/**
* The preview slot. With a `previewUrl` it mounts `<hyperframes-player>` (spec 03
* serves the files and loads the player); without one it shows the stand-in
* still. Comment pins a note where you click; Draw circles an area by dragging.
*/
function Preview({ ratio, previewUrl, time, length, playing, notes, noteScene, tool, onTool, onPlay, onStep, onSeek, onPin }) {
	const frame = useRef(null);
	const [start, setStart] = useState(null);
	const [box, setBox] = useState(null);
	const at = (e) => {
		const r = frame.current.getBoundingClientRect();
		return {
			x: (e.clientX - r.left) / r.width * 100,
			y: (e.clientY - r.top) / r.height * 100
		};
	};
	const down = (e) => {
		if (tool === "comment") onPin(at(e));
		if (tool === "draw") setStart(at(e));
	};
	const move = (e) => {
		if (tool !== "draw" || !start) return;
		const p = at(e);
		setBox({
			x: Math.min(start.x, p.x),
			y: Math.min(start.y, p.y),
			w: Math.abs(p.x - start.x),
			h: Math.abs(p.y - start.y)
		});
	};
	const up = () => {
		if (tool === "draw" && start && box && box.w > 2 && box.h > 2) onPin({
			x: box.x + box.w,
			y: box.y,
			drawing: box
		});
		setStart(null);
		setBox(null);
	};
	const p = length ? time / length * 100 : 0;
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "preview",
		"aria-label": "Preview",
		children: [/* @__PURE__ */ jsx("div", {
			className: "stage",
			children: /* @__PURE__ */ jsxs("div", {
				ref: frame,
				className: `frame${tool !== "none" ? " commenting" : ""}`,
				style: {
					aspectRatio: RATIO[ratio],
					maxWidth: ratio === "16:9" ? 720 : ratio === "4:5" || ratio === "1:1" ? 380 : 260
				},
				onMouseDown: down,
				onMouseMove: move,
				onMouseUp: up,
				onMouseLeave: up,
				children: [
					previewUrl ? createElement("hyperframes-player", {
						src: previewUrl,
						controls: void 0
					}) : /* @__PURE__ */ jsx(SampleComposition, {}),
					/* @__PURE__ */ jsx("div", {
						className: "safe",
						"aria-hidden": "true"
					}),
					notes.map((n, i) => n.scene !== noteScene ? null : /* @__PURE__ */ jsxs("span", {
						style: { display: "contents" },
						children: [n.drawing && /* @__PURE__ */ jsx("div", {
							className: "ring",
							style: {
								left: `${n.drawing.x}%`,
								top: `${n.drawing.y}%`,
								width: `${n.drawing.w}%`,
								height: `${n.drawing.h}%`
							}
						}), /* @__PURE__ */ jsx("div", {
							className: "pin",
							style: {
								left: `${n.x}%`,
								top: `${n.y}%`
							},
							"aria-hidden": "true",
							children: i + 1
						})]
					}, n.id)),
					box && /* @__PURE__ */ jsx("div", {
						className: "ring",
						style: {
							left: `${box.x}%`,
							top: `${box.y}%`,
							width: `${box.w}%`,
							height: `${box.h}%`
						}
					})
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "transport",
			children: [
				/* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "back",
					"aria-label": "Previous frame",
					onClick: () => onStep(-1)
				}),
				/* @__PURE__ */ jsx(Button, {
					kind: "primary",
					icon: playing ? "pause" : "play",
					"aria-label": playing ? "Pause" : "Play",
					onClick: onPlay
				}),
				/* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "fwd",
					"aria-label": "Next frame",
					onClick: () => onStep(1)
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
					tabIndex: 0,
					"aria-label": "Seek",
					"aria-valuemin": 0,
					"aria-valuemax": Math.round(length),
					"aria-valuenow": Math.round(time),
					"aria-valuetext": timecode(time),
					onClick: (e) => {
						const r = e.currentTarget.getBoundingClientRect();
						onSeek((e.clientX - r.left) / r.width * length);
					},
					onKeyDown: (e) => {
						if (e.key === "ArrowRight") onSeek(Math.min(length, time + 1));
						if (e.key === "ArrowLeft") onSeek(Math.max(0, time - 1));
					},
					children: /* @__PURE__ */ jsx("i", { style: { width: `${p}%` } })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "tools",
					children: [/* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						icon: "pin",
						"aria-pressed": tool === "comment",
						onClick: () => onTool(tool === "comment" ? "none" : "comment"),
						children: /* @__PURE__ */ jsx("span", { children: "Comment" })
					}), /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						icon: "pen",
						"aria-pressed": tool === "draw",
						onClick: () => onTool(tool === "draw" ? "none" : "draw"),
						children: /* @__PURE__ */ jsx("span", { children: "Draw" })
					})]
				})
			]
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
var Q = {
	draft: "draft",
	standard: "standard",
	high: "high"
};
var jobTitle = (j) => `${FMT[j.format]} · ${Q[j.quality]} · ${j.fps} fps`;
/** The render queue: the running job, finished reports, and the next render's options. */
function RenderQueue({ jobs, options, onOptions, onCancel, onShowFolder }) {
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
					onShowFolder && /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: onShowFolder,
						children: "Show in folder"
					})
				]
			}),
			jobs.map((j) => /* @__PURE__ */ jsxs("div", {
				className: "job",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "top",
						children: [
							/* @__PURE__ */ jsx("b", { children: jobTitle(j) }),
							/* @__PURE__ */ jsx("span", { className: "grow" }),
							j.state === "running" || j.state === "queued" ? /* @__PURE__ */ jsxs(Fragment, { children: [j.frames ? /* @__PURE__ */ jsxs("span", {
								className: "mono muted",
								style: { fontSize: 12 },
								children: [
									"frame ",
									j.frame ?? 0,
									" of ",
									j.frames
								]
							}) : /* @__PURE__ */ jsx("span", {
								className: "muted small",
								children: "Queued"
							}), /* @__PURE__ */ jsx(Button, {
								kind: "quiet",
								"aria-label": `Cancel ${jobTitle(j)}`,
								onClick: () => onCancel(j.id),
								children: "Cancel"
							})] }) : /* @__PURE__ */ jsx("span", {
								className: "faint",
								style: { fontSize: 12 },
								children: j.state === "done" ? j.when : j.state === "failed" ? "Failed" : "Cancelled"
							})
						]
					}),
					j.state === "running" && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Progress, {
						value: j.progress,
						label: `${jobTitle(j)} progress`,
						style: { marginTop: 12 }
					}), j.message && /* @__PURE__ */ jsx("div", {
						className: "muted",
						style: {
							fontSize: "var(--t-micro)",
							marginTop: 6
						},
						children: j.message
					})] }),
					j.state === "failed" && j.message && /* @__PURE__ */ jsx("p", {
						className: "status-line",
						"data-tone": "problem",
						children: j.message
					}),
					j.report && /* @__PURE__ */ jsxs("div", {
						className: "rep",
						children: [
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: "Length" }), /* @__PURE__ */ jsx("b", {
								className: "mono",
								children: j.report.length
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: "Size" }), /* @__PURE__ */ jsx("b", {
								className: "mono",
								children: j.report.size
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: "Checks" }), /* @__PURE__ */ jsx("b", { children: j.report.checks })] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", { children: "Frozen" }), /* @__PURE__ */ jsx("b", { children: j.report.frozen })] })
						]
					})
				]
			}, j.id)),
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
			})
		]
	});
}
// src/editor/Scenes.tsx
/**
* The storyboard rail. Cards drag to reorder (Alt + arrow keys do the same).
* A card the agent is still building shows its step and the pixel build fill,
* which is the editor's one moving pattern.
*/
function Scenes({ scenes, total, selected, onSelect, onMove }) {
	const [drag, setDrag] = useState(null);
	const [over, setOver] = useState(null);
	return /* @__PURE__ */ jsxs(Panel, {
		as: "aside",
		className: "scenes",
		"aria-label": "Scenes",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "row",
			style: { padding: "2px 4px 4px" },
			children: [
				/* @__PURE__ */ jsx("span", {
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
		}), /* @__PURE__ */ jsx("ol", { children: scenes.map((s, i) => {
			const cls = [
				"scene",
				s.id === selected ? "sel" : "",
				s.state === "building" ? "building" : "",
				over === i && drag !== i ? "drag-over" : ""
			].filter(Boolean).join(" ");
			return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				className: cls,
				draggable: true,
				"aria-pressed": s.id === selected,
				"aria-label": `Scene ${i + 1}: ${s.text}`,
				onClick: () => onSelect(s.id),
				onKeyDown: (e) => {
					if (!e.altKey) return;
					if (e.key === "ArrowUp" && i > 0) {
						e.preventDefault();
						onMove(i, i - 1);
					}
					if (e.key === "ArrowDown" && i < scenes.length - 1) {
						e.preventDefault();
						onMove(i, i + 1);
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
					if (drag !== null && drag !== i) onMove(drag, i);
					setDrag(null);
					setOver(null);
				},
				onDragEnd: () => {
					setDrag(null);
					setOver(null);
				},
				children: [s.state === "waiting" ? /* @__PURE__ */ jsx("div", { className: "still wait" }) : /* @__PURE__ */ jsxs("div", {
					className: "still",
					children: [/* @__PURE__ */ jsx(SceneArt, { scene: s }), s.state === "building" && /* @__PURE__ */ jsx(Px, {
						mode: "build",
						anim: true
					})]
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
					className: "s-t",
					children: [
						i + 1,
						". ",
						s.text
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "s-m",
					children: s.state === "building" ? s.step ?? "Building" : s.state === "waiting" ? /* @__PURE__ */ jsxs("span", {
						className: "faint",
						children: [clock(s.length), " · Waiting"]
					}) : clock(s.length)
				})] })]
			}) }, s.id);
		}) })]
	});
}
// src/editor/Timeline.tsx
/**
* One lane per element, read from `data-start` / `data-duration` (spec 03).
* Cut marks, a beat grid on the music lane, the narration waveform and the
* playhead. Hand edits go to `POST projects/{id}/timeline`; Split is the one
* wired here.
*/
function Timeline({ project, time, selectedClip, onSeek, onSelectClip, onSplit }) {
	const L = project.length || 1;
	const pct = (s) => `${(s / L * 100).toFixed(3)}%`;
	const ticks = useMemo(() => {
		const step = L <= 60 ? 6 : L <= 180 ? 15 : 30;
		return Array.from({ length: Math.floor(L / step) + 1 }, (_, i) => i * step);
	}, [L]);
	const wave = useMemo(() => Array.from({ length: 120 }, (_, i) => Math.abs(Math.sin(i * .7) * Math.cos(i * .23)) * .8 + .15), []);
	const seek = (e) => {
		if (e.target.closest(".clip")) return;
		const r = e.currentTarget.getBoundingClientRect();
		onSeek((e.clientX - r.left) / r.width * L);
	};
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "tl",
		"aria-label": "Timeline",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "tl-head",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "label",
					children: "Timeline"
				}),
				/* @__PURE__ */ jsx("span", { className: "grow" }),
				/* @__PURE__ */ jsx(Button, {
					kind: "quiet",
					icon: "cut",
					onClick: onSplit,
					children: "Split"
				}),
				project.bpm && /* @__PURE__ */ jsxs("span", {
					className: "faint micro",
					children: [
						"Music ",
						project.bpm,
						" BPM"
					]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "tl-body",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "tl-names",
				children: [/* @__PURE__ */ jsx("div", { className: "rul" }), project.tracks.map((t) => /* @__PURE__ */ jsx("div", { children: t.name }, t.name))]
			}), /* @__PURE__ */ jsxs("div", {
				className: "tl-lanes",
				onClick: seek,
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "ruler",
						"aria-hidden": "true",
						children: ticks.map((t) => /* @__PURE__ */ jsx("span", {
							style: { left: pct(t) },
							children: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`
						}, t))
					}),
					project.tracks.map((t) => /* @__PURE__ */ jsxs("div", {
						className: "lane",
						role: "group",
						"aria-label": t.name,
						children: [t.kind === "music" && project.bpm && /* @__PURE__ */ jsx("div", {
							className: "beats",
							style: { backgroundSize: `calc(100% / ${Math.max(1, Math.round(L * project.bpm / 60 / 2))}) 100%` }
						}), t.clips.map((c) => t.kind === "wave" ? /* @__PURE__ */ jsx("div", {
							className: "clip c-b",
							style: {
								left: pct(c.start),
								width: `calc(${pct(c.end - c.start)} - 3px)`,
								padding: 0
							},
							"aria-label": c.label,
							children: /* @__PURE__ */ jsx("div", {
								className: "wave",
								children: wave.map((v, i) => /* @__PURE__ */ jsx("i", { style: { height: `${(v * 100).toFixed(0)}%` } }, i))
							})
						}, c.id) : /* @__PURE__ */ jsx("button", {
							type: "button",
							className: `clip c-${c.tone}${c.id === selectedClip ? " sel" : ""}`,
							style: {
								left: pct(c.start),
								width: `calc(${pct(c.end - c.start)} - 3px)`
							},
							"aria-pressed": c.id === selectedClip,
							onClick: () => onSelectClip(c.id, c.scene),
							children: c.label
						}, c.id))]
					}, t.name)),
					project.cuts.map((c) => /* @__PURE__ */ jsx("div", {
						className: "cut",
						style: { left: pct(c) }
					}, c)),
					/* @__PURE__ */ jsx("div", {
						className: "playhead",
						style: { left: pct(Math.min(time, L)) }
					})
				]
			})]
		})]
	});
}
// src/editor/Editor.tsx
var FPS = 30;
/**
* The editor shell (spec 03): top bar, preview, scenes, inspector, timeline,
* notes tray and render queue. Reads `GET projects/{id}`; writes go to the
* spec 03 routes, or stay local while those routes are not there yet.
*/
function Editor({ id, onBack }) {
	const [project, setProject] = useState(null);
	const [demo, setDemo] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [selected, setSelected] = useState("");
	const [clip, setClip] = useState("");
	const [time, setTime] = useState(14.2);
	const [playing, setPlaying] = useState(false);
	const [tool, setTool] = useState("none");
	const [opts, setOpts] = useState({
		format: "mp4",
		quality: "standard",
		fps: "30"
	});
	const openChat = useOpenProjectChat();
	useEffect(() => {
		let alive = true;
		projects.get(id).then((a) => {
			if (!alive) return;
			setProject(a.data);
			setDemo(a.demo);
			setTime(a.demo ? 14.2 : 0);
			const sel = a.data.scenes.find((s) => s.id === "s3") ?? a.data.scenes[0];
			setSelected(sel?.id ?? "");
			setClip(a.data.tracks[0]?.clips.find((c) => c.scene === sel?.id)?.id ?? "");
		}, (e) => alive && setError(e.message));
		return () => {
			alive = false;
		};
	}, [id]);
	const raf = useRef(0);
	useEffect(() => {
		if (!playing || !project) return;
		let last = performance.now();
		const tick = (now) => {
			setTime((t) => {
				const next = t + (now - last) / 1e3;
				return next >= project.length ? 0 : next;
			});
			last = now;
			raf.current = requestAnimationFrame(tick);
		};
		raf.current = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf.current);
	}, [playing, project]);
	const patch = useCallback((f) => setProject((p) => p ? f(p) : p), []);
	const fail = (e) => setError(e.message);
	if (error && !project) return /* @__PURE__ */ jsx(StatusLine, {
		text: `This project could not be opened. ${error}`,
		problem: true
	});
	if (!project) return null;
	const index = Math.max(0, project.scenes.findIndex((s) => s.id === selected));
	const scene = project.scenes[index];
	const sceneAt = (t) => project.tracks[0]?.clips.find((c) => t >= c.start && t < c.end)?.scene ?? scene?.id ?? "";
	const addNote = (spot) => {
		const n = {
			id: `n${Date.now().toString(36)}`,
			text: "",
			at: time,
			scene: sceneAt(time),
			...spot
		};
		patch((p) => ({
			...p,
			notes: [...p.notes, n]
		}));
		setTool("none");
		setPlaying(false);
	};
	const sendNotes = async () => {
		const open = project.notes.filter((n) => n.text);
		try {
			await editor.notes(demo, project.id, {
				send: open.map((n) => n.id),
				notes: open
			});
			openChat(project.slotKey, notesMessage(project.title, open, project.scenes));
		} catch (e) {
			fail(e);
		}
	};
	const render = async () => {
		const body = {
			format: opts.format,
			quality: opts.quality,
			fps: Number(opts.fps)
		};
		try {
			await editor.render(demo, project.id, body);
			if (demo) patch((p) => ({
				...p,
				renders: [{
					id: `r${Date.now()}`,
					...body,
					fps: body.fps,
					state: "queued",
					progress: 0,
					message: ""
				}, ...p.renders]
			}));
		} catch (e) {
			fail(e);
		}
	};
	const ratio = async (r) => {
		patch((p) => ({
			...p,
			ratio: r
		}));
		await editor.variables(demo, project.id, { ratio: r }).catch(fail);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "ed",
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
						className: "title",
						children: project.title
					}),
					/* @__PURE__ */ jsx(Segmented, {
						label: "Aspect ratio",
						value: project.ratio,
						onChange: ratio,
						options: [
							"16:9",
							"9:16",
							"1:1",
							"4:5"
						].map((r) => ({
							value: r,
							label: r
						}))
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "chip",
						children: [/* @__PURE__ */ jsx("i", { style: { background: project.style.swatch } }), project.style.name]
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					demo && !isHarness() ? /* @__PURE__ */ jsx("span", {
						className: "faint small hide-n",
						children: "Sample project"
					}) : /* @__PURE__ */ jsx("span", {
						className: "faint small hide-n",
						children: project.saved ? "Saved" : "Saving"
					}),
					/* @__PURE__ */ jsx(Button, {
						icon: "chat",
						onClick: () => openChat(project.slotKey),
						children: "Open chat"
					}),
					/* @__PURE__ */ jsx(Button, {
						kind: "primary",
						onClick: render,
						children: "Render"
					})
				]
			}),
			(error || notice) && /* @__PURE__ */ jsx("div", {
				style: { gridColumn: "1 / -1" },
				children: /* @__PURE__ */ jsx(StatusLine, {
					text: error || notice,
					problem: !!error
				})
			}),
			/* @__PURE__ */ jsx(Scenes, {
				scenes: project.scenes,
				total: project.length,
				selected,
				onSelect: (sid) => {
					setSelected(sid);
					setClip(project.tracks[0]?.clips.find((c) => c.scene === sid)?.id ?? "");
				},
				onMove: (from, to) => {
					patch((p) => {
						const scenes = [...p.scenes];
						const [s] = scenes.splice(from, 1);
						scenes.splice(to, 0, s);
						return {
							...p,
							scenes
						};
					});
					editor.timeline(demo, project.id, {
						op: "reorder",
						from,
						to
					}).catch(fail);
				}
			}),
			/* @__PURE__ */ jsx(Preview, {
				ratio: project.ratio,
				previewUrl: project.previewUrl,
				time,
				length: project.length,
				playing,
				notes: project.notes,
				noteScene: sceneAt(time),
				tool,
				onTool: setTool,
				onPlay: () => setPlaying((p) => !p),
				onStep: (d) => {
					setPlaying(false);
					setTime((t) => Math.min(project.length, Math.max(0, t + d / FPS)));
				},
				onSeek: setTime,
				onPin: addNote
			}),
			/* @__PURE__ */ jsx(Inspector, {
				project,
				scene,
				index,
				onText: (text) => patch((p) => ({
					...p,
					element: p.element ? {
						...p.element,
						text
					} : p.element
				})),
				onVariable: (name, value) => {
					patch((p) => ({
						...p,
						variables: p.variables.map((v) => v.name === name ? {
							...v,
							value
						} : v)
					}));
					editor.variables(demo, project.id, { [name]: value }).catch(fail);
				}
			}),
			/* @__PURE__ */ jsx(Timeline, {
				project,
				time,
				selectedClip: clip,
				onSeek: setTime,
				onSelectClip: (cid, sid) => {
					setClip(cid);
					if (sid) setSelected(sid);
				},
				onSplit: () => {
					if (!clip) return;
					editor.timeline(demo, project.id, {
						op: "split",
						clip,
						at: time
					}).catch(fail);
					if (demo) setNotice("Split runs once the timeline route is ready.");
				}
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "drawer",
				children: [/* @__PURE__ */ jsx(Notes, {
					notes: project.notes,
					scenes: project.scenes,
					onText: (nid, text) => patch((p) => ({
						...p,
						notes: p.notes.map((n) => n.id === nid ? {
							...n,
							text
						} : n)
					})),
					onSend: sendNotes
				}), /* @__PURE__ */ jsx(RenderQueue, {
					jobs: project.renders,
					options: opts,
					onOptions: setOpts,
					onShowFolder: () => setNotice("Show in folder arrives with the render route."),
					onCancel: (jid) => {
						patch((p) => ({
							...p,
							renders: p.renders.map((r) => r.id === jid ? {
								...r,
								state: "cancelled"
							} : r)
						}));
						editor.cancelRender(demo, project.id, jid).catch(fail);
					}
				})]
			})
		]
	});
}
// src/pages/Setup.tsx
/** What each row is for, when the backend's message has nothing better to say. */
var ABOUT = {
	engine: "HyperFrames, kept in the app's own folder.",
	ffmpeg: "Static FFmpeg and ffprobe for this computer. Checked by SHA-256 before use.",
	browser: "Chrome or Chromium for rendering. Installs a headless shell if none is found.",
	node: "Node 22 or newer, which runs the video engine.",
	voice: "Using local voices. Connect ElevenLabs in Settings.",
	"local-voices": "Kokoro voice model, for narration without ElevenLabs.",
	captions: "Whisper model for word timings on your own audio."
};
var ACTION_LABEL = {
	install: "Install",
	retry: "Retry",
	cancel: "Cancel",
	"use-system": "Use system FFmpeg"
};
function Row({ row, busy, onAction, onSettings }) {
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
						kind: "quiet",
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
	const main = s.rows.filter((r) => !r.optional);
	const extra = s.rows.filter((r) => r.optional);
	return /* @__PURE__ */ jsxs(Panel, {
		as: "section",
		className: "setup",
		"aria-labelledby": "mc-setup-title",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "setup-head",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "h1",
						id: "mc-setup-title",
						children: "Set up Motioncut"
					}),
					/* @__PURE__ */ jsx("span", { className: "grow" }),
					s.ready ? /* @__PURE__ */ jsx(Button, {
						kind: "quiet",
						onClick: () => setOpen(false),
						children: "Hide"
					}) : /* @__PURE__ */ jsx("span", {
						className: "muted small",
						children: "Nothing installs until you click."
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
			main.map((r) => /* @__PURE__ */ jsx(Row, {
				row: r,
				busy,
				onAction,
				onSettings
			}, r.id)),
			extra.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "setup-sub",
				children: /* @__PURE__ */ jsx("span", {
					className: "label",
					children: "Optional"
				})
			}),
			extra.map((r) => /* @__PURE__ */ jsx(Row, {
				row: r,
				busy,
				onAction,
				onSettings
			}, r.id))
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
	return /* @__PURE__ */ jsx("div", {
		className: "ratio-frame",
		style: {
			aspectRatio: `${w}/${h}`,
			fontSize: w >= h ? 11 : 9
		},
		children: p.poster ? /* @__PURE__ */ jsx("img", {
			src: p.poster,
			alt: "",
			style: {
				width: "100%",
				height: "100%",
				objectFit: "cover"
			}
		}) : /* @__PURE__ */ jsx(Art, { art: p.art })
	});
}
function StyleTile({ s }) {
	return /* @__PURE__ */ jsxs("article", {
		className: "style",
		tabIndex: 0,
		"aria-label": `${s.name}, ${s.builtIn ? "built-in" : "learned"} style`,
		children: [/* @__PURE__ */ jsx("div", {
			className: "sample",
			children: s.sample ? /* @__PURE__ */ jsx("video", {
				src: s.sample,
				muted: true,
				loop: true,
				playsInline: true,
				preload: "metadata",
				style: {
					width: "100%",
					height: "100%",
					objectFit: "cover"
				},
				onMouseEnter: (e) => void e.currentTarget.play().catch(() => void 0),
				onMouseLeave: (e) => e.currentTarget.pause()
			}) : /* @__PURE__ */ jsx(StyleArt, { art: s.art })
		}), /* @__PURE__ */ jsxs("div", {
			className: "n",
			children: [s.name, /* @__PURE__ */ jsx("small", { children: s.builtIn ? "Built-in" : "Learned" })]
		})]
	});
}
function Home({ onOpen, onSettings }) {
	const [list, setList] = useState(null);
	const [styleList, setStyleList] = useState([]);
	const [demo, setDemo] = useState(false);
	const [error, setError] = useState("");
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
		return () => {
			alive = false;
		};
	}, []);
	const go = (mode, title) => {
		start(mode, title).catch((e) => setError(e.message));
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SetupCard, { onSettings }),
		/* @__PURE__ */ jsxs("div", {
			className: "hero",
			children: [/* @__PURE__ */ jsx(Px, {
				mode: "hero",
				anim: true
			}), /* @__PURE__ */ jsxs("div", {
				className: "hero-txt",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "hero-t",
					children: "Start a video"
				}), /* @__PURE__ */ jsx("p", {
					className: "hero-d",
					children: "Describe it in chat. Watch it build here."
				})]
			})]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "start",
			children: STARTS.map((s) => /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => go(s.mode, s.k),
				children: [/* @__PURE__ */ jsx("span", {
					className: "ic",
					children: /* @__PURE__ */ jsx(Icon, { name: s.icon })
				}), /* @__PURE__ */ jsxs("span", {
					className: "txt",
					children: [/* @__PURE__ */ jsx("span", {
						className: "k",
						children: s.k
					}), /* @__PURE__ */ jsx("span", {
						className: "d",
						children: s.d
					})]
				})]
			}, s.mode))
		}),
		/* @__PURE__ */ jsx(StatusLine, {
			text: error,
			problem: true
		}),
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
				text: "Start with Guided. Your first project shows up here.",
				action: /* @__PURE__ */ jsx(Button, {
					kind: "primary",
					icon: "route",
					onClick: () => go("guided", "Guided"),
					children: "Start with Guided"
				})
			})
		}) : /* @__PURE__ */ jsx("div", {
			className: "grid-proj",
			children: list.map((p) => /* @__PURE__ */ jsx(Card, {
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
					children: "Hover to play"
				}),
				/* @__PURE__ */ jsx(Button, {
					icon: "plus",
					onClick: () => go("style", "New style"),
					children: "New style"
				})
			]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "grid-style",
			children: styleList.map((s) => /* @__PURE__ */ jsx(StyleTile, { s }, s.id))
		})
	] });
}
// src/theme/app.css?inline
var app_default = "/* Motioncut's own CSS, direction D2 · Native+. Every rule is scoped under .mc so\n   nothing leaks into the host page. Colours come only from the variables that\n   tokens.ts writes. Upright sans type only, and no blur shadows. */\n\n@font-face {\n  font-family: 'Urbanist';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('data:font/woff2;base64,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') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n\n.mc, .mc * { box-sizing: border-box; }\n.mc {\n  background: var(--page); color: var(--ink);\n  font-family: var(--font); font-size: var(--t-body); font-weight: var(--w-body);\n  line-height: 1.45; -webkit-font-smoothing: antialiased;\n  font-variant-numeric: tabular-nums; letter-spacing: -.003em;\n  min-height: 100%; flex: 1;\n}\n.mc button { font: inherit; color: inherit; cursor: pointer; }\n.mc button:disabled { cursor: default; opacity: .55; }\n.mc :focus-visible { outline: none; box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--ring); border-radius: var(--r-sm); }\n.mc svg.i { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex: none; }\n.mc .mono { font-family: var(--font-mono); font-size: .92em; font-variant-numeric: tabular-nums slashed-zero; }\n.mc .muted { color: var(--ink-2); }\n.mc .faint { color: var(--ink-3); }\n.mc .row { display: flex; align-items: center; gap: 10px; }\n.mc .grow { flex: 1; min-width: 0; }\n.mc .trunc { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.mc .small { font-size: var(--t-small); }\n.mc .micro { font-size: var(--t-micro); }\n.mc .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }\n\n/* ---------- page ---------- */\n.mc .page { padding: 24px 28px 56px; min-width: 0; max-width: 1400px; }\n.mc .page-head { display: flex; align-items: flex-end; gap: 14px; margin-bottom: var(--gap); }\n.mc .brand { width: 36px; height: 36px; border-radius: 9px; flex: none; display: block; align-self: center; }\n.mc .page-head h1 { font-family: var(--font-display); font-weight: var(--w-display); font-size: var(--t-display); line-height: 1; letter-spacing: -.025em; margin: 0; }\n.mc .page-head p { margin: 8px 0 0; color: var(--ink-2); font-size: var(--t-small); }\n.mc .crumb { display: inline-flex; align-items: center; gap: 4px; }\n\n/* ---------- atoms ---------- */\n.mc .panel { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); }\n.mc .h2 { font-family: var(--font-display); font-weight: var(--w-head); font-size: var(--t-h2); margin: 0; letter-spacing: -.015em; }\n.mc .h1 { font-family: var(--font-display); font-weight: var(--w-head); font-size: var(--t-h1); margin: 0; letter-spacing: -.015em; }\n.mc .label { font-size: var(--t-micro); font-weight: 600; color: var(--ink-3); letter-spacing: .1px; }\n\n.mc .btn { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); background: var(--surface); padding: 7px 13px; border-radius: var(--r-sm); font-weight: 600; font-size: var(--t-small); white-space: nowrap; box-shadow: inset 0 1px 0 var(--hi); transition: background var(--dur) ease, border-color var(--dur) ease, transform var(--dur) ease; }\n.mc .btn:hover:not(:disabled) { border-color: var(--line-strong); background: var(--sunk); }\n.mc .btn:active:not(:disabled) { transform: translateY(.5px); }\n.mc .btn.primary { background: var(--accent); color: var(--accent-ink); border-color: transparent; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 1px 0 var(--primary-drop); }\n.mc .btn.primary:hover:not(:disabled) { background: var(--accent-hover); }\n.mc .btn.ghost { border-color: transparent; background: transparent; color: var(--ink-2); box-shadow: none; }\n.mc .btn.ghost:hover:not(:disabled) { background: var(--sunk); color: var(--ink); }\n.mc .btn.icon { padding: 7px; }\n\n.mc .seg-ui { display: inline-flex; background: var(--sunk); border-radius: var(--r-sm); padding: 3px; gap: 2px; box-shadow: inset 0 0 0 1px var(--line); }\n.mc .seg-ui button { border: 0; background: transparent; padding: 4px 9px; border-radius: calc(var(--r-sm) - 3px); font-size: var(--t-micro); font-weight: 700; color: var(--ink-2); transition: color var(--dur) ease, background var(--dur) ease; }\n.mc .seg-ui button[aria-pressed=true], .mc .seg-ui button[aria-checked=true] { background: var(--surface); color: var(--ink); box-shadow: 0 0 0 1px var(--line-strong), inset 0 1px 0 var(--hi); }\n\n.mc .tabs { display: flex; gap: 14px; border-bottom: 1px solid var(--line-strong); }\n.mc .tabs button { border: 0; background: transparent; padding: 0 0 8px; font-weight: 700; font-size: var(--t-small); color: var(--ink-3); margin-bottom: -1px; border-radius: 0; transition: color var(--dur) ease; }\n.mc .tabs button[aria-selected=true] { color: var(--ink); background: linear-gradient(90deg, var(--accent) 3px, transparent 3px) left bottom / 5px 2px repeat-x; }\n\n.mc .field { border: 1px solid var(--line-strong); border-radius: var(--r-sm); padding: 8px 10px; font-size: var(--t-small); background: var(--surface); color: var(--ink); width: 100%; font-family: inherit; }\n.mc textarea.field { resize: vertical; min-height: 56px; line-height: 1.45; }\n.mc select.field { appearance: none; background-image: none; }\n.mc .select-wrap { position: relative; }\n.mc .select-wrap svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--ink-2); }\n.mc .pass { display: flex; gap: 6px; }\n.mc .slider { width: 100%; accent-color: var(--accent); }\n\n.mc .status-line { font-size: var(--t-small); color: var(--ink-2); margin: 0; }\n.mc .status-line[data-tone=problem] { color: var(--ink); font-weight: 600; }\n\n.mc .bar { height: 4px; border-radius: 4px; background: var(--sunk); overflow: hidden; }\n.mc .bar > i { display: block; height: 100%; background: var(--accent); border-radius: inherit; transform-origin: left; }\n\n/* ---------- dither canvases ---------- */\n.mc canvas.px { display: block; width: 100%; image-rendering: pixelated; }\n.mc .px-prog { height: 8px; grid-column: 1 / -1; }\n\n/* ---------- setup card ---------- */\n.mc .setup { max-width: 780px; padding: 6px 0; margin-bottom: 20px; }\n.mc .setup-head { display: flex; align-items: center; gap: 12px; padding: 14px var(--pad) 10px; }\n.mc .setup-row { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; padding: 14px var(--pad); border-top: 1px solid var(--line); }\n.mc .setup-row .name { font-weight: 700; }\n.mc .setup-row .desc { color: var(--ink-2); font-size: var(--t-small); grid-column: 1; }\n.mc .setup-row .act { grid-row: 1 / span 2; grid-column: 2; align-self: center; display: flex; align-items: center; gap: 12px; }\n.mc .setup-row .size { font-size: var(--t-small); color: var(--ink-3); font-variant-numeric: tabular-nums; }\n.mc .setup-row .done { font-size: var(--t-small); color: var(--ink-2); font-weight: 600; }\n.mc .setup-row .prog { grid-column: 1 / -1; margin-top: 8px; display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; align-items: center; font-size: var(--t-micro); color: var(--ink-2); }\n.mc .setup-sub { padding: 16px var(--pad) 4px; border-top: 1px solid var(--line); }\n.mc .setup-row.opt .name { font-weight: 600; }\n.mc .setup-note { padding: 0 var(--pad) 12px; }\n.mc .ready { display: flex; align-items: center; gap: 12px; padding: 12px var(--pad); max-width: 780px; margin-bottom: 20px; position: relative; overflow: hidden; }\n.mc .ready > *:not(canvas) { position: relative; }\n.mc .ready .t { font-weight: 700; }\n.mc .ready .sep { color: var(--ink-3); }\n.mc .px-ready { position: absolute; right: 0; top: 0; bottom: 0; width: 40%; height: 100%; opacity: var(--ready-opacity); }\n\n/* ---------- home ---------- */\n.mc .hero { position: relative; height: 176px; border-radius: var(--r-lg); overflow: hidden; margin-bottom: var(--gap); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }\n.mc .px-hero { position: absolute; inset: 0; height: 100%; }\n.mc .hero-txt { position: absolute; left: 22px; bottom: 18px; color: #fff; }\n.mc .hero-t { font: 800 22px/1.1 var(--font-display); letter-spacing: -.015em; margin: 0; }\n.mc .hero-d { font-size: 13px; opacity: .82; margin: 4px 0 0; }\n\n.mc .start { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap); margin-bottom: 36px; }\n.mc .start button { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; border: 1px solid var(--line); background: var(--surface); border-radius: var(--r-lg); padding: var(--pad); min-height: 132px; box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); transition: transform var(--dur) ease, border-color var(--dur) ease, background var(--dur) ease; }\n.mc .start button:hover { transform: translateY(-1px); border-color: var(--line-strong); }\n.mc .start .txt { display: flex; flex-direction: column; gap: 4px; margin-top: auto; }\n.mc .start .k { font-family: var(--font-display); font-weight: var(--w-head); font-size: calc(var(--t-h2) + 4px); letter-spacing: -.015em; }\n.mc .start .d { color: var(--ink-2); font-size: var(--t-small); max-width: 30ch; }\n.mc .start .ic { width: 34px; height: 34px; border-radius: var(--r-sm); display: grid; place-items: center; background: var(--sunk); color: var(--ink-2); }\n.mc .start button:first-child { border-color: color-mix(in srgb, var(--accent) 35%, var(--line)); }\n.mc .start button:first-child .ic { background: var(--lilac); color: var(--lilac-ink); }\n\n.mc .sec-head { display: flex; align-items: baseline; gap: 12px; margin: 0 0 12px; }\n.mc .sec-head .h2 { font-size: calc(var(--t-h2) + 2px); }\n.mc .sec-head .btn { margin-left: auto; }\n.mc .grid-proj { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: var(--gap); margin-bottom: 34px; }\n.mc .proj { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); overflow: hidden; box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); text-align: left; padding: 0; display: block; width: 100%; transition: transform var(--dur) ease, border-color var(--dur) ease; }\n.mc button.proj:hover { transform: translateY(-1px); border-color: var(--line-strong); }\n.mc .poster { aspect-ratio: 16/10; position: relative; overflow: hidden; display: grid; place-items: center; background: var(--sunk); }\n.mc .poster .ratio-frame { position: relative; height: 78%; border-radius: 4px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,.12); }\n.mc .proj .meta { padding: 12px 14px 14px; }\n.mc .proj .t { font-weight: 700; margin-bottom: 3px; }\n.mc .proj .m { color: var(--ink-2); font-size: var(--t-micro); display: flex; gap: 8px; flex-wrap: wrap; }\n.mc .proj .m span + span::before { content: \"·\"; margin-right: 8px; color: var(--ink-3); }\n.mc .proj .r { color: var(--ink-3); font-size: var(--t-micro); margin-top: 4px; }\n\n.mc .grid-style { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: var(--gap); }\n.mc .style { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-md); overflow: hidden; box-shadow: inset 0 1px 0 var(--hi), 0 1px 0 var(--hair); transition: transform var(--dur) ease, border-color var(--dur) ease; }\n.mc .style:hover { transform: translateY(-1px); border-color: var(--line-strong); }\n.mc .style .sample { aspect-ratio: 16/9; position: relative; overflow: hidden; font-size: 12px; }\n.mc .style .n { padding: 9px 12px 11px; font-weight: 700; font-size: var(--t-small); display: flex; gap: 6px; align-items: baseline; }\n.mc .style .n small { white-space: nowrap; font-weight: 500; color: var(--ink-3); margin-left: auto; font-size: var(--t-micro); }\n\n.mc .empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 28px 24px; gap: 6px; }\n.mc .empty p { margin: 0 0 10px; color: var(--ink-2); font-size: var(--t-small); max-width: 28ch; }\n.mc canvas.px-mark { width: 72px; height: 52px; margin-bottom: 10px; }\n.mc .states { display: grid; grid-template-columns: minmax(260px, 1fr) 2fr; gap: var(--gap); align-items: start; margin-bottom: 34px; }\n.mc .skel-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gap); margin-bottom: 34px; }\n.mc .px-skel { position: absolute; inset: 0; height: 100%; }\n.mc .skel .meta { display: flex; flex-direction: column; gap: 7px; padding-top: 14px; }\n.mc .sk { display: block; height: 9px; border-radius: 3px; background: var(--sunk); }\n.mc .sk:first-child { height: 11px; }\n\n/* sample and poster art (fake video stills; colours belong to the video) */\n.mc .art { position: absolute; inset: 0; }\n.mc .art .bars { position: absolute; left: 12%; right: 12%; bottom: 16%; top: 34%; display: flex; align-items: flex-end; gap: 7%; }\n.mc .art .bars i { flex: 1; border-radius: 2px 2px 0 0; }\n.mc .art .big { position: absolute; left: 10%; top: 24%; font: 900 2.1em/1 var(--font-display); letter-spacing: -1px; }\n.mc .art .ttl { position: absolute; left: 10%; top: 12%; font: 800 .62em/1.15 var(--font-display); max-width: 70%; }\n.mc .art .line { position: absolute; inset: 30% 10% 18% 10%; }\n.mc .art .mv { transition: transform 1.2s cubic-bezier(.2,.7,.2,1); }\n.mc .style:hover .art .mv { transform: translateX(18%); }\n.mc .art .grow-y { transform-origin: bottom; transform: scaleY(.55); transition: transform 1s cubic-bezier(.2,.7,.2,1); }\n.mc .style:hover .art .grow-y { transform: scaleY(1); }\n\n/* ---------- editor ---------- */\n.mc .ed { display: grid; grid-template-columns: 220px minmax(0,1fr) 268px; gap: var(--gap); }\n.mc .ed-top { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px var(--pad); flex-wrap: wrap; }\n.mc .ed-top .title { font-family: var(--font-display); font-weight: var(--w-head); font-size: calc(var(--t-h2) + 2px); letter-spacing: -.015em; margin: 0; }\n.mc .chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 11px; border-radius: 999px; background: var(--lilac); color: var(--lilac-ink); font-size: var(--t-micro); font-weight: 700; border: 0; }\n.mc .chip i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }\n\n.mc .scenes { padding: 12px; display: flex; flex-direction: column; gap: 8px; max-height: 560px; overflow: auto; }\n.mc .scenes ol { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n.mc .scene { display: grid; grid-template-columns: 62px 1fr; gap: 9px; padding: 7px; border-radius: var(--r-md); border: 1px solid transparent; cursor: grab; position: relative; text-align: left; background: transparent; width: 100%; transition: transform var(--dur) ease, border-color var(--dur) ease, background var(--dur) ease; }\n.mc .scene:hover:not(.sel) { background: var(--sunk); }\n.mc .scene.drag-over { border-color: var(--line-strong); border-style: dashed; }\n.mc .scene .still { aspect-ratio: 16/9; border-radius: 5px; position: relative; overflow: hidden; font-size: 6px; }\n.mc .scene .still .ttl { display: none; }\n.mc .scene .still.wait { background: repeating-linear-gradient(135deg, var(--sunk) 0 6px, transparent 6px 12px); border: 1px dashed var(--line-strong); }\n.mc .scene .s-t { font-size: var(--t-micro); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.mc .scene .s-m { font-size: 11px; color: var(--ink-3); margin-top: 2px; font-variant-numeric: tabular-nums; }\n.mc .scene.sel { background: color-mix(in srgb, var(--lilac) 70%, var(--surface)); border-color: color-mix(in srgb, var(--accent) 30%, transparent); }\n.mc .scene.sel::before, .mc .scene.sel::after { content: \"\"; position: absolute; width: 3px; height: 3px; background: var(--accent); }\n.mc .scene.sel::before { top: 3px; left: 3px; box-shadow: 3px 0 0 color-mix(in srgb, var(--accent) 35%, transparent), 0 3px 0 color-mix(in srgb, var(--accent) 35%, transparent); }\n.mc .scene.sel::after { bottom: 3px; right: 3px; box-shadow: -3px 0 0 color-mix(in srgb, var(--accent) 35%, transparent), 0 -3px 0 color-mix(in srgb, var(--accent) 35%, transparent); }\n.mc .scene.building { border-color: var(--line); }\n.mc .scene.building .s-m { color: var(--ink-2); font-weight: 700; }\n.mc .scene.built .s-m { color: var(--ink-3); font-weight: 500; transition: color 180ms ease; }\n.mc .px-build { position: absolute; inset: 0; height: 100%; }\n\n.mc .preview { display: flex; flex-direction: column; padding: 12px; min-width: 0; }\n.mc .stage { position: relative; flex: 1; display: grid; place-items: center; border-radius: var(--r-md); background: var(--sunk); padding: 18px; min-height: 300px; }\n.mc .frame { position: relative; width: 100%; max-width: 720px; border-radius: 6px; overflow: hidden; box-shadow: 0 2px 10px var(--frame-shadow); container-type: inline-size; }\n.mc .frame hyperframes-player { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n.mc .frame .safe { position: absolute; inset: 5% 5%; border: 1px dashed rgba(30,30,30,.22); border-radius: 2px; pointer-events: none; }\n.mc .frame .safe::after { content: \"\"; position: absolute; inset: 5% 6%; border: 1px dashed rgba(30,30,30,.12); }\n.mc .frame.commenting { cursor: crosshair; }\n.mc .pin { position: absolute; width: 26px; height: 26px; border-radius: 50% 50% 50% 2px; background: var(--ink); color: var(--page); font: 800 12px/26px var(--font-display); text-align: center; transform: translate(-4px,-26px); box-shadow: 0 2px 6px rgba(0,0,0,.25); }\n.mc .ring { position: absolute; border: 2.5px solid #E0A400; border-radius: 50%; pointer-events: none; }\n.mc .transport { display: flex; align-items: center; gap: 8px; padding-top: 10px; }\n.mc .transport .tc { font-family: var(--font-mono); font-size: 13px; font-variant-numeric: tabular-nums slashed-zero; letter-spacing: -.02em; }\n.mc .transport .tools { margin-left: auto; display: flex; gap: 4px; }\n.mc .transport .tools .btn[aria-pressed=true] { background: var(--sunk); color: var(--ink); }\n.mc .scrub { flex: 1; position: relative; height: 4px; border-radius: 4px; background: var(--sunk); margin: 0 6px; cursor: pointer; }\n.mc .scrub i { position: absolute; inset: 0 auto 0 0; background: var(--accent); border-radius: inherit; }\n\n.mc .insp { padding: 14px var(--pad); display: flex; flex-direction: column; gap: 16px; }\n.mc .grp { display: flex; flex-direction: column; gap: 8px; }\n.mc .vars { display: grid; grid-template-columns: 1fr; gap: 6px; }\n.mc .var { display: flex; align-items: center; gap: 8px; font-size: var(--t-micro); padding: 6px 8px; border-radius: var(--r-sm); background: var(--sunk); }\n.mc .var .sw { width: 16px; height: 16px; border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }\n.mc .var .v { margin-left: auto; color: var(--ink-3); font-family: var(--font-mono); font-size: 10.5px; }\n.mc .timing { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; }\n.mc .timing .field { padding: 6px 8px; }\n.mc .timing .field span:first-child { display: block; font-size: 10.5px; color: var(--ink-3); }\n\n.mc .tl { grid-column: 1 / -1; padding: 10px 12px 14px; overflow: hidden; }\n.mc .tl-head { display: flex; align-items: center; gap: 10px; padding: 2px 4px 10px; }\n.mc .tl-body { display: grid; grid-template-columns: 104px 1fr; position: relative; }\n.mc .tl-names { display: flex; flex-direction: column; }\n.mc .tl-names div { height: 30px; display: flex; align-items: center; font-size: var(--t-micro); color: var(--ink-2); font-weight: 600; padding-left: 4px; }\n.mc .tl-names div.rul { height: 22px; }\n.mc .tl-lanes { position: relative; }\n.mc .ruler { height: 22px; position: relative; font: 500 10.5px/1 var(--font-mono); color: var(--ink-3); font-variant-numeric: slashed-zero; }\n.mc .ruler span { position: absolute; top: 4px; transform: translateX(-50%); }\n.mc .ruler span::after { content: \"\"; position: absolute; left: 50%; top: 13px; height: 5px; border-left: 1px solid var(--line-strong); }\n.mc .lane { height: 30px; position: relative; border-top: 1px solid var(--line); }\n.mc .clip { position: absolute; top: 4px; bottom: 4px; border-radius: 6px; font-size: 11px; font-weight: 700; padding: 0 8px; display: flex; align-items: center; overflow: hidden; white-space: nowrap; border: 0; }\n.mc .clip.sel { box-shadow: 0 0 0 2px var(--accent); }\n.mc .clip.c-g { background: var(--green); color: var(--green-ink); }\n.mc .clip.c-y { background: var(--yellow); color: var(--yellow-ink); }\n.mc .clip.c-b { background: var(--blue); color: var(--blue-ink); }\n.mc .clip.c-l { background: var(--lilac); color: var(--lilac-ink); }\n.mc .clip.c-n { background: var(--sunk); color: var(--ink-2); }\n.mc .wave { position: absolute; top: 5px; bottom: 5px; left: 0; right: 0; display: flex; align-items: center; gap: 2px; }\n.mc .wave i { flex: 1; background: var(--blue-ink); opacity: .5; border-radius: 2px; }\n.mc .beats { position: absolute; inset: 0; background-image: linear-gradient(to right, var(--line-strong) 1px, transparent 1px); opacity: .9; }\n.mc .cut { position: absolute; top: 22px; bottom: 0; border-left: 1px dashed var(--ink-3); opacity: .45; }\n.mc .playhead { position: absolute; top: 0; bottom: 0; width: 0; border-left: 2px solid var(--accent); z-index: 2; pointer-events: none; }\n.mc .playhead::before { content: \"\"; position: absolute; top: 0; left: -7px; width: 12px; height: 12px; border-radius: 3px 3px 6px 6px; background: var(--accent); }\n\n.mc .drawer { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: var(--gap); align-items: start; }\n.mc .tray, .mc .queue { padding: 14px var(--pad); }\n.mc .note { display: grid; grid-template-columns: 28px 1fr auto; gap: 10px; align-items: start; padding: 10px 0; border-top: 1px solid var(--line-strong); }\n.mc .note:first-of-type { border-top: 0; }\n.mc .note .num { width: 24px; height: 24px; border-radius: 50% 50% 50% 2px; background: var(--ink); color: var(--page); font: 800 11px/24px var(--font-display); text-align: center; }\n.mc .note .w { font-size: var(--t-small); }\n.mc .note .at { font-size: 11px; color: var(--ink-3); font-family: var(--font-mono); font-variant-numeric: slashed-zero; }\n.mc .note .thumb { width: 54px; aspect-ratio: 16/9; border-radius: 4px; position: relative; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line-strong); font-size: 6px; }\n.mc .note .thumb .ttl { display: none; }\n.mc .job { padding: 12px 0; border-top: 1px solid var(--line-strong); }\n.mc .job:first-of-type { border-top: 0; }\n.mc .job .top { display: flex; align-items: baseline; gap: 8px; }\n.mc .job .top b { font-weight: 700; }\n.mc .job .opts { display: flex; gap: 6px; margin: 10px 0 12px; flex-wrap: wrap; align-items: center; }\n.mc .job .rep { display: grid; grid-template-columns: repeat(4, auto); justify-content: start; gap: 4px 22px; margin-top: 8px; font-size: var(--t-micro); }\n.mc .job .rep span { color: var(--ink-3); display: block; font-size: 11px; }\n\n/* ---------- dialog and menu ---------- */\n.mc-layer { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; background: rgba(15,12,20,.38); }\n.mc .dialog { width: min(440px, calc(100vw - 32px)); padding: 18px var(--pad); display: flex; flex-direction: column; gap: 12px; }\n.mc .dialog .foot { display: flex; justify-content: flex-end; gap: 8px; }\n.mc .menu { position: relative; display: inline-block; }\n.mc .menu-list { position: absolute; right: 0; top: calc(100% + 4px); min-width: 180px; padding: 4px; z-index: 50; display: flex; flex-direction: column; }\n.mc .menu-list button { border: 0; background: transparent; text-align: left; padding: 7px 10px; border-radius: 6px; font-size: var(--t-small); }\n.mc .menu-list button:hover, .mc .menu-list button:focus-visible { background: var(--sunk); }\n\n/* ---------- side panel tab ---------- */\n.mc.panel-tab { padding: 14px; }\n\n/* ---------- narrow (900 px) ---------- */\n@media (max-width: 1100px) {\n  .mc .ed { grid-template-columns: 150px minmax(0,1fr) 220px; }\n  .mc .scene { grid-template-columns: 1fr; }\n  .mc .scene .s-t { -webkit-line-clamp: 1; }\n  .mc .timing { grid-template-columns: 1fr 1fr; }\n  .mc .drawer { grid-template-columns: 1fr; }\n  .mc .page { padding: 20px 18px 48px; }\n  .mc .start { gap: 10px; }\n  .mc .tl-body { grid-template-columns: 76px 1fr; }\n  .mc .transport .tools .btn span { display: none; }\n  .mc .hide-n, .mc .transport .tc.faint { display: none; }\n  .mc .states { grid-template-columns: 1fr; }\n  .mc .hero { height: 150px; }\n  .mc .stage { min-height: 240px; padding: 12px; }\n}\n\n/* ---------- reduced motion ---------- */\n@media (prefers-reduced-motion: reduce) {\n  .mc *, .mc *::before, .mc *::after { animation: none !important; transition: none !important; }\n}\n";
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
	return useTheme()?.mode === "dark" ? "dark" : "light";
}
// src/App.tsx
function initialView() {
	const id = typeof location !== "undefined" ? new URLSearchParams(location.search).get("project") : null;
	return id ? {
		name: "editor",
		id
	} : { name: "home" };
}
/** Page root: the app's own CSS, the host theme, and Home ↔ Editor. */
function App({ onSettings }) {
	ensureStyles();
	const mode = useMcTheme();
	const [view, setView] = useState(initialView);
	useEffect(() => {
		requestAnimationFrame(refresh);
	}, [mode, view]);
	return /* @__PURE__ */ jsx("div", {
		className: "mc",
		"data-theme": mode,
		children: /* @__PURE__ */ jsxs("main", {
			className: "page",
			children: [/* @__PURE__ */ jsxs("header", {
				className: "page-head",
				children: [/* @__PURE__ */ jsx(BrandMark, {}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", { children: "Motioncut" }), /* @__PURE__ */ jsx("p", { children: "Explainer and infographic videos, made in chat, fixed by hand." })] })]
			}), view.name === "home" ? /* @__PURE__ */ jsx(Home, {
				onOpen: (id) => setView({
					name: "editor",
					id
				}),
				onSettings: onSettings ?? (() => void 0)
			}) : /* @__PURE__ */ jsx(Editor, {
				id: view.id,
				onBack: () => setView({ name: "home" })
			})]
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
