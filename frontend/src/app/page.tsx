"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ChatMessage from "@/components/chat/ChatMessage";
import GoogleMapView from "@/components/map/GoogleMapView";
import Icon from "@/components/ui/Icon";
import { sendMessage, classifyIntent } from "@/services/chat/chatService";
import { requestUserLocation, distanceMilesTo, type Coordinates } from "@/lib/geo";
import type { ResourceCard } from "@/lib/mockResponses";
import type { Location } from "@/types/location";

type Message = { id: string; role: "user" | "assistant"; content?: string; title?: string; summary?: string; cards?: ResourceCard[]; locations?: Location[]; totalResults?: number };

const suggestions = [
  { label: "📚 Libraries in Queens", query: "library queens" },
  { label: "🌳 Parks in Brooklyn", query: "park brooklyn" },
  { label: "🍽 Restaurants in Manhattan", query: "restaurant manhattan" },
  { label: "🥗 Healthy Stores in The Bronx", query: "healthy store bronx" },
  { label: "🚻 Public Restrooms in Staten Island", query: "restroom staten island" },
];
const datasetTitles: Record<string, string> = { library: "Nearby libraries", park: "Nearby parks", restaurant: "Nearby restaurants", healthyStore: "Healthy stores nearby", restroom: "Public restrooms nearby", unknown: "NeighborAI results" };
const datasetMeta: Record<string, string> = { library: "Library", park: "Park", restaurant: "Restaurant", healthyStore: "Healthy Store", restroom: "Public Restroom" };
const initialMessages: Message[] = [{ id: "welcome", role: "assistant", title: "How can I help?", summary: "Search NYC services in plain language. Include a neighborhood, borough, or landmark to get the best results." }];
const stringValue = (value: unknown) => typeof value === "string" ? value : "";
const clarifyTitle = "Which NYC location should I search?";
const clarifyFallback = "Reply with a borough or neighborhood—such as Manhattan, Queens, Brooklyn, The Bronx, Staten Island, or Astoria.";

