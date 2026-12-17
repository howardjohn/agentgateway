import { Button } from 'antd';
import { ArrowRight, ChevronDown, Lightbulb } from 'lucide-react';
import type { ReactNode } from 'react';
import { useId, useRef, useState } from 'react';

import { SegmentedControl, Tooltip, useDismissiblePopover } from '@/components/Primitives';

export type ExplainerStep = { title: string; body: ReactNode };
export type ExplainerTopic = { title: string; summary: ReactNode; visual?: ReactNode };

// A lightbulb button that opens a short visual explanation of a feature.
export function Explainer(props: {
	label?: string;
	eyebrow?: string;
	title: string;
	description: ReactNode;
	visual: ReactNode;
	steps: readonly ExplainerStep[];
	topics?: readonly ExplainerTopic[];
	docsHref?: string;
}) {
	const [open, setOpen] = useState(false);
	const [tab, setTab] = useState<'basics' | 'deeper'>('basics');
	const [openTopic, setOpenTopic] = useState(0);
	const trigger = useRef<HTMLButtonElement>(null);
	const ref = useDismissiblePopover<HTMLDivElement>(open, () => {
		setOpen(false);
		trigger.current?.focus();
	});
	const panelId = useId();
	const titleId = useId();
	const label = props.label ?? 'How does this work?';

	return (
		<div className="explainer" ref={ref}>
			<Tooltip content={label}>
				<button
					ref={trigger}
					type="button"
					className="explainer-trigger"
					aria-label={label}
					aria-expanded={open}
					aria-controls={panelId}
					onClick={() => setOpen(!open)}
				>
					<Lightbulb size={16} aria-hidden="true" />
				</button>
			</Tooltip>
			{open && (
				<section id={panelId} className="explainer-panel" aria-labelledby={titleId}>
					<div className="explainer-heading">
						<span className="explainer-eyebrow">{props.eyebrow ?? 'How it works'}</span>
						<h3 id={titleId}>{props.title}</h3>
						<p>{props.description}</p>
					</div>
					{props.topics?.length ? (
						<SegmentedControl
							ariaLabel="Depth"
							value={tab}
							onChange={setTab}
							options={[
								{ value: 'basics', label: 'Basics' },
								{ value: 'deeper', label: 'Under the hood' }
							]}
						/>
					) : null}
					{tab === 'deeper' && props.topics ? (
						<div className="explainer-topics">
							{props.topics.map((topic, i) => (
								<div key={topic.title} className="explainer-topic">
									<button
										type="button"
										aria-expanded={openTopic === i}
										onClick={() => setOpenTopic(openTopic === i ? -1 : i)}
									>
										<span>
											<strong>{topic.title}</strong>
											<span>{topic.summary}</span>
										</span>
										<ChevronDown size={16} aria-hidden="true" />
									</button>
									{openTopic === i && topic.visual ? (
										<div className="explainer-topic-visual">{topic.visual}</div>
									) : null}
								</div>
							))}
						</div>
					) : (
						<>
							{props.visual}
							<ol className="explainer-steps">
								{props.steps.map(step => (
									<li key={step.title}>
										<strong>{step.title}</strong>
										<span>{step.body}</span>
									</li>
								))}
							</ol>
						</>
					)}
					<div className="explainer-footer">
						{props.docsHref ? (
							<a href={props.docsHref} target="_blank" rel="noreferrer">
								Read the docs →
							</a>
						) : (
							<span />
						)}
						<Button type="primary" onClick={() => setOpen(false)}>
							Got it
						</Button>
					</div>
				</section>
			)}
		</div>
	);
}

type Snippet = { label: ReactNode; code: string };

// The same thing before and after the gateway changes it.
export function TransformVisual(props: { before: Snippet; after: Snippet }) {
	return (
		<div className="transform-visual">
			<figure>
				<figcaption>{props.before.label}</figcaption>
				<pre>{props.before.code}</pre>
			</figure>
			<ArrowRight size={18} aria-hidden="true" />
			<figure>
				<figcaption>{props.after.label}</figcaption>
				<pre>{props.after.code}</pre>
			</figure>
		</div>
	);
}

// The stages a request passes through, in order.
export function PipelineVisual(props: {
	stages: readonly { label: string; detail?: string; hub?: boolean }[];
}) {
	return (
		<ol className="pipeline-visual">
			{props.stages.map(stage => (
				<li key={stage.label} className={stage.hub ? 'hub' : undefined}>
					<strong>{stage.label}</strong>
					{stage.detail ? <span>{stage.detail}</span> : null}
				</li>
			))}
		</ol>
	);
}

