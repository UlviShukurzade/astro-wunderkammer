---
name: Diagram Checker
order: 2
meta: Research · 2026 · Example
caption: The "diagram" picture. One arrow flips back and forth while the values on the right change with it.
visual:
  type: diagram
  nodes: [Request received, Checked, Approved, Sent]
  flip: 1
  panel:
    - { label: Steps, before: "4", after: "4" }
    - { label: Arrows reversed, before: 0 of 3, after: 1 of 3 }
    - { label: The flow says, before: "check, then approve", after: "approve, then check" }
  status:
    before: Original order
    after: One arrow reversed
---
