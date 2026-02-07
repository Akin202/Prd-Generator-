# PRD Quality Guidelines

## What Makes a "Good" PRD

### Specificity Over Generality
- BAD: "The app should be fast"
- GOOD: "API response time must be < 200ms at p95 for the /search endpoint under 1000 concurrent users"

### Testable Acceptance Criteria
- Every feature must have criteria that can be verified by QA
- Use Given/When/Then format for complex scenarios

### Architecture Decisions Must Be Justified
- Don't just say "Use PostgreSQL" — explain WHY over alternatives
- Include trade-off analysis for major decisions

### Security Is Not an Afterthought
- Every data flow must identify PII
- Every API endpoint must specify auth requirements
- Always mention encryption standards (AES-256, TLS 1.3)

### Diagrams Are Required
- System architecture: Mermaid flowchart
- Data models: Entity-relationship diagrams
- User flows: Sequence diagrams for critical paths

### Edge Cases Show Maturity
- What happens when the payment gateway is down?
- What if a user uploads a 500MB file?
- What if two users edit the same resource simultaneously?

## Anti-Patterns to Avoid
- Copy-pasting generic requirements without customization
- Leaving TBD items without a resolution timeline
- Ignoring non-functional requirements (performance, accessibility)
- Writing features without user stories or business justification
- Skipping error handling specifications