// One name resolving to one of several destinations.
export function ChoiceVisual(props: {
	from: ReactNode;
	options: readonly { label: ReactNode; badge: string }[];
}) {
	return (
		<div className="choice-visual">
			<code className="choice-from">{props.from}</code>
			<ArrowRight size={18} aria-hidden="true" />
			<ul>
				{props.options.map(option => (
					<li key={option.badge}>
						<span className="choice-badge">{option.badge}</span>
						{option.label}
					</li>
				))}
			</ul>
		</div>
	);
}

export type FanOutNode = { label: string; icon?: ReactNode; placeholder?: boolean };

const WIDTH = 548;
const NODE_WIDTH = 132;
const NODE_HEIGHT = 36;
const HUB_WIDTH = 140;
const HUB_HEIGHT = 80;
const ROW_PITCH = 60;
const TOP = 40;
const PAD = 12;

// Many callers flowing into one hub, which fans out to many destinations.
export function FanOutDiagram(props: {
	left: readonly FanOutNode[];
	leftLabel: string;
	hub: { title: string; tag: string };
	hubLabel: string;
	right: readonly FanOutNode[];
	rightLabel: string;
}) {
	const rows = Math.max(props.left.length, props.right.length, 1);
	const height = TOP + rows * ROW_PITCH;
	const midY = TOP + (rows * ROW_PITCH) / 2 - 6;
	const rowY = (count: number, i: number) => midY + (i - (count - 1) / 2) * ROW_PITCH;
	const leftEdge = PAD + NODE_WIDTH;
	const hubLeft = (WIDTH - HUB_WIDTH) / 2;
	const hubRight = hubLeft + HUB_WIDTH;
	const rightLeft = WIDTH - PAD - NODE_WIDTH;
	const curve = (x1: number, y1: number, x2: number, y2: number) => {
		const mx = (x1 + x2) / 2;
		return `M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
	};
	const inPaths = props.left.map((_, i) =>
		curve(leftEdge, rowY(props.left.length, i), hubLeft, midY)
	);
	const outPaths = props.right.map((_, i) =>
		curve(hubRight, midY, rightLeft, rowY(props.right.length, i))
	);
	const node = (n: FanOutNode, left: number, y: number) => (
		<div
			key={`${left}-${n.label}`}
			className={n.placeholder ? 'fanout-node placeholder' : 'fanout-node'}
			style={{ left, top: y - NODE_HEIGHT / 2, width: NODE_WIDTH, height: NODE_HEIGHT }}
		>
			{n.icon}
			<span>{n.label}</span>
		</div>
	);

	return (
		<div className="fanout" aria-hidden="true">
			<div className="fanout-canvas" style={{ width: WIDTH, height }}>
				<svg
					width={WIDTH}
					height={height}
					viewBox={`0 0 ${WIDTH} ${height}`}
					fill="none"
					aria-hidden="true"
				>
					<g className="fanout-track">
						{[...inPaths, ...outPaths].map(d => (
							<path key={d} d={d} />
						))}
					</g>
					<g className="fanout-flow">
						{inPaths.map(d => (
							<path key={d} d={d} />
						))}
					</g>
					<g className="fanout-flow out">
						{outPaths.map(d => (
							<path key={d} d={d} />
						))}
					</g>
				</svg>
				<span className="fanout-label" style={{ left: PAD, width: NODE_WIDTH }}>
					{props.leftLabel}
				</span>
				<span
					className="fanout-label"
					style={{ left: hubLeft, width: HUB_WIDTH, textAlign: 'center' }}
				>
					{props.hubLabel}
				</span>
				<span
					className="fanout-label"
					style={{ left: rightLeft, width: NODE_WIDTH, textAlign: 'right' }}
				>
					{props.rightLabel}
				</span>
				{props.left.map((n, i) => node(n, PAD, rowY(props.left.length, i)))}
				<div
					className="fanout-hub"
					style={{
						left: hubLeft,
						top: midY - HUB_HEIGHT / 2,
						width: HUB_WIDTH,
						height: HUB_HEIGHT
					}}
				>
					<strong>{props.hub.title}</strong>
					<code>{props.hub.tag}</code>
				</div>
				{props.right.map((n, i) => node(n, rightLeft, rowY(props.right.length, i)))}
			</div>
		</div>
	);
}