export default function Home() {
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  useEffect(() => {
    void requestUserLocation().then(setUserLocation);
  }, []);

  const clearChat = () => {
    setMessages(initialMessages);
    setLocations([]);
    setSelectedLocation(null);
    setInputValue("");
  };

  const submitSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed || isLoading) return;
    const history = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content ?? [m.title, m.summary].filter(Boolean).join(" — "),
    }));
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, role: "user", content: trimmed }]);
    setInputValue("");
    setIsLoading(true);
    try {
      const routed = await classifyIntent(trimmed, history);

      if (routed.type === "greeting" || routed.type === "conversation") {
        setMessages((prev) => [...prev, {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          title: routed.type === "greeting" ? "Hey! I’m NeighborAI." : "Got it.",
          summary: routed.reply,
        }]);
        return;
      }

      if (routed.needsLocation) {
        setMessages((prev) => [...prev, {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          title: clarifyTitle,
          summary: routed.reply || clarifyFallback,
        }]);
        return;
      }

      const searchQuery = routed.searchQuery || trimmed;
      const response = await sendMessage(searchQuery.toLowerCase());
      const rawResults = response.results as Record<string, unknown>[];
      const sortedResults = userLocation
        ? [...rawResults].sort(
            (a, b) =>
              (distanceMilesTo(userLocation, a) ?? Infinity) -
              (distanceMilesTo(userLocation, b) ?? Infinity)
          )
        : rawResults;
      const results = sortedResults as unknown as Location[];
      setLocations(results);
      setSelectedLocation(null);
      const cards: ResourceCard[] = sortedResults.slice(0, 3).map((item: Record<string, unknown>) => {
        const miles = userLocation ? distanceMilesTo(userLocation, item) : null;
        return {
          name: stringValue(item.name) || stringValue(item.businessName) || stringValue(item.storeName) || stringValue(item.facilityName) || "NYC service",
          meta: datasetMeta[response.dataset] ?? "NYC Resource",
          distance: miles !== null ? `${miles < 0.1 ? "<0.1" : miles.toFixed(1)} mi away` : "Nearby",
          status: "View details",
          details: [item.address ? `📍 ${stringValue(item.address)}` : "", item.borough ? `🏙 ${stringValue(item.borough)}` : "", item.website ? `🌐 ${stringValue(item.website)}` : "", item.phone ? `📞 ${stringValue(item.phone)}` : ""].filter(Boolean),
        };
      });
      setMessages((prev) => [...prev, {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        title: cards.length ? (datasetTitles[response.dataset] ?? "NeighborAI results") : "No matching services found.",
        summary: cards.length ? response.text : "Try libraries in Queens, parks in Brooklyn, restaurants in Manhattan, or healthy stores in Bronx.",
        cards,
        locations: results.slice(0, 3),
        totalResults: results.length,
      }]);
    } catch {
      setMessages((prev) => [...prev, { id: `assistant-${Date.now()}`, role: "assistant", title: "Unable to complete that search", summary: "Please try again with a service and a NYC location, such as “libraries in Queens.”" }]);
    } finally { setIsLoading(false); }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void submitSearch(inputValue); };

  return <main className="min-h-screen bg-[#080b18] text-[#fffafb] selection:bg-[#ff5b45]/30">
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true"><div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#ff5b45]/15 blur-3xl" /><div className="absolute right-0 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[#ffd4dc]/10 blur-3xl" /></div>
    <div className="relative mx-auto max-w-[1680px] px-4 py-5 sm:px-6 lg:px-8">
      <header className="mb-6 flex items-center justify-between"><a href="#top" className="flex items-center gap-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff5b45]" aria-label="NeighborAI home"><span className="grid size-10 place-items-center rounded-xl bg-[#ff5b45] text-lg shadow-lg shadow-[#ff5b45]/30"><Icon name="mapPin" size={19} /></span><span><span className="block text-base font-bold tracking-tight">NeighborAI</span><span className="block text-xs text-slate-400">NYC civic assistant</span></span></a><span className="hidden rounded-full border border-[#ffd4dc]/20 bg-white/5 px-3 py-1.5 text-xs text-slate-300 sm:block">Location-aware NYC search</span></header>
      <div id="top" className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.95fr)_minmax(360px,1fr)]">
        <section className="min-w-0"><section className="mb-6 rounded-3xl border border-[#ffd4dc]/15 bg-white/[0.045] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"><p className="mb-3 text-sm font-medium text-[#ff856e]">NYC public resources, made simple</p><h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">Find NYC Services with AI</h1><p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">Search thousands of NYC public resources using natural language.</p>
          <form onSubmit={handleSubmit} className="mt-7"><label htmlFor="search" className="sr-only">Search NYC services by location</label><div className="flex rounded-2xl border border-[#ffd4dc]/20 bg-[#080b18]/70 p-2 shadow-inner shadow-black/30 transition focus-within:border-[#ff5b45] focus-within:ring-4 focus-within:ring-[#ff5b45]/15"><span className="grid w-11 place-items-center text-[#ff856e]" aria-hidden="true"><Icon name="mapPin" size={19} /></span><input id="search" value={inputValue} onChange={(event) => setInputValue(event.target.value)} className="min-w-0 flex-1 bg-transparent py-3 text-base text-white outline-none placeholder:text-slate-500" placeholder="Try: Find libraries in Queens" autoComplete="off" /><button type="submit" disabled={isLoading || !inputValue.trim()} className="rounded-xl bg-[#ff5b45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#ff735c] disabled:cursor-not-allowed disabled:opacity-50">Search</button></div></form>
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Search suggestions">{suggestions.map((suggestion) => <button key={suggestion.query} type="button" onClick={() => void submitSearch(suggestion.query)} className="rounded-full border border-[#ffd4dc]/15 bg-white/5 px-3 py-2 text-left text-xs text-slate-200 transition hover:border-[#ff5b45]/60 hover:bg-[#ff5b45]/10 focus:outline-none focus:ring-2 focus:ring-[#ff5b45]">{suggestion.label}</button>)}</div>
          <div className="mt-6 border-t border-white/10 pt-4 text-sm text-slate-300"><p className="font-medium text-white">Include a location for the best results</p><div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-slate-400"><span>✓ Find libraries in Queens</span><span>✓ Find parks in Brooklyn</span><span>✓ Find restaurants in Astoria</span><span>✓ Find healthy stores in The Bronx</span><span>✓ Find restrooms in Staten Island</span></div></div></section>
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 shadow-2xl shadow-black/20 backdrop-blur-xl" aria-label="NeighborAI conversation"><div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-[#ff5b45]/15 text-[#ff856e]"><Icon name="sparkles" size={17} /></span><div><h2 className="font-semibold text-white">NeighborAI</h2><p className="text-xs text-slate-400">Ask naturally. Results update on the map.</p></div></div><button type="button" onClick={clearChat} disabled={messages.length === initialMessages.length} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40" aria-label="Clear chat"><Icon name="trash" size={15} />Clear</button></div><div className="max-h-[min(58vh,680px)] space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6" aria-live="polite"><AnimatePresence initial={false}>{messages.map((message) => <ChatMessage key={message.id} message={message} selectedLocation={selectedLocation} onSelectLocation={setSelectedLocation} />)}</AnimatePresence>{isLoading && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 text-sm text-slate-300"><span className="grid size-8 place-items-center rounded-full bg-[#ff5b45]/15 text-[#ff856e]"><Icon name="sparkles" size={15} /></span><span className="flex gap-1" aria-label="Searching"><i className="size-1.5 animate-bounce rounded-full bg-[#ff856e] [animation-delay:-0.2s]" /><i className="size-1.5 animate-bounce rounded-full bg-[#ff856e] [animation-delay:-0.1s]" /><i className="size-1.5 animate-bounce rounded-full bg-[#ff856e]" /></span><span>Searching NYC services…</span></motion.div>}<div ref={chatEndRef} /></div><form onSubmit={handleSubmit} className="flex gap-3 border-t border-white/10 p-4"><label htmlFor="chat-search" className="sr-only">Ask NeighborAI</label><input id="chat-search" value={inputValue} onChange={(event) => setInputValue(event.target.value)} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#ff5b45] focus:ring-2 focus:ring-[#ff5b45]/20" placeholder="Ask about a service in a NYC neighborhood…" autoComplete="off" /><button type="submit" disabled={isLoading || !inputValue.trim()} className="rounded-xl bg-[#ff5b45] px-4 text-sm font-semibold text-white transition hover:bg-[#ff735c] disabled:cursor-not-allowed disabled:opacity-50" aria-label="Send search"><span className="hidden sm:inline">Send</span><span className="sm:hidden"><Icon name="send" size={17} /></span></button></form></section>
        </section>
        <aside className="lg:sticky lg:top-5"><button type="button" onClick={() => setIsMapOpen((open) => !open)} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-semibold text-white lg:hidden" aria-expanded={isMapOpen}>Map of search results <span>{isMapOpen ? "−" : "+"}</span></button><motion.section initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className={`${isMapOpen ? "block" : "hidden"} overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 p-3 shadow-2xl shadow-black/25 backdrop-blur-xl lg:block`} aria-label="Map of NYC search results"><div className="mb-3 flex items-center justify-between px-2 pt-1"><div><h2 className="font-semibold text-white">NYC map</h2><p className="text-xs text-slate-400">{locations.length ? `${locations.length} places found` : "Search to see nearby places"}</p></div><span className="text-cyan-300" aria-hidden="true">⌖</span></div><div className="h-[420px] overflow-hidden rounded-2xl sm:h-[520px] lg:h-[calc(100vh-150px)] lg:min-h-[560px]"><GoogleMapView locations={locations} selectedLocation={selectedLocation} onSelectLocation={setSelectedLocation} /></div></motion.section></aside>
      </div>
    </div>
  </main>;
}
