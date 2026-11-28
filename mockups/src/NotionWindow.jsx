// The page the app creates in Notion (NotionClient.swift): title, Date and
// Status properties, then Purpose / Key Points / Decisions / Action Items /
// Open Questions & Risks. Sample content is fictional.
const FONT = 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif'
const INK = 'rgb(55,53,47)', MUTED = 'rgba(55,53,47,.65)'

export const MEETING = {
  title: 'Q1 Growth Sync',
  purpose: 'Review last month’s funnel, agree the Q1 budget split and plan the landing page test.',
  keyPoints: [
    'Landing page CVR fell from 3.4% to 2.1% after the hero redesign.',
    'Paid social cost per signup rose 28% month over month.',
    'Search campaigns are the cheapest channel per signup this quarter.',
    'Two hero variants are ready to test.',
    'Next check-in is Monday, December 7.',
  ],
  decisions: [
    'Move $8k from paid social to search for Q1 — search converts best per dollar.',
    'Run an A/B test on the landing page hero — aim to get CVR back above 3%.',
  ],
  actions: [
    'Set up the two hero variants and share first results — Maya · 2026-12-04',
    'Shift $8k of paid social budget to search — Daniel · 2026-12-01',
    'Update the Q1 forecast with the new split — Unassigned · no date',
  ],
  risks: ['Can the test reach significance before the holidays? — traffic drops in late December'],
}

export function NotionWindow({ opacity, scale, scroll, closeHover }) {
  const h2 = (t) => <div style={{ font: `600 24px/1.3 ${FONT}`, color: INK, margin: '28px 0 4px' }}>{t}</div>
  const bullet = (t) => (
    <div key={t} style={{ display: 'flex', gap: 8, font: `16px/1.5 ${FONT}`, color: INK, padding: '2px 0' }}>
      <span style={{ width: 14, textAlign: 'center' }}>•</span><span>{t}</span>
    </div>
  )
  const todo = (t) => (
    <div key={t} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', font: `16px/1.5 ${FONT}`, color: INK, padding: '2px 0' }}>
      <span style={{ width: 14, height: 14, marginTop: 5, border: `1.5px solid ${INK}`, borderRadius: 2, boxSizing: 'border-box', flexShrink: 0 }} />
      <span>{t}</span>
    </div>
  )
  const prop = (label, value) => (
    <div style={{ display: 'flex', alignItems: 'center', height: 34, font: `14px ${FONT}` }}>
      <span style={{ width: 160, color: MUTED }}>{label}</span>{value}
    </div>
  )
  return (
    <div style={{ position: 'absolute', left: 256, top: 84, width: 1000, height: 800, borderRadius: 12, overflow: 'hidden', background: '#fff',
      boxShadow: '0 0 0 .5px rgba(0,0,0,.25), 0 24px 70px rgba(0,0,0,.35)', opacity, transform: `scale(${scale})`, transformOrigin: '50% 40%' }}>
      <div style={{ height: 44, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#fbfbfa', borderBottom: '1px solid #ededeb' }}>
        {['#ff5f57', '#febc2e', '#28c840'].map((c, i) => (
          <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, boxShadow: 'inset 0 0 0 .5px rgba(0,0,0,.15)', position: 'relative' }}>
            {i === 0 && closeHover > 0 && <svg width="12" height="12" viewBox="0 0 12 12" style={{ position: 'absolute', opacity: closeHover }}><path d="M4 4l4 4M8 4 4 8" stroke="#5a0b07" strokeWidth="1.3" strokeLinecap="round" /></svg>}
          </span>
        ))}
        <span style={{ marginLeft: 16, font: `14px ${FONT}`, color: MUTED }}>Meeting Notes&nbsp;&nbsp;/&nbsp;&nbsp;<span style={{ color: INK }}>{MEETING.title}</span></span>
      </div>
      <div style={{ display: 'flex', height: 756 }}>
        <div style={{ width: 230, background: '#f7f7f5', padding: '14px 10px', boxSizing: 'border-box', font: `14px ${FONT}`, color: MUTED }}>
          <div style={{ padding: '4px 8px', fontWeight: 600, color: INK }}>Workspace</div>
          <div style={{ padding: '4px 8px', marginTop: 10 }}>Search</div>
          <div style={{ padding: '4px 8px' }}>Home</div>
          <div style={{ padding: '4px 8px', marginTop: 14, fontSize: 12, fontWeight: 600 }}>Private</div>
          <div style={{ padding: '4px 8px' }}>▾&nbsp; Meeting Notes</div>
          <div style={{ padding: '4px 8px 4px 28px', background: 'rgba(55,53,47,.08)', borderRadius: 6, color: INK }}>{MEETING.title}</div>
          <div style={{ padding: '4px 8px 4px 28px' }}>Weekly Standup</div>
          <div style={{ padding: '4px 8px 4px 28px' }}>Design Review</div>
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <div style={{ padding: '72px 96px 80px', transform: `translateY(${-scroll}px)` }}>
            <div style={{ font: `700 40px/1.2 ${FONT}`, color: INK, marginBottom: 18 }}>{MEETING.title}</div>
            {prop('Date', <span style={{ color: INK }}>November 28, 2026</span>)}
            {prop('Status', <span style={{ padding: '1px 8px', borderRadius: 4, background: 'rgb(219,237,219)', color: 'rgb(28,56,41)' }}>Done</span>)}
            <div style={{ height: 1, background: '#ededeb', margin: '14px 0 0' }} />
            {h2('Purpose')}
            <div style={{ font: `16px/1.5 ${FONT}`, color: INK }}>{MEETING.purpose}</div>
            {h2('Key Points')}{MEETING.keyPoints.map(bullet)}
            {h2('Decisions')}{MEETING.decisions.map(bullet)}
            {h2('Action Items')}{MEETING.actions.map(todo)}
            {h2('Open Questions & Risks')}{MEETING.risks.map(bullet)}
          </div>
        </div>
      </div>
    </div>
  )
}
