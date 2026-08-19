import { HashRouter, Routes, Route } from "react-router-dom";
import { MethodProvider } from "./context/MethodContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ValueAssumptionProvider } from "./context/ValueAssumptionContext";
import { Layout } from "./components/Layout";
import { Overview } from "./pages/Overview";
import { MatchComparison } from "./pages/MatchComparison";
import { EventPerformance } from "./pages/EventPerformance";
import { RxImpact } from "./pages/RxImpact";
import { RoiAnalysis } from "./pages/RoiAnalysis";
import { EventLookup } from "./pages/EventLookup";
import { EventDiagnostics } from "./pages/EventDiagnostics";
import { FeedbackAnalysis } from "./pages/FeedbackAnalysis";
import { AskAssistant } from "./pages/AskAssistant";

export default function App() {
  return (
    <ThemeProvider>
      <MethodProvider>
        <ValueAssumptionProvider>
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Overview />} />
                <Route path="match-comparison" element={<MatchComparison />} />
                <Route path="event-performance" element={<EventPerformance />} />
                <Route path="rx-impact" element={<RxImpact />} />
                <Route path="roi-analysis" element={<RoiAnalysis />} />
                <Route path="event-lookup" element={<EventLookup />} />
                <Route path="diagnostics" element={<EventDiagnostics />} />
                <Route path="feedback" element={<FeedbackAnalysis />} />
                <Route path="ask" element={<AskAssistant />} />
              </Route>
            </Routes>
          </HashRouter>
        </ValueAssumptionProvider>
      </MethodProvider>
    </ThemeProvider>
  );
}
