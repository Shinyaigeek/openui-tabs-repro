import { Renderer } from "@openuidev/react-lang";
import { openuiLibrary } from "@openuidev/react-ui/genui-lib";
import { createRoot } from "react-dom/client";
import "@openuidev/react-ui/styles/index.css";

// A static (non-streaming) response with three tabs.
// Expected: the FIRST tab ("Apple") is active on mount.
// Actual:   the LAST tab ("Cherry") is active on mount.
const PROGRAM = `root = Tabs([t1, t2, t3])
t1 = TabItem("a", "Apple", [c1])
t2 = TabItem("b", "Banana", [c2])
t3 = TabItem("c", "Cherry", [c3])
c1 = TextContent("Apple tab content")
c2 = TextContent("Banana tab content")
c3 = TextContent("Cherry tab content")`;

function App() {
  return (
    <div className="wrap">
      <div className="panel">
        <h2>OpenUI Tabs: last tab is selected on initial mount</h2>
        <p>
          Expected: <strong>Apple</strong> (first tab) active. Actual: <strong>Cherry</strong>{" "}
          (last tab) active.
        </p>
        <pre className="program">{PROGRAM}</pre>
        <Renderer response={PROGRAM} library={openuiLibrary} />
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
