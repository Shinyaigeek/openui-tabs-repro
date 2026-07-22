# OpenUI `<Tabs>` selects the **last** tab on initial mount instead of the first

Minimal reproduction against the published npm packages:

- `@openuidev/react-ui@0.13.0`
- `@openuidev/react-lang@0.2.8`
- `@openuidev/react-headless@0.9.2`

## What happens

Rendering a static (non-streaming) response with three tabs:

```
root = Tabs([t1, t2, t3])
t1 = TabItem("a", "Apple", [c1])
t2 = TabItem("b", "Banana", [c2])
t3 = TabItem("c", "Cherry", [c3])
c1 = TextContent("Apple tab content")
c2 = TextContent("Banana tab content")
c3 = TextContent("Cherry tab content")
```

- **Expected:** the first tab (`Apple`) is active on mount.
- **Actual:** the last tab (`Cherry`) is active on mount.

![screenshot: Cherry tab selected on mount](./screenshot.png)

## Run it

```sh
npm install
npm run dev
# open http://localhost:5175 — the "Cherry" tab is selected
```

## Root cause

In `packages/react-ui/src/genui-lib/Tabs/index.tsx`, two effects race on mount:

1. An effect that defaults `activeTab` to the **first** tab:

   ```tsx
   React.useEffect(() => {
     const first = items[0];
     if (items.length && !activeTab && first) {
       setActiveTab(first.props.value);
     }
   }, [items.length, activeTab]);
   ```

2. A dependency-less effect that auto-advances to any tab whose serialized
   content grew since the previous render (intended for streaming):

   ```tsx
   React.useEffect(() => {
     if (userHasInteracted.current) return;
     let candidate: string | null = null;
     const nextSizes: Record<string, number> = {};
     for (const item of items) {
       const size = JSON.stringify(item.props.content).length;
       const prevSize = prevContentSizes.current[item.props.value] ?? 0;
       nextSizes[item.props.value] = size;
       if (size > prevSize) {
         candidate = item.props.value; // every tab "grew" on first render
       }
     }
     prevContentSizes.current = nextSizes;
     if (candidate && candidate !== activeTab) {
       setActiveTab(candidate);
     }
   });
   ```

On the very first commit `prevContentSizes.current` is empty, so **every** tab
satisfies `size > 0`, and `candidate` ends the loop pointing at the **last**
item. Both effects run in the same commit; effect 2 runs after effect 1, so the
last tab wins and the "default to first tab" intent is silently overridden.

Note `SectionBlock` guards its equivalent auto-advance logic with an
`isStreaming` check; `Tabs` does not.

## Suggested fix

Skip the auto-advance pass on the first run (e.g. seed `prevContentSizes` on
mount, or bail out when `prevContentSizes.current` is empty), and/or only
auto-advance while streaming, mirroring `SectionBlock`.
