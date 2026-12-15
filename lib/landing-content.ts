export type WorkflowExample = {
  title: string;
  situation: string;
  steps: ReadonlyArray<{ title: string; detail: string }>;
  review: string;
  related: { href: string; label: string };
};

export const workflowExamples: Partial<Record<string, WorkflowExample>> = {
  "/features/crm": {
    title: "Give a new inquiry an owner",
    situation: "A homeowner submits a quote request after hours. The morning team needs to know what came in, who owns it, and what to do next.",
    steps: [
      { title: "Keep the context", detail: "Review the request, source, and contact record before opening a new opportunity. Check for an existing conversation." },
      { title: "Assign the callback", detail: "Set the opportunity stage and record who will call. Include any service details the owner needs before reaching out." },
      { title: "Leave a clear handoff", detail: "After the callback, record the outcome and next task so a teammate can pick it up without asking the customer to repeat details." },
    ],
    review: "Bring your current pipeline stages and ownership rules. Identify where leads most often sit without a next action.",
    related: { href: "/features/conversations", label: "Explore conversations" },
  },
  "/features/conversations": {
    title: "Continue a conversation across channels",
    situation: "Someone fills out a form, then replies by email with a different appointment time. The team needs one context for the reply.",
    steps: [
      { title: "Read the history", detail: "Look at the original request and prior responses. Confirm which contact and opportunity the reply belongs to." },
      { title: "Choose the responder", detail: "Assign the thread to the person handling the booking. Add an internal note about the new time preference." },
      { title: "Record the next step", detail: "Confirm the time through the agreed channel and leave the status ready for the person who will run the appointment." },
    ],
    review: "List the channels you use today and who monitors each one. Confirm the connections and consent needed for your preferred reply channel.",
    related: { href: "/features/calendar-scheduling", label: "Explore scheduling" },
  },
  "/features/ai-automation": {
    title: "Decide what happens before a message goes out",
    situation: "A new inquiry asks a pricing question and leaves out the service location. Use a sample record to test which steps can be assisted and which need a person.",
    steps: [
      { title: "Define the trigger", detail: "Choose the intake event and decide what required details qualify the request for routine follow-up." },
      { title: "Set the exceptions", detail: "Decide which questions can use an approved response and when a teammate should review the draft or ask for clarification." },
      { title: "Test the handoff", detail: "Run an expected request and an incomplete one. Check that both reach the right owner with a useful summary." },
    ],
    review: "Bring one existing response and one exception. Confirm what approval and channel consent would be required before using the workflow with customers.",
    related: { href: "/features/conversations", label: "Explore conversations" },
  },
  "/features/funnel-builder": {
    title: "Carry a campaign lead into follow-up",
    situation: "An ad leads to a quote page. The visitor needs a simple way to ask for help, and the team needs to retain the campaign source.",
    steps: [
      { title: "Choose one conversion", detail: "Match the page to the offer and ask for the details the team needs to respond. Keep secondary information optional." },
      { title: "Map the request", detail: "Decide how the form fields, campaign source, consent, and service selection should appear on the lead record." },
      { title: "Check the handoff", detail: "Use a sample submission to walk through the confirmation, assigned owner, and next action before sending traffic to the page." },
    ],
    review: "Bring an existing landing page and one conversion you want to track. Include anything that should happen after someone submits the form.",
    related: { href: "/features/crm", label: "Explore the CRM" },
  },
  "/features/calendar-scheduling": {
    title: "Book an estimate the right person can cover",
    situation: "A prospect requests an on-site estimate. Their location and preferred time determine who can take the appointment.",
    steps: [
      { title: "Collect routing details", detail: "Choose the service, region, and appointment type before matching the request to the right team or calendar." },
      { title: "Confirm availability", detail: "Decide which hours, buffers, and calendar conflicts should govern the booking." },
      { title: "Plan for a change", detail: "Walk through a reschedule and a no-show with sample records. Confirm who updates the opportunity and follows up." },
    ],
    review: "Bring your appointment types, team availability, and current booking tool to discuss calendar connections and reminder rules.",
    related: { href: "/features/crm", label: "Explore the CRM handoff" },
  },
  "/features/reputation": {
    title: "Plan a review request after a completed job",
    situation: "A location finishes a service visit and wants a consistent way to ask eligible customers for honest feedback.",
    steps: [
      { title: "Identify the completion event", detail: "Decide when a visit is complete and what permission is needed to contact the customer." },
      { title: "Review the request", detail: "Confirm the message, timing, and location-specific review destination. Include a process for opt-outs." },
      { title: "Assign response ownership", detail: "Choose who monitors reviews, drafts a reply, and handles feedback that needs follow-up with the customer." },
    ],
    review: "Bring one location and the review channels it uses today. Confirm the provider connection and who can approve requests and responses.",
    related: { href: "/features/reporting", label: "Explore reporting" },
  },
  "/features/reporting": {
    title: "Trace a campaign from first touch to outcome",
    situation: "A team sees more form submissions and wants to know which sources led to qualified appointments.",
    steps: [
      { title: "Agree on the counts", detail: "Define qualified inquiries, booked appointments, and date ranges so marketing and sales are reading the same measures." },
      { title: "Follow a sample record", detail: "Trace its source through the lead, booking, and opportunity stages. Decide how to handle records with missing attribution." },
      { title: "Choose the review view", detail: "Identify what an operator needs to act on and what a client or location lead should see in a summary." },
    ],
    review: "Bring a current report and the decisions it should support. Confirm which source and outcome events are available for your scope.",
    related: { href: "/features/funnel-builder", label: "Explore campaign capture" },
  },
  "/solutions/local-service-businesses": {
    title: "Start with one service and one booking team",
    situation: "Use a quote request for a single service to review where a lead can get stuck between intake and a booked job.",
    steps: [
      { title: "Capture the request", detail: "Choose the service area, contact details, and job information needed for the first callback." },
      { title: "Give the team a decision", detail: "Define who handles a request in the service area and where to send jobs that need a different team." },
      { title: "Close the loop", detail: "Decide how to mark a booked, missed, or out-of-area request so reporting reflects what happened." },
    ],
    review: "Start with one service page, one appointment type, and the person responsible for the next step.",
    related: { href: "/features/calendar-scheduling", label: "Explore scheduling" },
  },
  "/solutions/franchises": {
    title: "Test the location handoff before expanding",
    situation: "Use a sample inquiry for one market to decide which steps belong to the location and what the brand needs to see across locations.",
    steps: [
      { title: "Agree on shared intake", detail: "Define which fields every location needs and where the request should go if it is outside the listed service areas." },
      { title: "Give the location ownership", detail: "Identify the person or role that handles follow-up and what can be adjusted for local operating hours." },
      { title: "Compare consistent outcomes", detail: "Use the same definitions for an inquiry, a booked appointment, and a closed opportunity so locations can be compared fairly." },
    ],
    review: "Bring one pilot location, a routing rule, and an example of a report the brand and the local operator both use.",
    related: { href: "/features/reporting", label: "Explore location reporting" },
  },
  "/solutions/consultants-coaches": {
    title: "Turn a consultation request into useful prep",
    situation: "A prospect asks for a discovery call. The team needs a tidy handoff from the intake form to the person running the call.",
    steps: [
      { title: "Ask about their goal", detail: "Collect a short description of the problem and enough contact information to follow up." },
      { title: "Prepare for the call", detail: "Decide which answers should go to the consultant and which requests need clarification before booking." },
      { title: "Capture the decision", detail: "Record the agreed follow-up from the consultation. Keep the next meeting or scope discussion with the contact context." },
    ],
    review: "Bring one offer, your current intake questions, and what your team needs to know before a first conversation.",
    related: { href: "/features/calendar-scheduling", label: "Explore booking and intake" },
  },
  "/solutions/marketing-teams": {
    title: "Give marketing and sales the same handoff",
    situation: "A new campaign is ready to launch. Test whether a qualified inquiry carries the right context from the form into the sales queue.",
    steps: [
      { title: "Align the source fields", detail: "Choose the landing page, campaign labels, and contact details that should reach the lead record." },
      { title: "Set qualification ownership", detail: "Agree on when a lead moves to sales and who decides whether it needs more information first." },
      { title: "Review the outcomes", detail: "Compare qualified inquiries with booked meetings and opportunity stages. Check for missing sources before drawing conclusions." },
    ],
    review: "Bring a campaign, the current handoff rules, and the outcome you need to measure. Review a sample record together.",
    related: { href: "/features/reporting", label: "Explore campaign reporting" },
  },
};
