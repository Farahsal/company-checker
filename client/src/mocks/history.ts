// Fake list of past checks. Later this comes from the backend.

export type Check = {
    id: number;
    name: string;
    type: "PowerPoint" | "PDF";
    date: string;
    thisWeek: boolean;
    status: "passed" | "needs_fixes" | "failed";
    score?: number;      // failed files have no score
    summary: string;
  };
  
  export const checks: Check[] = [
    { id: 1, name: "Q4-sales-pitch.pptx", type: "PowerPoint", date: "Today, 14:32", thisWeek: true, status: "needs_fixes", score: 58, summary: "3 must-fix" },
    { id: 2, name: "Brand-guidelines-v2.pdf", type: "PDF", date: "Yesterday", thisWeek: true, status: "passed", score: 94, summary: "2 small tips" },
    { id: 3, name: "Client-proposal-Acme.pptx", type: "PowerPoint", date: "7 Nov", thisWeek: true, status: "passed", score: 86, summary: "4 small tips" },
    { id: 4, name: "Team-offsite-agenda.pdf", type: "PDF", date: "6 Nov", thisWeek: true, status: "needs_fixes", score: 71, summary: "1 must-fix" },
    { id: 5, name: "Investor-update-Oct.pptx", type: "PowerPoint", date: "5 Nov", thisWeek: true, status: "passed", score: 90, summary: "1 small tip" },
    { id: 6, name: "Scanned-contract.pdf", type: "PDF", date: "4 Nov", thisWeek: false, status: "failed", summary: "Looks like a scan, no text found" },
    { id: 7, name: "Product-roadmap-2027.pptx", type: "PowerPoint", date: "3 Nov", thisWeek: false, status: "passed", score: 83, summary: "5 small tips" },
    { id: 8, name: "Onboarding-slides.pptx", type: "PowerPoint", date: "1 Nov", thisWeek: false, status: "needs_fixes", score: 77, summary: "1 must-fix" },
  ];